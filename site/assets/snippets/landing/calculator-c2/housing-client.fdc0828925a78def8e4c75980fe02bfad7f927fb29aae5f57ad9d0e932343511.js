// One existing calc caller will delegate here; no extra form submit listener.
// Pending storage contains public correlation only, never contact/file payload.
(function (root) {
  'use strict';
  if (Object.prototype.hasOwnProperty.call(root, 'AvangardCalculatorC2')) throw new Error('C2_namespace_collision');
  var endpoint = '/assets/snippets/landing/calculator-c2/housing.php';
  var storageKey = 'avangard.calculator.c2.164.pending';
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  var pending = null, busy = false, ready = false;
  var form, consent, button, status, check;
  function result(error) { return { ok: false, error: error }; }
  function show(text) { if (status) status.textContent = text; }
  function controls() { if (button) button.disabled = busy || !!pending || !ready; if (check) { check.hidden = !pending; check.disabled = busy; } }
  function unknown() { show('Результат пока не подтверждён. Проверьте статус; повторно отправлять заявку не нужно.'); return result('Результат отправки не подтверждён. Нажмите «Проверить статус».'); }
  function clear() { root.sessionStorage.removeItem(storageKey); pending = null; }
  function confirmed(response, data) { return response.status === 200 && data && pending && data.request_key === pending.key && data.state === 'confirmed' && Number.isSafeInteger(data.result) && data.result > 0; }
  function statusGet() {
    if (!ready || busy || !pending) return Promise.resolve(result('Нет ожидающей заявки.'));
    busy = true; controls();
    return root.fetch(endpoint, { method: 'GET', credentials: 'same-origin', cache: 'no-store', redirect: 'error', headers: { 'Idempotency-Key': pending.key } })
      .then(function (response) { return response.json().then(function (data) { if (confirmed(response, data)) { clear(); show('Заявка и вложение, если оно было выбрано, подтверждены.'); return { ok: true, result: data.result }; } return unknown(); }); })
      .catch(unknown).finally(function () { busy = false; controls(); });
  }
  function init() {
    if (ready) return;
    form = root.document.getElementById('calcLeadForm'); consent = root.document.getElementById('calcLeadConsent');
    status = root.document.getElementById('avCalcC2Status'); check = root.document.getElementById('avCalcC2Check');
    if (!form || !consent || !status || !check) return;
    var buttons = form.querySelectorAll('button[type="submit"],input[type="submit"]');
    if (buttons.length !== 1 || consent.form !== form || consent.type !== 'checkbox' || consent.defaultChecked) { show('Отправка пока недоступна. Свяжитесь с нами по телефону.'); return; }
    button = buttons[0];
    try {
      var saved = root.sessionStorage.getItem(storageKey);
      if (saved) { var value = JSON.parse(saved); if (!value || !UUID.test(value.key) || !Number.isFinite(value.created)) throw new Error('C2_pending_invalid'); pending = { key: value.key, created: value.created }; }
      root.sessionStorage.setItem(storageKey + '.probe', '1'); root.sessionStorage.removeItem(storageKey + '.probe');
      if (root.isSecureContext !== true || !root.crypto || typeof root.crypto.randomUUID !== 'function') throw new Error('C2_crypto_unavailable');
      ready = true;
    } catch (e) { show('Не удалось подготовить отправку. Свяжитесь с нами по телефону.'); controls(); return; }
    check.addEventListener('click', statusGet); controls(); if (pending) { unknown(); statusGet(); }
  }
  function payload(input) {
    var out, entries;
    try { entries = Array.from(root.URLSearchParams.prototype.entries.call(input)); out = new root.URLSearchParams(); }
    catch (e) { try { entries = Array.from(root.FormData.prototype.entries.call(input)); out = new root.FormData(); } catch (ignored) { throw new Error('Неверный формат заявки.'); } }
    // Server derives policy text/page itself. Do not send stale caller metadata.
    // Assignment belongs to the backend. Legacy offer flags/filename already
    // appear in the builder's COMMENTS; the actual file is verified separately.
    var owned = ['lf_form_id', 'lf_consent_given', 'lf_consent_required', 'lf_consent_text_version', 'lf_consent_text', 'lf_consent_url', 'lf_page_url', 'fields[ASSIGNED_BY_ID]', 'lf_better_offer', 'lf_competitor_file_name'];
    var comments = [], fileCount = 0;
    entries.forEach(function (entry) {
      if (entry[0] === 'fields[COMMENTS]') { if (typeof entry[1] !== 'string') throw new Error('Неверные данные расчёта.'); comments.push(entry[1]); return; }
      if (entry[0] === 'competitor_offer_file' && ++fileCount > 1) throw new Error('Можно прикрепить только один файл.');
      if (owned.indexOf(entry[0]) < 0) out.append(entry[0], entry[1]);
    });
    // PHP collapses duplicate scalar names: retain every calculation/comment
    // block explicitly instead of silently keeping only the final one.
    if (comments.length) out.append('fields[COMMENTS]', comments.join('\n\n'));
    out.set('lf_form_id', 'calcLeadForm'); out.set('lf_consent_given', '1'); out.set('lf_consent_text_version', 'calculator-c2-20261015');
    return out;
  }
  function submit(input) {
    init();
    if (!ready) return Promise.resolve(result('Отправка пока недоступна. Свяжитесь с нами по телефону.'));
    if (busy || pending) { controls(); return Promise.resolve(unknown()); }
    if (!form.isConnected || !consent.isConnected || consent.disabled || consent.matches(':disabled') || !consent.checked) return Promise.resolve(result('Подтвердите согласие на обработку персональных данных.'));
    var body;
    try {
      body = payload(input); pending = { key: root.crypto.randomUUID().toLowerCase(), created: Date.now() };
      if (!UUID.test(pending.key)) throw new Error('C2_key_invalid'); root.sessionStorage.setItem(storageKey, JSON.stringify(pending));
    } catch (e) { pending = null; return Promise.resolve(result('Не удалось подготовить заявку. Свяжитесь с нами по телефону.')); }
    busy = true; controls(); show('Отправляем заявку…');
    var headers = { 'Idempotency-Key': pending.key }, isMultipart = body instanceof root.FormData;
    if (!isMultipart) headers['Content-Type'] = 'application/x-www-form-urlencoded; charset=UTF-8';
    var promise;
    try { promise = root.fetch(endpoint, { method: 'POST', credentials: 'same-origin', cache: 'no-store', redirect: 'error', headers: headers, body: isMultipart ? body : body.toString() }); }
    catch (e) { promise = Promise.reject(e); }
    return promise.then(function (response) { return response.json().then(function (data) {
      if (confirmed(response, data)) { clear(); show('Заявка и вложение, если оно было выбрано, подтверждены.'); return { ok: true, result: data.result }; }
      if (data && pending && data.request_key === pending.key && data.state === 'rejected' && data.accepted === false && [400,403,405,413,415,422,429,503].indexOf(response.status) >= 0) { clear(); show('Заявка не отправлена. Проверьте данные и согласие.'); return result('Заявка не отправлена. Проверьте поля и согласие.'); }
      return unknown();
    }); }).catch(unknown).finally(function () { busy = false; controls(); root.setTimeout(controls, 0); });
  }
  Object.defineProperty(root, 'AvangardCalculatorC2', { value: Object.freeze({ submit: submit, checkStatus: statusGet }), writable: false, configurable: false });
  if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
})(globalThis);
