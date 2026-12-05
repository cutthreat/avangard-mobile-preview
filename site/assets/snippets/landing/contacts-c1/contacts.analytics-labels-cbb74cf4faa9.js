(function () {
  'use strict';
  var form = document.getElementById('FeedBackForm');
  var status = document.getElementById('FeedBackStatus');
  var notice = document.getElementById('FeedBackNotice');
  var submit = document.getElementById('fbSubmit');
  var reset = document.getElementById('fbResetBtn');
  var phone = document.getElementById('fbPhone');
  var consent = document.getElementById('avContactsConsent');
  var check = document.getElementById('avContactsCheck');
  if (!form || !status || !notice || !submit || !reset || !phone || !consent || !check) return;
  var endpoint = '/assets/snippets/landing/contacts-c1/submit.php';
  var storageKey = 'avangard.contacts.c1.pending';
  var pending = null, busy = false;

  // One existing backend and durable pending key. No public Bitrix widget,
  // localStorage PII, URL auto-fetch, automatic POST or alternate sender.
  var offerTopic = 'Лизинг товара';
  function field(name) { return form.elements && form.elements.namedItem(name); }
  var topic = field('val'), offerRow = document.getElementById('fbOfferRow');
  var offerBox = document.getElementById('fbOfferFields');
  var offerNames = ['lf_offer_context', 'lf_item_url', 'lf_monthly_payment', 'lf_payment_currency'];
  var offerControls = offerNames.map(field), initialOffer = null;
  var offerAvailable = !!(topic && offerRow && offerBox && offerControls.every(Boolean));
  if (offerAvailable) {
    var queryOffer = new URLSearchParams(window.location ? window.location.search : '').get('leasing_offer');
    if (queryOffer === 'general' || queryOffer === '7745' || queryOffer === 'housing') initialOffer = queryOffer;
  }
  function housingMode() { return offerAvailable && topic.value === offerTopic && offerControls[0].value === 'housing'; }
  function syncOfferMode() {
    if (!offerAvailable) return;
    var active = topic.value === offerTopic;
    offerRow.hidden = !active; offerBox.disabled = !active;
    var housing = housingMode(), name = field('fbName');
    offerControls.forEach(function (control, index) { control.required = active && (!housing || index === 0 || index === 3); });
    if (name) name.required = !housing;
    var labels = {fbNameLabel: housing ? 'Ваше имя (необязательно)' : 'Ваше имя *',
      fbOfferLegend: housing ? 'Заявка на лизинг жилья' : 'Заявка на лизинг товара',
      fbOfferUrlLabel: housing ? 'Ссылка на объект (необязательно)' : 'Ссылка на товар *',
      fbOfferPaymentLabel: housing ? 'Желаемый платёж в месяц (необязательно)' : 'Желаемый платёж в месяц *'};
    Object.keys(labels).forEach(function (id) { var node = document.getElementById(id); if (node) node.textContent = labels[id]; });
    var help = document.getElementById('fbHousingHelp'); if (help) help.hidden = !housing;
    offerControls[1].placeholder = housing ? 'https://сайт.by/объект' : 'https://магазин.by/товар';
  }
  function resetOfferMode() {
    if (!offerAvailable) return;
    if (initialOffer) { topic.value = offerTopic; offerControls[0].value = initialOffer; }
    syncOfferMode();
  }
  if (offerAvailable) { topic.addEventListener('change', syncOfferMode); offerControls[0].addEventListener('change', syncOfferMode); }
  resetOfferMode();

  var keyPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  function show(text, ok) {
    status.textContent = text; status.style.color = ok ? '#1d7f3b' : '#900';
    notice.className = 'show ' + (ok ? 'ok' : 'err'); notice.textContent = text;
  }
  function controls() {
    submit.disabled = busy || !!pending;
    reset.disabled = busy || !!pending;
    submit.value = busy ? 'ОТПРАВКА...' : 'ОТПРАВИТЬ';
    check.hidden = !pending; check.disabled = busy;
  }
  function unknown() {
    show('Проверяем результат отправки. Нажмите «Проверить статус». Если вопрос срочный, позвоните нам.', false);
    controls();
  }
  function clearPending() {
    sessionStorage.removeItem(storageKey); pending = null;
  }
  function confirm() {
    clearPending(); form.reset(); resetOfferMode();
    show('Спасибо! Заявка отправлена. Мы свяжемся с вами.', true);
  }
  function trackConfirmedContact() {
    // Test and archive hosts share the site templates with the primary host.
    var hostname = window.location.hostname;
    if (hostname !== 'avangard.by' && hostname !== 'www.avangard.by') return;
    var consentManager = window.AvConsentManager;
    if (!consentManager || !consentManager.getState().analytics) return;
    var details = { form_id: 'FeedBackForm' };
    // This event belongs to the existing GA4 stream and Metrika goal.
    // Address the destinations explicitly to avoid triggering the Ads tag.
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'generate_lead', { send_to: 'G-FTQR05GZVM', form_id: details.form_id });
    }
    var metrics = window.AvDataLayerRuntimeGuard;
    if (metrics && typeof metrics.pushYandexGoal === 'function') {
      metrics.pushYandexGoal('Send_Form', details);
      metrics.pushYandexGoal('lead_contact_submit_success', details);
    }
  }
  function validConfirmed(response, data) {
    return response.status === 200 && data && pending && data.request_key === pending.key &&
      data.state === 'confirmed' && Number.isSafeInteger(data.result) && data.result > 0;
  }
  function checkStatus() {
    if (!pending || busy) return;
    busy = true; controls();
    fetch(endpoint, { method: 'GET', credentials: 'same-origin', cache: 'no-store',
      headers: { 'Idempotency-Key': pending.key }, redirect: 'error' })
      .then(function (response) { return response.json().then(function (data) {
        if (validConfirmed(response, data)) confirm(); else unknown();
      }); }).catch(unknown).finally(function () { busy = false; controls(); });
  }
  try {
    var saved = sessionStorage.getItem(storageKey);
    if (saved) {
      var value = JSON.parse(saved);
      if (!value || !keyPattern.test(value.key) || !Number.isFinite(value.created)) throw new Error('pending_invalid');
      pending = { key: value.key, created: value.created };
    }
    // Store only public correlation ID/time, never name/phone/email/message.
    sessionStorage.setItem(storageKey + '.probe', '1'); sessionStorage.removeItem(storageKey + '.probe');
    if (!window.crypto || typeof window.crypto.randomUUID !== 'function' ||
        typeof fetch !== 'function' || typeof form.reportValidity !== 'function') throw new Error('submission_unavailable');
  } catch (e) {
    submit.disabled = true; reset.disabled = true;
    show('Не удалось подготовить отправку. Пожалуйста, свяжитесь с нами по телефону.', false); return;
  }
  function digits(value) { return String(value || '').replace(/\D/g, ''); }
  function mask(value) {
    var d = digits(value); if (d.indexOf('375') === 0) d = d.slice(3); d = d.slice(0, 9);
    var out = '+375'; if (d.length) out += ' (' + d.slice(0, 2); if (d.length >= 2) out += ')';
    if (d.length > 2) out += ' ' + d.slice(2, 5); if (d.length > 5) out += '-' + d.slice(5, 7);
    if (d.length > 7) out += '-' + d.slice(7, 9); return out;
  }
  phone.addEventListener('focus', function () { if (!this.value) this.value = '+375'; });
  phone.addEventListener('input', function () { if (this.value.trim()) this.value = mask(this.value); });
  phone.addEventListener('paste', function (event) {
    // Focusing an empty field inserts +375. A full-number paste must replace
    // that prefix rather than append a second country code.
    var text = event.clipboardData && event.clipboardData.getData('text');
    if (typeof text === 'string' && /^(?:375)?[0-9]{9}$/.test(digits(text))) {
      event.preventDefault(); this.value = mask(text);
    }
  });
  phone.addEventListener('blur', function () { if (this.value === '+375') this.value = ''; });
  reset.addEventListener('click', function () {
    if (pending || busy) return; form.reset(); resetOfferMode(); status.textContent = ''; notice.className = ''; notice.textContent = '';
  });
  check.addEventListener('click', checkStatus);
  form.addEventListener('submit', function (event) {
    event.preventDefault(); if (busy || pending) return;
    if (!form.reportValidity()) return;
    var fields = ['fbName', 'company', 'fbEMail', 'phone', 'val', 'fbText'];
    var body = new URLSearchParams();
    for (var i = 0; i < fields.length; i++) body.append(fields[i], form.elements.namedItem(fields[i]).value.trim());
    var p = digits(body.get('phone'));
    if ((!housingMode() && !body.get('fbName')) || !(/^(?:375)?[0-9]{9}$/.test(p))) { show(housingMode() ? 'Укажите телефон в формате +375 (XX) XXX-XX-XX.' : 'Укажите имя и телефон в формате +375 (XX) XXX-XX-XX.', false); return; }
    if (!consent.checked) { show('Подтвердите согласие на обработку персональных данных.', false); consent.focus(); return; }

    if (body.get('val') === offerTopic) {
      if (!offerAvailable) { show('Форма заявки на товар временно недоступна. Пожалуйста, позвоните нам.', false); return; }
      var context = offerControls[0].value, housing = housingMode(), urlValue = offerControls[1].value.trim(), productUrl = null,
          payment = offerControls[2].value.trim(), currency = offerControls[3].value;
      if (urlValue) {
        try { productUrl = new URL(urlValue); }
        catch (e) { show(housing ? 'Проверьте полную ссылку на объект.' : 'Укажите полную ссылку на товар.', false); offerControls[1].focus(); return; }
      }
      if (['general', '7745', 'housing'].indexOf(context) < 0 || (!housing && (!productUrl || !payment)) ||
          (productUrl && (['http:', 'https:'].indexOf(productUrl.protocol) < 0 || productUrl.username || productUrl.password ||
            productUrl.href.length > 2048 || /[<>"\\\x00-\x20\x7f]/.test(urlValue))) ||
          (payment && (!/^(?:0|[1-9][0-9]{0,8})(?:[.,][0-9]{1,2})?$/.test(payment) || !/[1-9]/.test(payment))) ||
          ['BYN', 'USD', 'EUR', 'RUB'].indexOf(currency) < 0) {
        show('Проверьте ссылку, положительный платёж и валюту. Необязательные поля можно оставить пустыми.', false); return;
      }
      body.append('lf_offer_context', context); body.append('lf_item_url', productUrl ? productUrl.href : '');
      body.append('lf_monthly_payment', payment); body.append('lf_payment_currency', currency);
    }
    body.append('lf_form_id', 'FeedBackForm'); body.append('lf_consent_given', '1');
    body.append('lf_consent_text_version', 'contacts-c1-20261014');
    body.append('contact_website', form.elements.namedItem('contact_website').value);
    try {
      pending = { key: crypto.randomUUID().toLowerCase(), created: Date.now() };
      if (!keyPattern.test(pending.key)) throw new Error('key_invalid');
      sessionStorage.setItem(storageKey, JSON.stringify(pending));
    } catch (e) { pending = null; show('Не удалось подготовить отправку. Пожалуйста, позвоните нам.', false); return; }
    busy = true; controls(); show('Отправляем заявку…', true);
    fetch(endpoint, { method: 'POST', credentials: 'same-origin', cache: 'no-store', redirect: 'error',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'Idempotency-Key': pending.key },
      body: body.toString() })
      .then(function (response) { return response.json().then(function (data) {
        if (validConfirmed(response, data)) {
          confirm();
          if (data.replayed === false) {
            try { trackConfirmedContact(); } catch (error) {
              // An analytics error cannot change the confirmed submission.
            }
          }
          return;
        }
        if (data && pending && data.request_key === pending.key && data.state === 'rejected' && data.accepted === false &&
            [400, 403, 405, 413, 415, 422, 429, 503].indexOf(response.status) >= 0) {
          clearPending();
          show(data.error === 'submission_admission_denied' ? 'Слишком много обращений. Пожалуйста, попробуйте позже.' :
            'Заявка не отправлена. Проверьте поля и согласие. Если ошибка сохраняется, позвоните нам.', false);
          return;
        }
        unknown();
      }); }).catch(unknown).finally(function () { busy = false; controls(); });
  });
  function prefillMiniDiscuss() {
    var prefix = '#mini-calc=', hash = String(window.location.hash || '');
    if (hash.indexOf(prefix) !== 0 || hash.length > 6000 || initialOffer) return;
    try {
      var value = JSON.parse(decodeURIComponent(hash.slice(prefix.length)));
      if (!value || typeof value !== 'object' || Array.isArray(value)) return;
      var keys = ['price', 'advancePercent', 'buyoutPercent', 'term', 'advanceAmount', 'buyoutAmount', 'monthlyPayment'];
      if (!keys.every(function (key) {
        return typeof value[key] === 'string' && /^(?:[0-9 ]{1,18})(?:[.,][0-9]{1,6})?$/.test(value[key]);
      })) return;
      if (['BYN', 'USD', 'EUR', 'RUB'].indexOf(value.currency) < 0 ||
          typeof value.pageUrl !== 'string' || !/^\/(?!\/)[a-zA-Z0-9_\/-]{0,1000}$/.test(value.pageUrl) ||
          typeof value.title !== 'string' || value.title.length > 180 || /[<>\x00-\x1f]/.test(value.title) ||
          typeof value.clientType !== 'string' || value.clientType.length > 100 || /[<>\x00-\x1f]/.test(value.clientType)) return;
      var message = field('fbText');
      if (!topic || !message || message.value.trim()) return;
      topic.value = 'Консультация'; syncOfferMode();
      message.value = [
        'Обсудить сделку — мини-калькулятор',
        'Страница: ' + window.location.origin + value.pageUrl,
        'Название: ' + value.title,
        'Тип клиента: ' + value.clientType,
        'Стоимость имущества: ' + value.price + ' ' + value.currency,
        'Срок лизинга: ' + value.term + ' мес.',
        'Аванс: ' + value.advancePercent + '% (' + value.advanceAmount + ' ' + value.currency + ')',
        'Выкуп: ' + value.buyoutPercent + '% (' + value.buyoutAmount + ' ' + value.currency + ')',
        'Платёж в месяц: ' + value.monthlyPayment + ' ' + value.currency,
        'Предварительный расчёт. Условия требуют согласования.'
      ].join('\n');
      form.scrollIntoView({ block: 'center' });
      var name = field('fbName'); if (name) name.focus({ preventScroll: true });
    } catch (e) { /* Malformed fragment does not disable the ordinary form. */ }
  }
  // Prefill once only. Success/reset clears the draft; no automatic send or consent.
  if (!pending) prefillMiniDiscuss();
  // The server renders a disabled submit until the handler is ready.
  notice.className = '';
  notice.textContent = '';
  controls(); if (pending) { unknown(); checkStatus(); }
})();
