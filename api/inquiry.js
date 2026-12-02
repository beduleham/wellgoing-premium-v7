'use strict';

// Disabled unless every server-side setting is explicitly configured.
// This endpoint never treats an HTTP 200 alone as a confirmed inquiry.
const https = require('node:https');
const dns = require('node:dns').promises;
const net = require('node:net');
const MAX_BODY_BYTES = 32768;
const MAX_UPSTREAM_BYTES = 16384;
const UPSTREAM_TIMEOUT_MS = 6000;
const DNS_TIMEOUT_MS = 2000;
const TYPES = new Set(['product', 'institution', 'ai', 'global', 'partnership']);
const PRODUCTS = new Set(['', 'body-shield', 'dent-shield', 'ai-care']);
const PURPOSES = new Set(['', 'purchase', 'supply', 'documents', 'development', 'partnership', 'demo', 'other']);
const FIELDS = new Set(['type', 'product', 'purpose', 'name', 'org', 'email', 'phone', 'message', 'consent', 'website', 'locale', 'requestId']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function publicAddress(address) {
  const family = net.isIP(address);
  if (family === 4) {
    const [a, b, c] = address.split('.').map(Number);
    return !(a === 0 || a === 10 || a === 127 || a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
      (a === 192 && b === 0 && (c === 0 || c === 2)) || (a === 192 && b === 88 && c === 99) ||
      (a === 198 && (b === 18 || b === 19)) || (a === 198 && b === 51 && c === 100) ||
      (a === 203 && b === 0 && c === 113));
  }
  if (family === 6) {
    // Only global unicast; deny mapped IPv4, local/link-local, multicast,
    // documentation and protocol/tunnel allocation ranges.
    const halves = address.toLowerCase().split('::');
    const left = halves[0] ? halves[0].split(':') : [];
    const right = halves[1] ? halves[1].split(':') : [];
    const words = [...left, ...Array(8 - left.length - right.length).fill('0'), ...right].map(x => parseInt(x, 16));
    if (words[0] < 0x2000 || words[0] > 0x3fff) return false;
    if (words[0] === 0x2002) return false;
    if (words[0] === 0x2001 && (words[1] < 0x200 || words[1] === 0xdb8)) return false;
    if (words[0] === 0x3fff && words[1] < 0x1000) return false;
    return true;
  }
  return false;
}

function webhookUrl(value) {
  if (typeof value !== 'string' || value.length > 2048) return null;
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^\[|\]$/g, '').toLowerCase().replace(/\.$/, '');
    if (url.protocol !== 'https:' || url.username || url.password || url.hash || (url.port && url.port !== '443')) return null;
    if (!host || host === 'localhost' || !host.includes('.') && !net.isIP(host) || /\.(localhost|local|internal|test|invalid)$/.test(host)) return null;
    if (net.isIP(host) && !publicAddress(host)) return null;
    return { url, host };
  } catch { return null; }
}

function configuration(env) {
  if (env.INQUIRY_ENABLED !== 'true') return null;
  const target = webhookUrl(env.INQUIRY_WEBHOOK_URL);
  const token = env.INQUIRY_WEBHOOK_TOKEN;
  if (!target || typeof token !== 'string' || !token.trim() || token.length > 4096 || /[\r\n]/.test(token)) return null;
  const raw = typeof env.INQUIRY_ALLOWED_ORIGINS === 'string' ? env.INQUIRY_ALLOWED_ORIGINS.split(',').map(s => s.trim()).filter(Boolean) : [];
  if (!raw.length) return null;
  const origins = new Set();
  for (const value of raw) {
    try {
      const origin = new URL(value);
      if (origin.protocol !== 'https:' || origin.username || origin.password || origin.pathname !== '/' || origin.search || origin.hash) return null;
      origins.add(origin.origin);
    } catch { return null; }
  }
  return { ...target, token, origins };
}

function validate(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { error: 'invalid_request' };
  if (Object.keys(body).some(key => !FIELDS.has(key))) return { error: 'invalid_request' };
  if (body.website !== undefined && body.website !== '') return { error: 'invalid_request' };
  if (!TYPES.has(body.type)) return { error: 'invalid_type', field: 'type' };
  if (!PRODUCTS.has(body.product === undefined ? '' : body.product)) return { error: 'invalid_product', field: 'product' };
  if (!PURPOSES.has(body.purpose === undefined ? '' : body.purpose)) return { error: 'invalid_purpose', field: 'purpose' };
  if (body.consent !== true) return { error: 'consent_required', field: 'consent' };
  if (!['ko', 'en'].includes(body.locale)) return { error: 'invalid_locale', field: 'locale' };
  if (typeof body.requestId !== 'string' || !UUID.test(body.requestId)) return { error: 'invalid_request_id' };
  const payload = { type: body.type, product: body.product || '', purpose: body.purpose || '' };
  for (const [field, min, max] of [['name', 1, 80], ['org', 0, 100], ['email', 3, 254], ['phone', 0, 50], ['message', 10, 4000]]) {
    const value = body[field] === undefined && min === 0 ? '' : body[field];
    if (typeof value !== 'string') return { error: 'invalid_field', field };
    const cleaned = value.trim();
    const controls = field === 'message' ? /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/ : /[\x00-\x1f\x7f]/;
    if (cleaned.length < min || cleaned.length > max || controls.test(cleaned)) return { error: 'invalid_field', field };
    payload[field] = cleaned;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) return { error: 'invalid_email', field: 'email' };
  return { payload: { ...payload, consent: true, website: '', locale: body.locale, requestId: body.requestId } };
}

async function readBody(req) {
  const length = Number(req.headers?.['content-length']);
  if (Number.isFinite(length) && length > MAX_BODY_BYTES) throw Object.assign(new Error('body_too_large'), { status: 413 });
  if (req.body !== undefined) {
    const raw = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    if (Buffer.byteLength(raw) > MAX_BODY_BYTES) throw Object.assign(new Error('body_too_large'), { status: 413 });
    return JSON.parse(raw);
  }
  const chunks = []; let size = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > MAX_BODY_BYTES) throw Object.assign(new Error('body_too_large'), { status: 413 });
    chunks.push(buffer);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

async function resolvePublic(host, lookup) {
  const records = net.isIP(host) ? [{ address: host, family: net.isIP(host) }] : await lookup(host, { all: true, verbatim: true });
  if (!Array.isArray(records) || !records.length || records.some(record => !publicAddress(record.address))) throw new Error('unsafe_destination');
  return records;
}

function withTimeout(promise, milliseconds) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('operation_timeout')), milliseconds);
    Promise.resolve(promise).then(value => { clearTimeout(timer); resolve(value); }, error => { clearTimeout(timer); reject(error); });
  });
}

function sendWebhook({ url, token, payload, addresses }) {
  return new Promise((resolve, reject) => {
    const bytes = Buffer.from(JSON.stringify(payload));
    const request = https.request(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json', authorization: `Bearer ${token}`, 'content-length': bytes.length, 'idempotency-key': payload.requestId },
      // Pin the checked DNS results to this connection to prevent rebinding.
      lookup: (_host, options, callback) => options?.all ? callback(null, addresses) : callback(null, addresses[0].address, addresses[0].family),
    }, response => {
      // Node HTTPS does not follow redirects. Any redirect is an error.
      if (response.statusCode < 200 || response.statusCode >= 300) { response.resume(); reject(new Error('upstream_rejected')); return; }
      let size = 0; const chunks = [];
      response.on('data', chunk => {
        size += chunk.length;
        if (size > MAX_UPSTREAM_BYTES) response.destroy(new Error('upstream_too_large'));
        else chunks.push(chunk);
      });
      response.on('error', reject);
      response.on('end', () => {
        try { resolve({ statusCode: response.statusCode, json: JSON.parse(Buffer.concat(chunks).toString('utf8')) }); }
        catch { reject(new Error('upstream_invalid_response')); }
      });
    });
    const timer = setTimeout(() => request.destroy(new Error('upstream_timeout')), UPSTREAM_TIMEOUT_MS);
    request.on('error', reject);
    request.on('close', () => clearTimeout(timer));
    request.end(bytes);
  });
}

function createHandler({ env = process.env, lookup = dns.lookup.bind(dns), send = sendWebhook } = {}) {
  return async function inquiry(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const reply = (status, body) => { res.statusCode = status; res.end(JSON.stringify(body)); };
    const config = configuration(env);
    if (req.method === 'GET') return reply(200, { available: Boolean(config) });
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return reply(405, { ok: false, error: 'method_not_allowed' }); }
    if (!config) return reply(503, { ok: false, error: 'service_unavailable' });
    const origin = req.headers?.origin;
    if (typeof origin !== 'string' || !config.origins.has(origin)) return reply(403, { ok: false, error: 'origin_not_allowed' });
    const contentType = req.headers?.['content-type'];
    if (typeof contentType !== 'string' || contentType.split(';')[0].trim().toLowerCase() !== 'application/json') return reply(415, { ok: false, error: 'json_required' });
    let body;
    try { body = await readBody(req); }
    catch (error) { return reply(error.status === 413 ? 413 : 400, { ok: false, error: error.status === 413 ? 'body_too_large' : 'invalid_json' }); }
    const checked = validate(body);
    if (checked.error) return reply(400, { ok: false, ...checked });
    try {
      const addresses = await withTimeout(resolvePublic(config.host, lookup), DNS_TIMEOUT_MS);
      const result = await withTimeout(send({ url: config.url, token: config.token, payload: checked.payload, addresses }), UPSTREAM_TIMEOUT_MS);
      const reference = result?.json?.reference;
      if (!Number.isInteger(result?.statusCode) || result.statusCode < 200 || result?.statusCode >= 300 || result?.json?.ok !== true || typeof reference !== 'string' || !reference.trim() || reference.length > 120 || /[\x00-\x1f\x7f]/.test(reference)) throw new Error('upstream_not_confirmed');
      return reply(200, { ok: true, reference: reference.trim() });
    } catch {
      // Never echo webhook URLs, tokens, upstream error bodies or personal data.
      return reply(502, { ok: false, error: 'delivery_not_confirmed' });
    }
  };
}

module.exports = createHandler();
module.exports.createHandler = createHandler;
module.exports._internals = { publicAddress, webhookUrl, configuration, validate, resolvePublic };
