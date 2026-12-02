/* WELLGOING inquiries: shared Korean/English UI; no data is sent before submission. */
(() => {
  'use strict';
  const ENDPOINT = '/api/inquiry';
  const ADDRESS = 'wellgoing@wellgoing.kr';
  const TYPES = ['product', 'institution', 'ai', 'global', 'partnership'];
  const PRODUCTS = ['body-shield', 'dent-shield', 'ai-care'];
  const PURPOSES = ['purchase', 'supply', 'documents', 'development', 'partnership', 'demo', 'other'];
  const copy = {
    ko: {
      types: { product: '제품 문의', institution: '기관 공급', ai: 'AI 케어', global: '해외 유통', partnership: '기타 제휴' },
      products: { 'body-shield': '비채 바디쉴드', 'dent-shield': '비채 덴트쉴드', 'ai-care': '웰고잉 AI 케어' },
      purposes: { purchase: '구매 안내', supply: '기관·유통 공급', documents: '제품·시험 자료 요청', development: '제품 개발·출시', partnership: '사업 제휴', demo: '서비스 도입 상담', other: '기타' },
      fields: { type: '문의 유형', product: '관심 제품·서비스', purpose: '문의 목적', name: '성함 / 담당자', org: '회사 / 기관명', email: '이메일', phone: '연락처', message: '문의 내용' },
      checking: '문의 방법 확인 중…', emailButton: '이메일 앱에서 문의 작성하기', serverButton: '문의 접수하기', sending: '문의 접수 중…', doneButton: '접수 완료',
      emailMode: '이메일 작성 방식', serverMode: '홈페이지 접수 방식',
      emailIntro: '문의 내용을 작성하면 이메일 앱에 초안을 전달합니다. 이메일 앱에서 직접 보내기를 눌러주세요. 앱이 열리지 않으면 아래 주소로 문의하실 수 있습니다.',
      serverIntro: '아래 양식으로 문의를 접수하실 수 있습니다. 필수 항목을 작성하고 개인정보 수집·이용 안내를 확인해 주세요.',
      emailNotice: '입력 내용은 이 사이트에 접수·저장되지 않습니다. 이메일 앱에서 직접 보내기를 눌러야 웰고잉에 전달됩니다.',
      serverNotice: '문의 접수하기를 누르면 입력한 정보가 웰고잉의 문의 응대 담당자에게 전달됩니다. 성공 안내와 접수 번호가 표시되면 접수가 완료된 것입니다.',
      emailConsent: '동의 후 이메일 앱에 입력 내용을 전달합니다. 최종 발송은 이메일 앱에서 직접 진행합니다.',
      serverConsent: '문의 응대를 위해 입력한 정보를 웰고잉에 전달합니다. 처리에 관한 자세한 내용은 개인정보 처리방침을 확인해 주세요.',
      summary: '입력 내용을 확인해 주세요. 첫 번째 수정 항목으로 이동했습니다.',
      required: '이 항목을 입력해 주세요.', choose: '항목을 선택해 주세요.', invalidChoice: '목록에서 항목을 다시 선택해 주세요.',
      emailError: '이메일 주소 형식을 확인해 주세요.', shortMessage: '문의 내용을 10자 이상 입력해 주세요.', longValue: '입력 가능한 글자 수를 초과했습니다.', consentError: '개인정보 수집·이용 안내를 확인하고 동의해 주세요.',
      emailOpened: '이메일 앱으로 작성 요청을 보냈습니다. 아직 문의가 접수된 것은 아닙니다. 앱에서 수신 주소와 내용을 확인한 뒤 직접 보내기를 눌러주세요. 앱이 열리지 않으면 문의 내용과 이메일 주소를 복사해 직접 보내실 수 있습니다.',
      success: '문의가 접수되었습니다. 접수 번호: ', failure: '문의 접수를 완료하지 못했습니다. 입력 내용은 유지됩니다. 잠시 후 다시 시도하거나 이메일 작성 방식으로 문의해 주세요.',
      uncertain: '접수 결과를 확인하지 못했습니다. 입력 내용은 유지됩니다. 중복 문의를 피하려면 잠시 후 다시 시도하거나 이메일로 접수 여부를 확인해 주세요.',
      fallback: '이메일 작성 방식으로 전환했습니다. 안내를 확인하고 개인정보 이용에 다시 동의한 뒤 이메일 초안을 열어주세요.',
      copiedAddress: '이메일 주소를 복사했습니다.', copyAddressFailed: '자동 복사가 지원되지 않습니다. 주소를 직접 선택해 복사해 주세요: ',
      copiedDraft: '문의 내용을 복사했습니다. 이메일 작성 화면에 붙여 넣어주세요.', copyDraftFailed: '자동 복사가 지원되지 않습니다. 아래 내용을 직접 선택해 복사해 주세요.',
      count: ' / 4,000자', noSelection: '미선택', subject: '[웰고잉] ', subjectLabel: '제목', recipientLabel: '받는 사람'
    },
    en: {
      types: { product: 'Product inquiry', institution: 'Institutional supply', ai: 'AI care', global: 'International distribution', partnership: 'Other partnership' },
      products: { 'body-shield': 'BICHAE Body Shield', 'dent-shield': 'BICHAE Dent Shield', 'ai-care': 'WELLGOING AI Care' },
      purposes: { purchase: 'Purchasing', supply: 'Institutional / distribution supply', documents: 'Product / test documentation', development: 'Product development / launch', partnership: 'Business partnership', demo: 'Service consultation', other: 'Other' },
      fields: { type: 'Inquiry type', product: 'Product / service', purpose: 'Purpose', name: 'Name / contact person', org: 'Organization', email: 'Email', phone: 'Phone', message: 'Message' },
      checking: 'Checking inquiry options…', emailButton: 'Prepare inquiry in email app', serverButton: 'Submit inquiry', sending: 'Submitting inquiry…', doneButton: 'Inquiry received',
      emailMode: 'Send with your email app', serverMode: 'Submit on this website',
      emailIntro: 'Complete the form to prepare a draft in your email app, then press Send there. If your email app does not open, you can contact us at the address below.',
      serverIntro: 'Use the form below to send an inquiry. Complete the required fields and review the privacy notice before submitting.',
      emailNotice: 'This website does not receive or store this form. You must press Send in your email app to deliver it to WELLGOING.',
      serverNotice: 'Submitting sends the information you enter to the WELLGOING team handling inquiries. Your inquiry is complete only when a success message and reference number appear.',
      emailConsent: 'After consent, the information is passed to your email app. You send the final message from that app yourself.',
      serverConsent: 'The information you enter is sent to WELLGOING to respond to your inquiry. See the privacy policy for details on processing.',
      summary: 'Please check your entries. Focus has moved to the first field that needs attention.',
      required: 'Please complete this field.', choose: 'Please select an option.', invalidChoice: 'Please select an option from the list.',
      emailError: 'Please enter a valid email address.', shortMessage: 'Please enter at least 10 characters.', longValue: 'The maximum character count has been exceeded.', consentError: 'Please review and agree to the privacy notice.',
      emailOpened: 'A draft request was sent to your email app. Your inquiry has not been received yet. Check the recipient and message, then press Send in the app. If it does not open, copy the inquiry and email address and send them manually.',
      success: 'Your inquiry has been received. Reference: ', failure: 'We could not complete your inquiry. Your entries have been kept. Please try again later or use the email option.',
      uncertain: 'We could not confirm the result. Your entries have been kept. To avoid duplicate inquiries, wait before retrying or email us to confirm receipt.',
      fallback: 'Switched to the email option. Review the notice and agree again before opening your email draft.',
      copiedAddress: 'Email address copied.', copyAddressFailed: 'Automatic copying is unavailable. Select and copy this address: ',
      copiedDraft: 'Inquiry copied. Paste it into your email message.', copyDraftFailed: 'Automatic copying is unavailable. Select and copy the text below.',
      count: ' / 4,000 characters', noSelection: 'Not selected', subject: '[WELLGOING] ', subjectLabel: 'Subject', recipientLabel: 'To'
    }
  };

  function contextFrom(search) {
    const params = new URLSearchParams(search);
    const allowed = { type: TYPES, product: PRODUCTS, purpose: PURPOSES };
    return Object.fromEntries(Object.entries(allowed).map(([key, values]) => [key, values.includes(params.get(key)) ? params.get(key) : '']));
  }
  function validate(data) {
    const errors = {};
    if (!TYPES.includes(data.type)) errors.type = data.type ? 'invalidChoice' : 'choose';
    if (data.product && !PRODUCTS.includes(data.product)) errors.product = 'invalidChoice';
    if (data.purpose && !PURPOSES.includes(data.purpose)) errors.purpose = 'invalidChoice';
    if (!data.name.trim()) errors.name = 'required';
    if (!data.email.trim()) errors.email = 'required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'emailError';
    if (data.message.trim().length < 10) errors.message = 'shortMessage';
    for (const [field, limit] of Object.entries({ name: 80, org: 100, email: 254, phone: 50, message: 4000 })) {
      if (data[field].length > limit) errors[field] = 'longValue';
    }
    if (!data.consent) errors.consent = 'consentError';
    return errors;
  }
  function emailDraft(data, locale) {
    const t = copy[locale] || copy.ko;
    const subject = t.subject + (t.types[data.type] || t.noSelection) + ' / ' + data.name;
    const values = { ...data, type: t.types[data.type] || t.noSelection, product: t.products[data.product] || t.noSelection, purpose: t.purposes[data.purpose] || t.noSelection };
    const body = Object.entries(t.fields).map(([field, label]) => label + ': ' + (values[field] || '-')).join('\n');
    return { subject, body, uri: 'mailto:' + ADDRESS + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body) };
  }
  function createRequestId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    const bytes = new Uint8Array(16);
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') crypto.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = [...bytes].map(value => value.toString(16).padStart(2, '0')).join('');
    return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
  }
  // Pure helpers can be checked without opening an email client or submitting data.
  if (typeof module === 'object' && module.exports) module.exports = { contextFrom, validate, emailDraft, createRequestId };
  if (typeof document === 'undefined') return;
  const form = document.getElementById('inquiryForm');
  if (!form) return;
  const locale = document.documentElement.lang.startsWith('en') ? 'en' : 'ko';
  const t = copy[locale];
  const field = name => form.elements.namedItem(name);
  const submit = document.getElementById('inquirySubmit');
  const feedback = document.getElementById('formFeedback');
  const summary = document.getElementById('inquiryErrorSummary');
  const modeLabel = document.getElementById('inquiryMode');
  const modeNotice = document.getElementById('inquiryModeNotice');
  const consentNotice = document.getElementById('inquiryConsentNotice');
  const intro = document.getElementById('inquiryIntro');
  const fallback = document.getElementById('inquiryEmailFallback');
  const clipboardStatus = document.getElementById('inquiryCopyStatus');
  const draftFallback = document.getElementById('inquiryDraftCopy');
  const counter = document.getElementById('inquiryCharacterCount');
  let mode = 'email', busy = false, submitted = false, requestId = null, requestSignature = '';
  form.noValidate = true;
  const context = contextFrom(location.search);
  Object.entries(context).forEach(([key, value]) => { if (value) field(key).value = value; });
  function values() {
    const data = Object.fromEntries(new FormData(form));
    for (const key of ['type', 'product', 'purpose', 'name', 'org', 'email', 'phone', 'message', 'website']) data[key] = String(data[key] || '').trim();
    data.consent = field('consent').checked;
    return data;
  }
  function setMode(next) {
    mode = next;
    const server = next === 'server';
    modeLabel.textContent = server ? t.serverMode : t.emailMode;
    modeNotice.textContent = server ? t.serverNotice : t.emailNotice;
    consentNotice.textContent = server ? t.serverConsent : t.emailConsent;
    intro.textContent = server ? t.serverIntro : t.emailIntro;
    submit.textContent = server ? t.serverButton : t.emailButton;
    form.dataset.inquiryMode = next;
    submit.disabled = false;
  }
  function showErrors(errors) {
    for (const name of ['type', 'product', 'purpose', 'name', 'org', 'email', 'phone', 'message', 'consent']) {
      const message = document.getElementById('inquiry-' + name + '-error');
      message.textContent = errors[name] ? t[errors[name]] : '';
      message.hidden = !errors[name];
      if (errors[name]) field(name).setAttribute('aria-invalid', 'true');
      else field(name).removeAttribute('aria-invalid');
    }
    const first = Object.keys(errors)[0];
    summary.hidden = !first;
    summary.textContent = first ? t.summary : '';
    if (first) field(first).focus();
    return !first;
  }
  function announce(message, state) {
    feedback.textContent = message;
    feedback.dataset.state = state;
    // Only non-personal event details; no field values are included.
    document.dispatchEvent(new CustomEvent('wellgoing:inquiry', { detail: { state, mode } }));
  }
  function count() { counter.textContent = field('message').value.length.toLocaleString(locale) + t.count; }
  count();
  field('message').addEventListener('input', count);
  form.addEventListener('input', event => {
    if (submitted && !busy) {
      const errors = validate(values());
      const name = event.target.name;
      const error = document.getElementById('inquiry-' + name + '-error');
      if (error && !errors[name]) { error.hidden = true; error.textContent = ''; event.target.removeAttribute('aria-invalid'); }
    }
  });
  async function availability() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(ENDPOINT, { method: 'GET', headers: { Accept: 'application/json' }, signal: controller.signal, cache: 'no-store', credentials: 'same-origin' });
      const status = response.ok ? await response.json() : null;
      setMode(status?.available === true ? 'server' : 'email');
    } catch { setMode('email'); }
    finally { clearTimeout(timeout); }
  }
  submit.disabled = true;
  submit.textContent = t.checking;
  availability();

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || submit.disabled) return;
    submitted = true;
    const data = values();
    if (!showErrors(validate(data))) return;
    if (mode === 'email') {
      const draft = emailDraft(data, locale);
      announce(t.emailOpened, 'email-draft');
      location.href = draft.uri;
      return;
    }
    busy = true;
    form.setAttribute('aria-busy', 'true');
    submit.disabled = true;
    submit.textContent = t.sending;
    fallback.hidden = true;
    const signature = JSON.stringify(data);
    if (!requestId || signature !== requestSignature) {
      requestId = createRequestId();
      requestSignature = signature;
    }
    const controls = [...form.elements].map(control => [control, control.disabled]);
    controls.forEach(([control]) => { control.disabled = true; });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...data, locale, requestId }), credentials: 'same-origin', signal: controller.signal });
      const result = await response.json().catch(() => null);
      if (response.ok && result?.ok === true && typeof result.reference === 'string' && result.reference.length > 0) {
        announce(t.success + result.reference, 'success');
        form.reset();
        Object.entries(context).forEach(([key, value]) => { if (value) field(key).value = value; });
        count();
        submitted = false;
        requestId = null;
        requestSignature = '';
        feedback.tabIndex = -1;
        feedback.focus();
      } else {
        announce(t.failure, 'error');
        fallback.hidden = false;
      }
    } catch {
      announce(t.uncertain, 'error');
      fallback.hidden = false;
    } finally {
      clearTimeout(timeout);
      controls.forEach(([control, disabled]) => { control.disabled = disabled; });
      busy = false;
      form.removeAttribute('aria-busy');
      submit.disabled = false;
      submit.textContent = t.serverButton;
    }
  });
  fallback.addEventListener('click', () => {
    if (busy) return;
    field('consent').checked = false;
    setMode('email');
    fallback.hidden = true;
    announce(t.fallback, 'email-fallback');
    field('consent').focus();
  });
  document.getElementById('inquiryCopyAddress').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(ADDRESS); clipboardStatus.textContent = t.copiedAddress; }
    catch { clipboardStatus.textContent = t.copyAddressFailed + ADDRESS; }
  });
  document.getElementById('inquiryCopyDraft').addEventListener('click', async () => {
    const draft = emailDraft(values(), locale);
    const text = t.recipientLabel + ': ' + ADDRESS + '\n' + t.subjectLabel + ': ' + draft.subject + '\n\n' + draft.body;
    try { await navigator.clipboard.writeText(text); clipboardStatus.textContent = t.copiedDraft; }
    catch { draftFallback.hidden = false; draftFallback.value = text; draftFallback.focus(); draftFallback.select(); clipboardStatus.textContent = t.copyDraftFailed; }
  });
})();
