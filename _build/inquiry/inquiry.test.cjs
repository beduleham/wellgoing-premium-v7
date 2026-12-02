'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createHandler, _internals } = require('../../api/inquiry.js');
const config = {
  INQUIRY_ENABLED: 'true',
  INQUIRY_WEBHOOK_URL: 'https://receiver.example.com/inquiry',
  INQUIRY_WEBHOOK_TOKEN: 'test-only-token',
  INQUIRY_ALLOWED_ORIGINS: 'https://wellgoing.example.com,https://www.wellgoing.example.com',
};
const payload = {
  type: 'institution', product: 'body-shield', purpose: 'supply',
  name: '테스트 담당자', org: '테스트 기관', email: 'test@example.com', phone: '',
  message: '테스트 데이터이며 실제로 발송하지 않습니다.', consent: true, website: '', locale: 'ko',
  requestId: 'a0886c67-5014-4cce-9e73-c09d6bf637c1',
};
async function call({ method = 'POST', body = payload, headers = {}, env = config, lookup, send } = {}) {
  const calls = [];
  const handler = createHandler({
    env,
    lookup: lookup || (async () => [{ address: '93.184.216.34', family: 4 }]),
    send: send || (async request => { calls.push(request); return { statusCode: 200, json: { ok: true, reference: 'TEST-0001' } }; }),
  });
  const req = { method, body, headers: { origin: 'https://wellgoing.example.com', 'content-type': 'application/json', ...headers } };
  const result = { headers: {}, statusCode: 0 };
  const res = { setHeader(name, value) { result.headers[name] = value; }, set statusCode(status) { result.statusCode = status; }, end(value) { result.body = JSON.parse(value); } };
  await handler(req, res);
  return { ...result, calls };
}

test('unconfigured service advertises unavailable and never sends', async () => {
  const get = await call({ method: 'GET', env: {} });
  assert.deepEqual(get.body, { available: false });
  assert.equal(get.headers['Cache-Control'], 'no-store');
  const post = await call({ env: {} });
  assert.equal(post.statusCode, 503);
  assert.equal(post.calls.length, 0);
});

test('availability requires every setting and an explicit true flag', async () => {
  assert.deepEqual((await call({ method: 'GET' })).body, { available: true });
  for (const key of Object.keys(config)) {
    const env = { ...config }; delete env[key];
    assert.deepEqual((await call({ method: 'GET', env })).body, { available: false }, key);
  }
  assert.deepEqual((await call({ method: 'GET', env: { ...config, INQUIRY_ENABLED: '1' } })).body, { available: false });
});

test('unapproved/missing origins and unsupported methods are rejected', async () => {
  for (const origin of [undefined, 'null', 'https://wellgoing.example.com.attacker.com', 'https://other.example.com']) {
    const response = await call({ headers: { origin } });
    assert.equal(response.statusCode, 403);
    assert.equal(response.calls.length, 0);
  }
  const response = await call({ method: 'DELETE' });
  assert.equal(response.statusCode, 405);
  assert.equal(response.headers.Allow, 'GET, POST');
});

test('JSON content type and body limit are enforced', async () => {
  assert.equal((await call({ headers: { 'content-type': 'text/plain' } })).statusCode, 415);
  assert.equal((await call({ body: '{malformed' })).statusCode, 400);
  assert.equal((await call({ body: JSON.stringify(payload), headers: { 'content-type': 'application/json; charset=utf-8' } })).statusCode, 200);
  assert.equal((await call({ headers: { 'content-length': '32769' } })).statusCode, 413);
  assert.equal((await call({ body: { ...payload, message: '가'.repeat(12000) } })).statusCode, 413);
});

test('strict fields, enums, honeypot, consent and UUID validation', async () => {
  const invalid = [
    { type: 'unknown' }, { product: 'unknown' }, { purpose: 'unknown' },
    { consent: false }, { consent: 'true' }, { locale: 'jp' }, { requestId: 'not-a-uuid' },
    { website: 'https://spam.example.com' }, { unexpected: 'not accepted' },
    { name: '' }, { name: 'x'.repeat(81) }, { org: 'x'.repeat(101) },
    { email: 'not-an-email' }, { email: 'x'.repeat(255) }, { phone: 'x'.repeat(51) },
    { name: 'Name\nInjected' }, { message: 'short' }, { message: 'x'.repeat(4001) }, { message: 'invalid\u0000content' },
  ];
  for (const patch of invalid) {
    const response = await call({ body: { ...payload, ...patch } });
    assert.equal(response.statusCode, 400, JSON.stringify(patch));
    assert.equal(response.calls.length, 0);
  }
  for (const body of [null, [], 'null', '[]']) assert.equal((await call({ body })).statusCode, 400);
});

test('confirmed upstream receipt returns only a reference and normalized fields', async () => {
  const response = await call({ body: { ...payload, name: '  담당자  ', locale: 'en' } });
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body, { ok: true, reference: 'TEST-0001' });
  assert.equal(response.calls.length, 1);
  assert.equal(response.calls[0].payload.name, '담당자');
  assert.equal(response.calls[0].payload.locale, 'en');
  assert.equal(response.calls[0].payload.requestId, payload.requestId);
  assert.deepEqual(response.calls[0].addresses, [{ address: '93.184.216.34', family: 4 }]);
  assert.equal(JSON.stringify(response.body).includes(config.INQUIRY_WEBHOOK_TOKEN), false);
});

test('optional fields receive empty values, required fields stay strict', async () => {
  const body = { ...payload }; for (const key of ['product', 'purpose', 'org', 'phone', 'website']) delete body[key];
  const response = await call({ body });
  assert.equal(response.statusCode, 200);
  for (const key of ['product', 'purpose', 'org', 'phone', 'website']) assert.equal(response.calls[0].payload[key], '');
});

test('HTTP success alone is not delivery confirmation', async () => {
  const results = [
    { statusCode: 200, json: {} }, { statusCode: 200, json: { ok: true } },
    { statusCode: 200, json: { ok: false, reference: 'NO' } },
    { statusCode: 200, json: { ok: 'true', reference: 'NO' } },
    { statusCode: 200, json: { ok: true, reference: '   ' } },
    { statusCode: 200, json: { ok: true, reference: 'x'.repeat(121) } },
    { statusCode: 200, json: { ok: true, reference: 'bad\nvalue' } },
    { json: { ok: true, reference: 'NO-STATUS' } },
    { statusCode: 302, json: { ok: true, reference: 'REDIRECT' } },
    { statusCode: 500, json: { ok: true, reference: 'ERROR' } },
  ];
  for (const result of results) {
    const response = await call({ send: async () => result });
    assert.equal(response.statusCode, 502);
    assert.deepEqual(response.body, { ok: false, error: 'delivery_not_confirmed' });
  }
});

test('upstream errors reveal neither secret nor personal details', async () => {
  const response = await call({ send: async () => { throw new Error('test-only-token test@example.com'); } });
  assert.equal(response.statusCode, 502);
  assert.deepEqual(response.body, { ok: false, error: 'delivery_not_confirmed' });
});

test('unsafe webhook URLs and invalid origin settings leave API disabled', async () => {
  for (const url of ['http://receiver.example.com', 'https://localhost/', 'https://localhost./', 'https://foo.internal/', 'https://127.0.0.1/', 'https://2130706433/', 'https://[::1]/', 'https://[::ffff:127.0.0.1]/', 'https://10.0.0.2/', 'https://receiver.example.com:8443/', 'https://user:pass@receiver.example.com/']) {
    const response = await call({ method: 'GET', env: { ...config, INQUIRY_WEBHOOK_URL: url } });
    assert.deepEqual(response.body, { available: false }, url);
  }
  assert.equal(_internals.configuration({ ...config, INQUIRY_ALLOWED_ORIGINS: '*' }), null);
  assert.equal(_internals.configuration({ ...config, INQUIRY_ALLOWED_ORIGINS: 'https://wellgoing.example.com/path' }), null);
  assert.equal(_internals.configuration({ ...config, INQUIRY_WEBHOOK_TOKEN: 'token\r\ninjection' }), null);
});

test('private, reserved, mapped and mixed DNS results cannot reach upstream', async () => {
  const addresses = ['0.0.0.0', '10.0.0.1', '100.64.0.1', '127.0.0.1', '169.254.169.254', '172.16.1.1', '192.168.1.1', '198.18.0.1', '203.0.113.1', '224.0.0.1', '::1', '::ffff:10.0.0.1', 'fc00::1', 'fe80::1', '2001:db8::1', '2002:0a00:0001::1'];
  for (const address of addresses) assert.equal(_internals.publicAddress(address), false, address);
  assert.equal(_internals.publicAddress('93.184.216.34'), true);
  assert.equal(_internals.publicAddress('2606:4700:4700::1111'), true);
  for (const records of [[{ address: '10.0.0.1', family: 4 }], [{ address: '93.184.216.34', family: 4 }, { address: '127.0.0.1', family: 4 }], []]) {
    const response = await call({ lookup: async () => records });
    assert.equal(response.statusCode, 502);
    assert.equal(response.calls.length, 0);
  }
});

test('DNS failure is unavailable, never a success receipt', async () => {
  const response = await call({ lookup: async () => { throw new Error('ENOTFOUND'); } });
  assert.equal(response.statusCode, 502);
  assert.equal(response.calls.length, 0);
});

test('DNS and delivery timeouts cannot become success responses', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const dnsPending = call({ lookup: () => new Promise(() => {}) });
  for (let i = 0; i < 10; i++) await Promise.resolve();
  t.mock.timers.tick(2001);
  const dnsResponse = await dnsPending;
  assert.equal(dnsResponse.statusCode, 502);
  assert.equal(dnsResponse.calls.length, 0);
  const deliveryPending = call({ send: () => new Promise(() => {}) });
  for (let i = 0; i < 20; i++) await Promise.resolve();
  t.mock.timers.tick(6001);
  const deliveryResponse = await deliveryPending;
  assert.deepEqual(deliveryResponse.body, { ok: false, error: 'delivery_not_confirmed' });
});
