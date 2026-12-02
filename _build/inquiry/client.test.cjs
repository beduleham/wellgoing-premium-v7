'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { contextFrom, validate, emailDraft, createRequestId } = require('../../inquiry.js');
const { validate: validateServer } = require('../../api/inquiry.js')._internals;

function validInquiry(overrides = {}) {
  return { type: 'institution', product: 'body-shield', purpose: 'documents', name: 'Test User', org: 'Example Organization', email: 'test@example.com', phone: '', message: 'Please send product documentation.', consent: true, website: '', ...overrides };
}

for (const locale of ['ko', 'en']) {
  test(`${locale} email draft keeps the recipient, localized subject and body separate`, () => {
    const inquiry = validInquiry({ name: 'Test & Name', message: 'Please send product information.\nQuantity: 20 & 40\nNotes: + ? # %' });
    const draft = emailDraft(inquiry, locale);
    const uri = new URL(draft.uri);
    assert.equal(uri.protocol, 'mailto:');
    assert.equal(uri.pathname, 'wellgoing@wellgoing.kr');
    assert.equal(uri.searchParams.get('subject'), draft.subject);
    assert.equal(uri.searchParams.get('body'), draft.body);
    assert.equal([...uri.searchParams.keys()].join(','), 'subject,body');
    assert.equal(uri.hash, '');
    assert.ok(draft.body.includes(inquiry.message));
    assert.ok(draft.body.includes(inquiry.email));
    assert.ok(draft.subject.includes(locale === 'ko' ? '기관 공급' : 'Institutional supply'));
    assert.ok(draft.body.includes(locale === 'ko' ? '제품·시험 자료 요청' : 'Product / test documentation'));
  });
}

test('inquiry context accepts known choices and ignores arbitrary URL data', () => {
  assert.deepEqual(contextFrom('?type=institution&product=body-shield&purpose=documents'), { type: 'institution', product: 'body-shield', purpose: 'documents' });
  assert.deepEqual(contextFrom('?type=%3Cscript%3E&product=../private&purpose=%E0%A4%A&name=Test'), { type: '', product: '', purpose: '' });
  assert.deepEqual(contextFrom('?type=ai&product=ai-care&purpose=demo&unknown=anything'), { type: 'ai', product: 'ai-care', purpose: 'demo' });
  assert.deepEqual(contextFrom(''), { type: '', product: '', purpose: '' });
});

test('required values, malformed email and consent block submission', () => {
  const errors = validate(validInquiry({ type: '', name: '   ', email: 'invalid-address', message: 'short', consent: false }));
  assert.deepEqual(errors, { type: 'choose', name: 'required', email: 'emailError', message: 'shortMessage', consent: 'consentError' });
  assert.equal(validate(validInquiry({ email: '   ' })).email, 'required');
});

test('unknown selections are rejected and optional empty values are accepted', () => {
  assert.deepEqual(validate(validInquiry({ product: '', purpose: '', org: '', phone: '' })), {});
  assert.deepEqual(validate(validInquiry({ type: 'unknown', product: 'unknown', purpose: 'unknown' })), { type: 'invalidChoice', product: 'invalidChoice', purpose: 'invalidChoice' });
});

test('message length boundaries use trimmed content and enforce the maximum', () => {
  assert.equal(validate(validInquiry({ message: ' 123456789 ' })).message, 'shortMessage');
  assert.deepEqual(validate(validInquiry({ message: '1234567890' })), {});
  assert.deepEqual(validate(validInquiry({ message: 'x'.repeat(4000) })), {});
  assert.equal(validate(validInquiry({ message: 'x'.repeat(4001) })).message, 'longValue');
  assert.equal(validate(validInquiry({ name: 'x'.repeat(81) })).name, 'longValue');
});

test('client request IDs and documented payload are accepted by the strict server contract', () => {
  const requestId = createRequestId();
  assert.match(requestId, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  assert.notEqual(requestId, createRequestId());
  const payload = { ...validInquiry(), locale: 'en', requestId };
  const result = validateServer(payload);
  assert.ok(result.payload, JSON.stringify(result));
  assert.equal(result.payload.requestId, requestId);
  assert.equal(result.payload.email, payload.email);
});
