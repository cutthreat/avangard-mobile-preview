
(function () {
  if (window.__LF_FIRST_DEAL_INIT__) return;
  window.__LF_FIRST_DEAL_INIT__ = true;

  var LEADS_PROXY_URL = window.LF_LEAD_ENDPOINT || '/assets/snippets/landing/leads_proxy.php';
  var SCENARIO_URL = window.LF_SCENARIO_ENDPOINT || '/assets/snippets/landing/calc_scenarios.php';
  var ASSIGNED_BY_ID = '16';
  var CONSENT_URL = 'https://avangard.by/home/company/personalnye-dannie/';
  var LF_SCENARIO_ANALYTICS_STATE = {
    timer: null,
    hash: '',
    ts: 0,
    cache: {},
    defaultHtml: '',
    requestToken: 0
  };

  var NAMES_RU = [
    'Александр', 'Алексей', 'Анатолий', 'Андрей', 'Антон', 'Аркадий', 'Артем', 'Артур', 'Богдан', 'Борис', 'Вадим', 'Валентин', 'Валерий', 'Василий', 'Виктор', 'Виталий', 'Владимир', 'Владислав', 'Всеволод', 'Вячеслав',
    'Геннадий', 'Георгий', 'Глеб', 'Григорий', 'Даниил', 'Денис', 'Дмитрий', 'Евгений', 'Егор', 'Захар', 'Иван', 'Игорь', 'Илья', 'Кирилл', 'Константин', 'Лев', 'Леонид', 'Максим', 'Марат', 'Матвей',
    'Михаил', 'Никита', 'Николай', 'Олег', 'Павел', 'Петр', 'Роман', 'Ростислав', 'Руслан', 'Савелий', 'Святослав', 'Семен', 'Сергей', 'Станислав', 'Степан', 'Тимофей', 'Федор', 'Эдуард', 'Юрий', 'Ярослав',
    'Агата', 'Аделина', 'Александра', 'Алена', 'Алина', 'Алла', 'Анастасия', 'Ангелина', 'Анжела', 'Анна', 'Валентина', 'Валерия', 'Варвара', 'Вера', 'Вероника', 'Виктория', 'Галина', 'Дарья', 'Диана', 'Ева',
    'Евгения', 'Екатерина', 'Елена', 'Елизавета', 'Инна', 'Ирина', 'Карина', 'Кира', 'Кристина', 'Ксения', 'Лариса', 'Лидия', 'Любовь', 'Людмила', 'Маргарита', 'Марина', 'Мария', 'Милана', 'Надежда', 'Наталья',
    'Ника', 'Оксана', 'Олеся', 'Ольга', 'Полина', 'Светлана', 'София', 'Таисия', 'Тамара', 'Татьяна', 'Ульяна', 'Юлия', 'Яна'
  ];
  var EMAIL_DOMAINS = ['gmail.com', 'mail.ru', 'yandex.ru', 'yandex.by', 'inbox.ru', 'list.ru', 'bk.ru', 'tut.by', 'avangard.by'];
  var CYR_TO_LAT = {
    'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'e', 'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y',
    'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f',
    'х': 'h', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sch', 'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya'
  };
  var LAT_OVERRIDES = {
    'Алексей': 'Alexey', 'Александр': 'Alexander', 'Анастасия': 'Anastasia', 'Андрей': 'Andrey',
    'Артем': 'Artem', 'Валерия': 'Valeria', 'Виктория': 'Viktoria', 'Владислав': 'Vladislav',
    'Георгий': 'Georgiy', 'Дарья': 'Daria', 'Дмитрий': 'Dmitry', 'Евгений': 'Evgeny',
    'Екатерина': 'Ekaterina', 'Елизавета': 'Elizaveta', 'Илья': 'Ilya', 'Ксения': 'Kseniya',
    'Мария': 'Maria', 'Матвей': 'Matvey', 'Наталья': 'Natalia', 'Николай': 'Nikolay',
    'Петр': 'Petr', 'Сергей': 'Sergey', 'София': 'Sofia', 'Татьяна': 'Tatiana',
    'Ульяна': 'Ulyana', 'Федор': 'Fedor', 'Юлия': 'Yulia', 'Юрий': 'Yuriy', 'Яна': 'Yana', 'Ярослав': 'Yaroslav'
  };
  var LF_ATTRIBUTION_STORAGE_KEY = 'lf_first_touch_v1';

  function readCookie(name) {
    var escaped = String(name || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var match = document.cookie.match(new RegExp('(?:^|; )' + escaped + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : '';
  }

  function safeStorageGet(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : '';
    } catch (e) {
      return '';
    }
  }

  function safeStorageSet(key, value) {
    try {
      if (window.localStorage) window.localStorage.setItem(key, value);
    } catch (e) {}
  }

  function parseStoredAttribution(raw) {
    if (!raw) return {};
    try {
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function buildCurrentAttribution() {
    var stored = parseStoredAttribution(safeStorageGet(LF_ATTRIBUTION_STORAGE_KEY));
    var currentUrl = window.location.href || '';
    var query = new URLSearchParams(window.location.search || '');
    var changed = false;

    if (!stored.landing_url) {
      stored.landing_url = currentUrl;
      stored.referrer = document.referrer || '';
      stored.utm_source = query.get('utm_source') || '';
      stored.utm_medium = query.get('utm_medium') || '';
      stored.utm_campaign = query.get('utm_campaign') || '';
      stored.utm_content = query.get('utm_content') || '';
      stored.utm_term = query.get('utm_term') || '';
      stored.gclid = query.get('gclid') || '';
      stored.gbraid = query.get('gbraid') || '';
      stored.wbraid = query.get('wbraid') || '';
      stored.yclid = query.get('yclid') || '';
      stored.first_touch_time = new Date().toISOString();
      changed = true;
    }

    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'gbraid', 'wbraid', 'yclid'].forEach(function (key) {
      if (stored[key]) return;
      var value = query.get(key) || '';
      if (!value) return;
      stored[key] = value;
      changed = true;
    });

    if (!stored.client_id) {
      stored.client_id = readCookie('_ym_uid') || '';
      if (stored.client_id) changed = true;
    }

    if (changed) safeStorageSet(LF_ATTRIBUTION_STORAGE_KEY, JSON.stringify(stored));
    return stored;
  }

  function appendAttributionParams(target) {
    if (!target || typeof target.append !== 'function') return target;
    var attr = buildCurrentAttribution();
    target.append('lf_tracking_page', window.location.href || '');
    target.append('lf_page_title', document.title || '');
    if (attr.client_id) target.append('lf_client_id', attr.client_id);
    if (attr.yclid) target.append('lf_yclid', attr.yclid);
    if (attr.landing_url) target.append('lf_landing_url', attr.landing_url);
    if (attr.referrer) target.append('lf_referrer', attr.referrer);
    if (attr.first_touch_time) target.append('lf_first_touch_time', attr.first_touch_time);
    if (attr.utm_source) target.append('lf_utm_source', attr.utm_source);
    if (attr.utm_medium) target.append('lf_utm_medium', attr.utm_medium);
    if (attr.utm_campaign) target.append('lf_utm_campaign', attr.utm_campaign);
    if (attr.utm_content) target.append('lf_utm_content', attr.utm_content);
    if (attr.utm_term) target.append('lf_utm_term', attr.utm_term);
    if (attr.gclid) target.append('lf_gclid', attr.gclid);
    if (attr.gbraid) target.append('lf_gbraid', attr.gbraid);
    if (attr.wbraid) target.append('lf_wbraid', attr.wbraid);
    return target;
  }

  function ensureDataLayer() {
    window.dataLayer = window.dataLayer || [];
    return window.dataLayer;
  }

  function createEventId(prefix) {
    var bytes;
    var token = '';
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      bytes = new Uint32Array(2);
      window.crypto.getRandomValues(bytes);
      token = bytes[0].toString(36) + bytes[1].toString(36);
    }
    if (!token) token = Math.random().toString(36).slice(2, 12);
    return (prefix || 'evt') + '_' + Date.now() + '_' + token.slice(0, 12);
  }

  function collectTrafficPayload() {
    var attr = buildCurrentAttribution();
    return {
      utm_source: attr.utm_source || '',
      utm_medium: attr.utm_medium || '',
      utm_campaign: attr.utm_campaign || '',
      utm_content: attr.utm_content || '',
      utm_term: attr.utm_term || '',
      gclid: attr.gclid || '',
      gbraid: attr.gbraid || '',
      wbraid: attr.wbraid || ''
    };
  }

  function pushCanonicalDataLayerEvent(eventName, payload) {
    var dataLayer = ensureDataLayer();
    var eventData = { event: eventName };
    for (var key in payload) {
      if (!Object.prototype.hasOwnProperty.call(payload, key)) continue;
      if (payload[key] == null) continue;
      eventData[key] = payload[key];
    }
    dataLayer.push(eventData);
  }

  function canUseDirectGtag() {
    return window.LF_USE_DIRECT_GTAG === true && typeof window.gtag === 'function';
  }

  function getLeadEventMetaByForm(formId) {
    var map = {
      calcLeadForm: { success_event: 'lead_calc_submit_success', form_name: 'Калькулятор', lead_type: 'calc' },
      contactLeadForm: { success_event: 'lead_contact_submit_success', form_name: 'Контактная форма', lead_type: 'contact' },
      lfFaqForm: { success_event: 'lead_faq_submit_success', form_name: 'FAQ форма', lead_type: 'faq' },
      lfScheduleShareForm: { success_event: 'lead_schedule_submit_success', form_name: 'Форма отправки графика', lead_type: 'schedule' }
    };
    return map[formId] || { success_event: 'generate_lead', form_name: 'Форма сайта', lead_type: 'lead' };
  }

  function collectFirstDealUserData(formId) {
    var payload = {};
    if (formId === 'calcLeadForm') {
      if (((byId('calcLeadConsent') || {}).checked)) {
        var calcName = ((byId('calcLeadName') || {}).value || '').trim();
        var calcPhone = ((byId('calcLeadPhone') || {}).value || '').trim();
        var calcEmail = ((byId('calcLeadEmail') || {}).value || '').trim();
        if (calcName) payload.name = calcName;
        if (calcPhone) payload.phone_number = calcPhone;
        if (calcEmail) payload.email = calcEmail;
      }
    } else if (formId === 'contactLeadForm') {
      if (((byId('contactLeadConsent') || {}).checked)) {
        var contactName = ((byId('contactLeadName') || {}).value || '').trim();
        var contactPhone = ((byId('contactLeadPhone') || {}).value || '').trim();
        var contactEmail = ((byId('contactLeadEmail') || {}).value || '').trim();
        if (contactName) payload.name = contactName;
        if (contactPhone) payload.phone_number = contactPhone;
        if (contactEmail) payload.email = contactEmail;
      }
    } else if (formId === 'lfScheduleShareForm' && ((byId('lfScheduleConsent') || {}).checked)) {
      var scheduleName = ((byId('lfScheduleName') || {}).value || '').trim();
      var scheduleContact = ((byId('lfScheduleContact') || {}).value || '').trim();
      var scheduleChannel = (((byId('lfScheduleChannel') || {}).value) || 'telegram').trim().toLowerCase();
      if (scheduleName) payload.name = scheduleName;
      if (scheduleChannel === 'email') payload.email = scheduleContact;
      else if (scheduleChannel === 'telegram' && /^@?[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(scheduleContact)) payload.telegram = scheduleContact.charAt(0) === '@' ? scheduleContact : ('@' + scheduleContact);
      else if (scheduleContact) payload.phone_number = scheduleContact;
    }
    return Object.keys(payload).length ? payload : null;
  }

  function buildFirstDealLeadEventPayload(formId) {
    var meta = getLeadEventMetaByForm(formId);
    var snapshot = calcSnapshot();
    var scenario = getActiveScenarioData();
    var payload = {
      form_name: meta.form_name,
      form_id: formId,
      lead_type: meta.lead_type,
      product: 'first_deal',
      lead_source: 'website',
      event_id: createEventId('generate_lead'),
      timestamp: Date.now(),
      traffic: collectTrafficPayload(),
      value: Math.round(snapshot.price || 0),
      currency: 'BYN'
    };
    if (scenario && scenario.key) payload.scenario_key = scenario.key;
    if (scenario && scenario.label) payload.scenario_label = scenario.label;
    var userData = collectFirstDealUserData(formId);
    if (userData) payload.user_data = userData;
    return payload;
  }

  function pushFirstDealLeadSuccess(formId, payload) {
    pushCanonicalDataLayerEvent('generate_lead', payload);
    if (canUseDirectGtag()) {
      window.gtag('event', 'generate_lead', {
        form_name: payload.form_name,
        form_id: payload.form_id,
        lead_type: payload.lead_type,
        product: payload.product,
        lead_source: payload.lead_source,
        value: payload.value,
        currency: payload.currency
      });
    }
  }

  function byId(id) { return document.getElementById(id); }
  function exists(id) { return !!byId(id); }
  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function formatNumber(num, digits) {
    var d = typeof digits === 'number' ? digits : 0;
    return Number(num || 0).toLocaleString('ru-RU', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function normalize(str) {
    return String(str || '').toLowerCase().replace(/[ё]/g, 'е').trim();
  }

  function toLatin(str) {
    var src = normalize(str);
    var out = '';
    for (var i = 0; i < src.length; i++) {
      var ch = src.charAt(i);
      out += Object.prototype.hasOwnProperty.call(CYR_TO_LAT, ch) ? CYR_TO_LAT[ch] : ch;
    }
    return out;
  }

  function titleCaseLatin(str) {
    if (!str) return '';
    return String(str).charAt(0).toUpperCase() + String(str).slice(1);
  }

  function hasCyrillic(str) {
    return /[а-яё]/i.test(String(str || ''));
  }

  function hasLatin(str) {
    return /[a-z]/i.test(String(str || ''));
  }

  var NAME_ENTRIES = (function () {
    var out = [];
    for (var i = 0; i < NAMES_RU.length; i++) {
      var ru = NAMES_RU[i];
      var lat = LAT_OVERRIDES[ru] || titleCaseLatin(toLatin(ru));
      out.push({
        ru: ru,
        lat: lat,
        ruNorm: normalize(ru),
        latNorm: normalize(lat)
      });
    }
    return out;
  })();

  function getSuggestedNames(query, limit) {
    var qRaw = String(query || '');
    var q = normalize(qRaw);
    var qLat = toLatin(query);
    var max = typeof limit === 'number' ? limit : 12;
    var scored = [];
    var prefersLatin = hasLatin(qRaw) && !hasCyrillic(qRaw);

    for (var i = 0; i < NAME_ENTRIES.length; i++) {
      var item = NAME_ENTRIES[i];
      var ru = item.ruNorm;
      var lat = item.latNorm;
      var score = -1;

      if (!q) score = 1;
      else if (ru.indexOf(q) === 0 || lat.indexOf(qLat) === 0) score = 3;
      else if (ru.indexOf(q) > -1 || lat.indexOf(qLat) > -1) score = 2;

      if (score > -1) scored.push({ item: item, score: score, pos: i });
    }

    scored.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.pos - b.pos;
    });

    var out = [];
    for (var j = 0; j < scored.length && out.length < max; j++) {
      out.push(prefersLatin ? scored[j].item.lat : scored[j].item.ru);
    }
    return out;
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim());
  }

  function isValidPhone(value) {
    return String(value || '').replace(/\D/g, '').length >= 11;
  }

  function maskPhone(value) {
    var digits = String(value || '').replace(/\D/g, '');
    if (digits.indexOf('375') === 0) digits = digits.slice(3);
    digits = digits.slice(0, 9);

    var out = '+375';
    if (digits.length > 0) out += ' (' + digits.slice(0, 2);
    if (digits.length >= 2) out += ')';
    if (digits.length > 2) out += ' ' + digits.slice(2, 5);
    if (digits.length > 5) out += '-' + digits.slice(5, 7);
    if (digits.length > 7) out += '-' + digits.slice(7, 9);
    return out;
  }

  function setStatus(id, text, ok) {
    var node = byId(id);
    if (!node) return;
    node.className = 'lf-calc-status ' + (ok ? 'ok' : 'err');
    node.textContent = text || '';
  }

  function setLeadStatus(text, ok) { setStatus('calcLeadStatus', text, ok); }
  function setContactLeadStatus(text, ok) { setStatus('contactLeadStatus', text, ok); }
  function setFaqStatus(text, ok) { setStatus('lfFaqStatus', text, ok); }
  function setScheduleShareStatus(text, ok) { setStatus('lfScheduleShareStatus', text, ok); }

  function toFormData(payload) {
    if (payload instanceof FormData) return payload;
    var fd = new FormData();
    if (payload instanceof URLSearchParams) {
      payload.forEach(function (value, key) { fd.append(key, value); });
    }
    return fd;
  }

  function withOptionalFile(payload, fileInputId) {
    var fd = toFormData(payload);
    if (!fileInputId) return fd;
    var fileInput = byId(fileInputId);
    var file = fileInput && fileInput.files && fileInput.files[0];
    if (file) fd.append('competitor_offer_file', file, file.name);
    return fd;
  }

  function sendLead(payload) {
    appendAttributionParams(payload);
    var isFormData = typeof FormData !== 'undefined' && payload instanceof FormData;
    var fetchOptions = {
      method: 'POST',
      body: isFormData ? payload : payload.toString()
    };
    if (!isFormData) {
      fetchOptions.headers = { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' };
    }

    return fetch(LEADS_PROXY_URL, fetchOptions).then(function (resp) {
      return resp.text().then(function (txt) {
        var data = null;
        try { data = JSON.parse(txt); } catch (e) {}
        if (data && (data.ok || data.result)) return { ok: true };
        if (data && data.error) return { ok: false, error: data.error_description || data.error };
        if (resp.ok) return { ok: true };
        return { ok: false, error: 'HTTP ' + resp.status };
      });
    }).catch(function (e) {
      return { ok: false, error: (e && e.message) ? e.message : 'request_failed' };
    });
  }

  function getPageKey() {
    return 'first_deal';
  }

  function buildScenarioContext() {
    return {
      page_key: getPageKey(),
      client_type: 'legal',
      currency: 'BYN',
      category_key: 'first_deal'
    };
  }

  function buildScenarioMetricButton(item) {
    return '' +
      '<button class="lf-calc-scenario" type="button"' +
        ' data-scenario="' + escapeAttr(item.key || '') + '"' +
        ' data-label="' + escapeAttr(item.label || '') + '"' +
        ' data-price="' + escapeAttr(item.price || 0) + '"' +
        ' data-advance="' + escapeAttr(item.advance || 0) + '"' +
        ' aria-pressed="false">' +
          '<span class="lf-calc-scenario-name">' + escapeAttr(item.label || 'Популярный сценарий') + '</span>' +
          '<span class="lf-calc-scenario-meta">' + escapeAttr(item.meta || '') + '</span>' +
      '</button>';
  }

  function escapeAttr(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function captureDefaultScenarioHtml(wrap) {
    if (!wrap || LF_SCENARIO_ANALYTICS_STATE.defaultHtml) return;
    LF_SCENARIO_ANALYTICS_STATE.defaultHtml = wrap.innerHTML || '';
  }

  function getDefaultScenarioItems() {
    var html = LF_SCENARIO_ANALYTICS_STATE.defaultHtml || '';
    if (!html) return [];
    var holder = document.createElement('div');
    holder.innerHTML = html;
    var buttons = holder.querySelectorAll('.lf-calc-scenario[data-scenario]');
    var items = [];
    for (var i = 0; i < buttons.length; i++) {
      items.push({
        key: buttons[i].getAttribute('data-scenario') || '',
        label: buttons[i].getAttribute('data-label') || '',
        price: parseInt(buttons[i].getAttribute('data-price') || '0', 10) || 0,
        advance: parseInt(buttons[i].getAttribute('data-advance') || '0', 10) || 0,
        meta: (buttons[i].querySelector('.lf-calc-scenario-meta') || {}).textContent || ''
      });
    }
    return items;
  }

  function buildMergedScenarioHtml(adaptiveItems) {
    var merged = [];
    var seen = {};
    var defaults = getDefaultScenarioItems();
    var normalizedAdaptive = Array.isArray(adaptiveItems) ? adaptiveItems : [];

    function pushItem(item, isAdaptive) {
      if (!item) return;
      var key = String(item.key || '').trim();
      var price = parseInt(item.price || '0', 10) || 0;
      var advance = parseInt(item.advance || '0', 10) || 0;
      var dedupeKey = key || [price, advance].join('|');
      if (!dedupeKey || seen[dedupeKey]) return;
      seen[dedupeKey] = true;
      merged.push({
        key: key,
        label: item.label || 'Популярный сценарий',
        price: price,
        advance: advance,
        meta: item.meta || '',
        isAdaptive: !!isAdaptive
      });
    }

    for (var i = 0; i < normalizedAdaptive.length; i++) pushItem(normalizedAdaptive[i], true);
    for (var j = 0; j < defaults.length; j++) pushItem(defaults[j], false);

    if (!merged.length) return LF_SCENARIO_ANALYTICS_STATE.defaultHtml || '';

    var html = '';
    for (var k = 0; k < merged.length && k < 4; k++) {
      var item = merged[k];
      html += '' +
        '<button class="lf-calc-scenario" type="button"' +
          ' data-scenario="' + escapeAttr(item.key) + '"' +
          ' data-label="' + escapeAttr(item.label) + '"' +
          ' data-price="' + escapeAttr(item.price) + '"' +
          ' data-advance="' + escapeAttr(item.advance) + '"' +
          ' aria-pressed="false">' +
            '<span class="lf-calc-scenario-name">' + escapeAttr(item.label) + '</span>' +
            '<span class="lf-calc-scenario-meta">' + escapeAttr(item.meta) + '</span>' +
        '</button>';
    }
    return html;
  }

  function postScenarioMetric(eventName, payload) {
    if (!SCENARIO_URL) return;
    var form = new URLSearchParams();
    form.append('action', 'track');
    form.append('event_name', eventName);
    for (var key in payload) {
      if (!Object.prototype.hasOwnProperty.call(payload, key)) continue;
      if (payload[key] == null || payload[key] === '') continue;
      form.append(key, String(payload[key]));
    }
    if (navigator && typeof navigator.sendBeacon === 'function') {
      try {
        var blob = new Blob([form.toString()], { type: 'application/x-www-form-urlencoded; charset=UTF-8' });
        navigator.sendBeacon(SCENARIO_URL, blob);
        return;
      } catch (e) {}
    }
    fetch(SCENARIO_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      body: form.toString(),
      keepalive: true
    }).catch(function () {});
  }

  function calcSnapshot() {
    var price = parseInt((byId('priceSlider') || {}).value || '10000', 10);
    var advancePercent = parseInt((byId('advanceSlider') || {}).value || '0', 10);
    var advanceAmount = price * (advancePercent / 100);
    var buyoutCost = 1.2;
    var financedAmount = price - advanceAmount - buyoutCost;
    var monthly = financedAmount / 12 + 1.2;
    var total = advanceAmount + monthly * 12 + buyoutCost;
    var fixedOverpaymentYear = 14.4;
    var overpaymentRateYear = financedAmount > 0 ? (fixedOverpaymentYear / financedAmount) * 100 : 0;
    var vatCredit = financedAmount > 0 ? financedAmount * (20 / 120) : 0;

    return {
      price: price,
      advancePercent: advancePercent,
      advanceAmount: advanceAmount,
      buyoutCost: buyoutCost,
      financedAmount: financedAmount,
      monthly: monthly,
      total: total,
      fixedOverpaymentYear: fixedOverpaymentYear,
      overpaymentRateYear: overpaymentRateYear,
      vatCredit: vatCredit
    };
  }

  function getActiveScenarioData() {
    var active = byId('lfCalcScenarios') ? byId('lfCalcScenarios').querySelector('.lf-calc-scenario.active[data-scenario]') : null;
    return {
      key: active ? ((active.getAttribute('data-scenario') || '').trim()) : '',
      label: active ? ((active.getAttribute('data-label') || active.textContent || '').replace(/\s+/g, ' ').trim()) : ''
    };
  }

  function queueScenarioMetric(source, force) {
    var snapshot = calcSnapshot();
    var scenario = getActiveScenarioData();
    var hash = [snapshot.price, snapshot.advancePercent, scenario.key || '-', source || '-'].join('|');
    var nowTs = Date.now();
    if (!force && hash === LF_SCENARIO_ANALYTICS_STATE.hash && (nowTs - LF_SCENARIO_ANALYTICS_STATE.ts) < 1200) return;

    LF_SCENARIO_ANALYTICS_STATE.hash = hash;
    LF_SCENARIO_ANALYTICS_STATE.ts = nowTs;

    var send = function () {
      postScenarioMetric('calc_change', {
        page_key: getPageKey(),
        client_type: 'legal',
        currency: 'BYN',
        category_key: 'first_deal',
        scenario_key: scenario.key || '',
        scenario_label: scenario.label || '',
        price: Math.round(snapshot.price),
        advance_percent: Math.round(snapshot.advancePercent),
        term: 12,
        payment_mode: 'annuity'
      });
    };

    if (force) {
      if (LF_SCENARIO_ANALYTICS_STATE.timer) {
        clearTimeout(LF_SCENARIO_ANALYTICS_STATE.timer);
        LF_SCENARIO_ANALYTICS_STATE.timer = null;
      }
      send();
      return;
    }

    if (LF_SCENARIO_ANALYTICS_STATE.timer) clearTimeout(LF_SCENARIO_ANALYTICS_STATE.timer);
    LF_SCENARIO_ANALYTICS_STATE.timer = setTimeout(function () {
      LF_SCENARIO_ANALYTICS_STATE.timer = null;
      send();
    }, 450);
  }

  function fetchAdaptiveScenarios(force) {
    var wrap = byId('lfCalcScenarios');
    if (!wrap || !SCENARIO_URL) return Promise.resolve(false);
    captureDefaultScenarioHtml(wrap);

    var ctx = buildScenarioContext();
    var cacheKey = [ctx.page_key, ctx.client_type, ctx.currency, ctx.category_key].join('|');
    if (!force && LF_SCENARIO_ANALYTICS_STATE.cache[cacheKey]) {
      wrap.innerHTML = LF_SCENARIO_ANALYTICS_STATE.cache[cacheKey];
      initCalcScenarios(true);
      return Promise.resolve(true);
    }

    var params = new URLSearchParams();
    params.append('action', 'top');
    params.append('page_key', ctx.page_key);
    params.append('client_type', ctx.client_type);
    params.append('currency', ctx.currency);
    params.append('category_key', ctx.category_key);
    params.append('limit', '4');

    var requestToken = ++LF_SCENARIO_ANALYTICS_STATE.requestToken;
    return fetch(SCENARIO_URL + '?' + params.toString(), { credentials: 'same-origin' })
      .then(function (resp) { return resp.json(); })
      .then(function (data) {
        if (requestToken !== LF_SCENARIO_ANALYTICS_STATE.requestToken) return false;
        if (!data || !data.ok || !data.items || !data.items.length) return false;
        var html = buildMergedScenarioHtml(data.items);
        LF_SCENARIO_ANALYTICS_STATE.cache[cacheKey] = html;
        wrap.innerHTML = html;
        initCalcScenarios(true);
        return true;
      })
      .catch(function () {
        return false;
      });
  }

  function buildScheduleTableHtml(s) {
    var financedCents = Math.round(s.financedAmount * 100);
    var regularPrincipalCents = Math.round(financedCents / 12);
    var feeCents = 120;
    var rows = '';
    for (var month = 1; month <= 12; month++) {
      var principalCents = month === 12 ? financedCents - 11 * regularPrincipalCents : regularPrincipalCents;
      rows += '<tr>' +
        '<td data-label="Месяц">' + month + '</td>' +
        '<td data-label="Возмещение">' + formatNumber(principalCents / 100, 2) + ' BYN</td>' +
        '<td data-label="Вознаграждение">' + formatNumber(feeCents / 100, 2) + ' BYN</td>' +
        '<td data-label="Платеж">' + formatNumber((principalCents + feeCents) / 100, 2) + ' BYN</td>' +
      '</tr>';
    }
    rows += '<tr class="lf-schedule-buyout"><td data-label="Месяц">Выкуп</td><td data-label="Описание" colspan="2">Выкупная стоимость</td><td data-label="Платеж">' + formatNumber(s.buyoutCost, 2) + ' BYN</td></tr>';

    var summary = [
      '<span class="lf-schedule-summary-part"><strong>Сумма финансирования:</strong> ' + formatNumber(s.financedAmount, 2) + ' BYN</span>',
      '<span class="lf-schedule-summary-part"><strong>Аванс:</strong> ' + formatNumber(s.advanceAmount, 2) + ' BYN</span>',
      '<span class="lf-schedule-summary-part"><strong>Платеж/мес:</strong> ' + formatNumber(s.monthly, 2) + ' BYN</span>',
      '<span class="lf-schedule-summary-part"><strong>Итого выплат:</strong> ' + formatNumber(s.total, 2) + ' BYN</span>'
    ].join('<span class="lf-schedule-summary-sep"> • </span>');

    return '<div class="lf-schedule-title">Примерный график платежей (12 месяцев, BYN)</div>' +
      '<div class="lf-schedule-scroll"><table class="lf-schedule-table"><thead><tr><th>Месяц</th><th>Возмещение</th><th>Вознаграждение</th><th>Платеж</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="lf-schedule-summary"><span class="lf-schedule-summary-inline">' + summary + '</span></div>';
  }

  function updateCalculator(editingInput) {
    if (!exists('priceSlider') || !exists('advanceSlider')) return;
    var price = parseInt(byId('priceSlider').value, 10) || 10000;
    var advancePercent = parseInt(byId('advanceSlider').value, 10) || 0;

    var priceInput = byId('priceInputCalc');
    var advanceInput = byId('advanceInputCalc');
    if (priceInput && priceInput !== editingInput) priceInput.value = price;
    if (advanceInput && advanceInput !== editingInput) advanceInput.value = advancePercent;

    var s = calcSnapshot();
    if (exists('priceValueCalc')) byId('priceValueCalc').textContent = formatNumber(s.price, 0) + ' BYN';
    if (exists('advanceValueCalc')) byId('advanceValueCalc').textContent = s.advancePercent + '%';
    if (exists('monthlyPaymentCalc')) byId('monthlyPaymentCalc').textContent = formatNumber(s.monthly, 2) + ' BYN';
    if (exists('advanceAmountCalc')) byId('advanceAmountCalc').textContent = formatNumber(s.advanceAmount, 2) + ' BYN';
    if (exists('buyoutValueCalc')) byId('buyoutValueCalc').textContent = formatNumber(s.buyoutCost, 2) + ' BYN';
    if (exists('financedAmountCalc')) byId('financedAmountCalc').textContent = formatNumber(s.financedAmount, 2) + ' BYN';
    if (exists('totalPaymentCalc')) byId('totalPaymentCalc').textContent = formatNumber(s.overpaymentRateYear, 2) + '% за год';
    if (exists('overpaymentCalc')) byId('overpaymentCalc').textContent = formatNumber(s.fixedOverpaymentYear, 2) + ' BYN';
    if (exists('vatCreditCalc')) byId('vatCreditCalc').textContent = 'НДС к зачету: ' + formatNumber(s.vatCredit, 2) + ' BYN';

    if (exists('priceFill')) byId('priceFill').style.width = clamp(((s.price - 500) / (35000 - 500)) * 100, 0, 100) + '%';
    if (exists('advanceFill')) byId('advanceFill').style.width = clamp((s.advancePercent / 40) * 100, 0, 100) + '%';
  }

  function activateScenario(button, source) {
    if (!button) return;
    var wrap = button.closest('#lfCalcScenarios');
    if (!wrap) return;
    var buttons = wrap.querySelectorAll('.lf-calc-scenario[data-scenario]');
    for (var i = 0; i < buttons.length; i++) {
      var isActive = buttons[i] === button;
      buttons[i].classList.toggle('active', isActive);
      buttons[i].setAttribute('aria-pressed', isActive ? 'true' : 'false');
    }

    var price = parseInt(button.getAttribute('data-price') || '', 10);
    var advance = parseInt(button.getAttribute('data-advance') || '', 10);

    if (!isNaN(price) && exists('priceSlider')) byId('priceSlider').value = String(price);
    if (!isNaN(price) && exists('priceInputCalc')) byId('priceInputCalc').value = String(price);
    if (!isNaN(advance) && exists('advanceSlider')) byId('advanceSlider').value = String(advance);
    if (!isNaN(advance) && exists('advanceInputCalc')) byId('advanceInputCalc').value = String(advance);

    if (wrap) wrap.setAttribute('data-selected', button.getAttribute('data-scenario') || '');
    updateCalculator();
    if (source !== 'scenario_init') {
      postScenarioMetric('calc_scenario_select', {
        page_key: getPageKey(),
        client_type: 'legal',
        currency: 'BYN',
        category_key: 'first_deal',
        scenario_key: button.getAttribute('data-scenario') || '',
        scenario_label: button.getAttribute('data-label') || '',
        price: parseInt(button.getAttribute('data-price') || '0', 10),
        advance_percent: parseInt(button.getAttribute('data-advance') || '0', 10),
        term: 12,
        payment_mode: 'annuity'
      });
    }
  }

  function syncScenarioState() {
    var wrap = byId('lfCalcScenarios');
    if (!wrap) return;
    var buttons = wrap.querySelectorAll('.lf-calc-scenario[data-scenario]');
    if (!buttons.length) return;

    var price = parseInt((byId('priceSlider') || {}).value || '', 10);
    var advance = parseInt((byId('advanceSlider') || {}).value || '', 10);
    var matched = null;

    for (var i = 0; i < buttons.length; i++) {
      var samePrice = parseInt(buttons[i].getAttribute('data-price') || '', 10) === price;
      var sameAdvance = parseInt(buttons[i].getAttribute('data-advance') || '', 10) === advance;
      if (samePrice && sameAdvance) {
        matched = buttons[i];
        break;
      }
    }

    for (var j = 0; j < buttons.length; j++) {
      var isActive = matched ? buttons[j] === matched : false;
      buttons[j].classList.toggle('active', isActive);
      buttons[j].setAttribute('aria-pressed', isActive ? 'true' : 'false');
    }
  }

  function initCalcScenarios(skipAdaptiveFetch) {
    var wrap = byId('lfCalcScenarios');
    if (!wrap) return;
    captureDefaultScenarioHtml(wrap);
    if (!wrap.__lfBound) {
      wrap.__lfBound = true;
      wrap.addEventListener('click', function (e) {
        var button = e.target && e.target.closest ? e.target.closest('.lf-calc-scenario[data-scenario]') : null;
        if (!button) return;
        activateScenario(button, 'scenario_click');
      });
    }
    var active = wrap.querySelector('.lf-calc-scenario.active[data-scenario]') || wrap.querySelector('.lf-calc-scenario[data-scenario]');
    if (skipAdaptiveFetch) {
      // A delayed list response must not replace a manual calculation.
      syncScenarioState();
    } else {
      if (active) activateScenario(active, 'scenario_init');
      fetchAdaptiveScenarios(false);
    }
  }
  function bindCalculatorInput(inputId, sliderId, metric) {
    var input = byId(inputId);
    var slider = byId(sliderId);
    if (!input || !slider) return;

    var min = Number(input.min);
    var max = Number(input.max);
    input.inputMode = 'numeric';
    input.step = slider.step = '1';

    function syncInput(commit) {
      var value = input.valueAsNumber;
      if (!commit && (!Number.isInteger(value) || value < min || value > max)) return;
      if (!Number.isFinite(value)) value = Number(slider.value);
      var previous = slider.value;
      slider.value = String(clamp(Math.trunc(value), min, max));
      updateCalculator(commit ? null : input);
      syncScenarioState();
      if (slider.value !== previous) queueScenarioMetric(metric, false);
    }

    input.addEventListener('input', function () { syncInput(false); });
    input.addEventListener('blur', function () { syncInput(true); });
    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' && !event.isComposing) {
        event.preventDefault();
        input.blur();
      }
    });
  }

  function buildBaseParams(title, name, phone, email, comments) {
    var params = new URLSearchParams();
    params.append('fields[TITLE]', title);
    params.append('fields[NAME]', name || '');
    if (phone) {
      params.append('fields[PHONE][0][VALUE]', phone);
      params.append('fields[PHONE][0][VALUE_TYPE]', 'WORK');
    }
    if (email) {
      params.append('fields[EMAIL][0][VALUE]', email);
      params.append('fields[EMAIL][0][VALUE_TYPE]', 'WORK');
    }
    params.append('fields[SOURCE_ID]', 'WEB');
    params.append('fields[ASSIGNED_BY_ID]', ASSIGNED_BY_ID);
    params.append('fields[COMMENTS]', comments || '');
    return params;
  }

  function buildRequestPayload(params, file, fileFieldName) {
    if (!file || typeof FormData === 'undefined') return params;
    var fd = new FormData();
    params.forEach(function (v, k) { fd.append(k, v); });
    fd.append(fileFieldName || 'competitor_offer_file', file);
    return fd;
  }

  function leadCommentsFromCalc() {
    var s = calcSnapshot();
    var category = byId('tab21vek') && byId('tab21vek').classList.contains('active') ? '21vek.by' : 'rulez.by';
    var comment = ((byId('calcLeadComment') || {}).value || '').trim();
    var better = !!((byId('calcLeadBetterOffer') || {}).checked);
    var file = (getOfferFile('calcLeadCompetitorFile') || {}).name || '';
    var activeScenario = byId('lfCalcScenarios') ? byId('lfCalcScenarios').querySelector('.lf-calc-scenario.active[data-scenario]') : null;
    return [
      'Заявка с калькулятора "ДАВАЙТЕ ПОЗНАКОМИМСЯ"',
      'Страница: ' + (window.location.href || ''),
      'Категория: ' + category,
      'Сценарий: ' + ((activeScenario && activeScenario.getAttribute('data-label')) || 'Индивидуальный'),
      'Стоимость: ' + formatNumber(s.price, 0) + ' BYN',
      'Аванс: ' + s.advancePercent + '% (' + formatNumber(s.advanceAmount, 2) + ' BYN)',
      'Сумма финансирования: ' + formatNumber(s.financedAmount, 2) + ' BYN',
      'Платеж/мес: ' + formatNumber(s.monthly, 2) + ' BYN',
      'Общая сумма: ' + formatNumber(s.total, 2) + ' BYN',
      'Комментарий: ' + (comment || '-'),
      'Есть расчет или коммерческое предложение от другой лизинговой компании: ' + (better ? 'Да' : 'Нет'),
      'Файл конкурента: ' + (file || '-'),
      'Согласие ПД: ' + (((byId('lf-consent-link') || {}).href) || CONSENT_URL)
    ].join('\n');
  }

  function buildCalcLeadPayload() {
    var params = buildBaseParams(
      'Лид с калькулятора: ДАВАЙТЕ ПОЗНАКОМИМСЯ',
      ((byId('calcLeadName') || {}).value || '').trim(),
      ((byId('calcLeadPhone') || {}).value || '').trim(),
      ((byId('calcLeadEmail') || {}).value || '').trim(),
      leadCommentsFromCalc()
    );
    var better = !!((byId('calcLeadBetterOffer') || {}).checked);
    var file = getOfferFile('calcLeadCompetitorFile');
    if (better) params.append('lf_better_offer', 'Y');
    if (file && file.name) params.append('lf_competitor_file_name', file.name);
    return buildRequestPayload(params, file, 'competitor_offer_file');
  }

  function contactComments() {
    var comment = ((byId('contactLeadComment') || {}).value || '').trim();
    var better = !!((byId('contactLeadBetterOffer') || {}).checked);
    var file = (getOfferFile('contactLeadCompetitorFile') || {}).name || '';
    return [
      'Заявка с формы "ОФОРМИТЬ ЛИЗИНГ"',
      'Страница: ' + (window.location.href || ''),
      'Комментарий: ' + (comment || '-'),
      'Есть расчет или коммерческое предложение от другой лизинговой компании: ' + (better ? 'Да' : 'Нет'),
      'Файл конкурента: ' + (file || '-'),
      'Согласие ПД: ' + (((byId('lf-contact-consent-link') || {}).href) || CONSENT_URL)
    ].join('\n');
  }

  function scheduleComments() {
    var s = calcSnapshot();
    var ch = ((byId('lfScheduleChannel') || {}).value || '').trim();
    var contact = ((byId('lfScheduleContact') || {}).value || '').trim();
    var name = ((byId('lfScheduleName') || {}).value || '').trim();
    var comment = ((byId('lfScheduleComment') || {}).value || '').trim();
    var better = !!((byId('lfScheduleBetterOffer') || {}).checked);
    var file = (getOfferFile('lfScheduleCompetitorFile') || {}).name || '';
    var activeScenario = byId('lfCalcScenarios') ? byId('lfCalcScenarios').querySelector('.lf-calc-scenario.active[data-scenario]') : null;

    return [
      'Запрос на отправку графика',
      'Канал: ' + ch,
      'Контакт: ' + contact,
      'Имя: ' + (name || '-'),
      'Сценарий: ' + ((activeScenario && activeScenario.getAttribute('data-label')) || 'Индивидуальный'),
      'Стоимость: ' + formatNumber(s.price, 0) + ' BYN',
      'Аванс: ' + s.advancePercent + '%',
      'Платеж/мес: ' + formatNumber(s.monthly, 2) + ' BYN',
      'Комментарий: ' + (comment || '-'),
      'Есть расчет или коммерческое предложение от другой лизинговой компании: ' + (better ? 'Да' : 'Нет'),
      'Файл конкурента: ' + (file || '-'),
      'Согласие ПД: ' + (((byId('lf-schedule-consent-link') || {}).href) || CONSENT_URL)
    ].join('\n');
  }

  function buildScheduleShareParams() {
    var channel = ((byId('lfScheduleChannel') || {}).value || 'telegram').trim().toLowerCase();
    var contact = ((byId('lfScheduleContact') || {}).value || '').trim();
    var name = ((byId('lfScheduleName') || {}).value || '').trim();
    var params = buildBaseParams(
      'Лид: отправка графика платежей',
      name || 'Клиент графика',
      '',
      '',
      scheduleComments()
    );

    if (channel === 'email') {
      params.append('fields[EMAIL][0][VALUE]', contact);
      params.append('fields[EMAIL][0][VALUE_TYPE]', 'WORK');
    } else if (isValidPhone(contact)) {
      params.append('fields[PHONE][0][VALUE]', contact);
      params.append('fields[PHONE][0][VALUE_TYPE]', 'WORK');
    }

    return params;
  }

  function getOfferFile(fileInputId) {
    var primary = (((byId(fileInputId) || {}).files || [])[0]) || null;
    if (primary) return primary;
    return (((byId(fileInputId + 'Camera') || {}).files || [])[0]) || null;
  }

  function initCameraCapture(fileInputId, wrapId) {
    var fileInput = byId(fileInputId);
    var wrap = byId(wrapId);
    if (!fileInput || !wrap || byId(fileInputId + 'Camera')) return;

    var cameraInput = document.createElement('input');
    cameraInput.type = 'file';
    cameraInput.id = fileInputId + 'Camera';
    cameraInput.accept = 'image/*';
    cameraInput.setAttribute('capture', 'environment');
    cameraInput.className = 'lf-camera-input';
    cameraInput.setAttribute('tabindex', '-1');
    cameraInput.setAttribute('aria-hidden', 'true');

    var cameraBtn = document.createElement('button');
    cameraBtn.type = 'button';
    cameraBtn.className = 'lf-camera-btn';
    cameraBtn.innerHTML = '<i class="fas fa-camera" aria-hidden="true"></i> Сделать фото';
    cameraBtn.addEventListener('click', function () {
      cameraInput.click();
    });

    fileInput.addEventListener('change', function () {
      if (fileInput.files && fileInput.files.length) cameraInput.value = '';
    });
    cameraInput.addEventListener('change', function () {
      if (cameraInput.files && cameraInput.files.length) fileInput.value = '';
    });

    wrap.appendChild(cameraInput);
    wrap.appendChild(cameraBtn);
  }

  function toggleBetterOffer(checkboxId, wrapId, fileInputId) {
    var checkbox = byId(checkboxId);
    var wrap = byId(wrapId);
    if (!checkbox || !wrap) return;
    var holder = checkbox.closest('.lf-better-offer');
    var sync = function () {
      wrap.style.display = checkbox.checked ? '' : 'none';
      if (!checkbox.checked && fileInputId) {
        var mainInput = byId(fileInputId);
        var cameraInput = byId(fileInputId + 'Camera');
        if (mainInput) mainInput.value = '';
        if (cameraInput) cameraInput.value = '';
      }
      if (holder) holder.classList.toggle('is-active', !!checkbox.checked);
    };
    checkbox.addEventListener('change', sync);
    if (fileInputId) initCameraCapture(fileInputId, wrapId);
    sync();
  }

  function initModal() {
    var btn = byId('lfScheduleBtn');
    var modal = byId('lfScheduleModal');
    var closeBtn = byId('lfScheduleModalClose');
    var body = byId('lfScheduleModalBody');
    var sharePanel = byId('lfScheduleSharePanel');
    var shareToggle = byId('lfScheduleShareToggle');
    if (!btn || !modal || !closeBtn || !body) return;

    function setSharePanelOpen(open) {
      if (!sharePanel || !shareToggle) return;
      sharePanel.classList.toggle('is-open', !!open);
      shareToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    function isMobileScheduleUi() {
      return !!(window.matchMedia && window.matchMedia('(max-width: 767px)').matches);
    }

    function open() {
      body.innerHTML = buildScheduleTableHtml(calcSnapshot());
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      btn.setAttribute('aria-expanded', 'true');
      setScheduleShareStatus('', true);
      setSharePanelOpen(!isMobileScheduleUi());
    }

    function close() {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      btn.setAttribute('aria-expanded', 'false');
      setScheduleShareStatus('', true);
      setSharePanelOpen(false);
    }

    btn.addEventListener('click', function (e) { e.preventDefault(); open(); });
    closeBtn.addEventListener('click', close);
    if (shareToggle) {
      shareToggle.addEventListener('click', function () {
        if (!sharePanel) return;
        setSharePanelOpen(!sharePanel.classList.contains('is-open'));
      });
    }
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }
  function initTabs() {
    var tab21 = byId('tab21vek');
    var tabRu = byId('tabRulez');
    var c21 = byId('21vek-cards');
    var cRu = byId('rulez-cards');

    function show(category) {
      if (tab21) tab21.classList.toggle('active', category === '21vek');
      if (tabRu) tabRu.classList.toggle('active', category === 'rulez');
      if (c21) c21.style.display = category === '21vek' ? 'block' : 'none';
      if (cRu) cRu.style.display = category === 'rulez' ? 'block' : 'none';
    }

    if (tab21) tab21.addEventListener('click', function (e) { e.preventDefault(); show('21vek'); });
    if (tabRu) tabRu.addEventListener('click', function (e) { e.preventDefault(); show('rulez'); });
    show('21vek');
  }

  function initSuggestions() {
    var nameList = byId('lfNameSuggestions') || document.createElement('datalist');
    nameList.id = 'lfNameSuggestions';
    if (!nameList.parentNode) document.body.appendChild(nameList);

    var emailList = byId('lfEmailSuggestions') || document.createElement('datalist');
    emailList.id = 'lfEmailSuggestions';
    if (!emailList.parentNode) document.body.appendChild(emailList);

    function bindName(id) {
      var input = byId(id);
      if (!input) return;
      input.setAttribute('list', 'lfNameSuggestions');
      function render() {
        var q = input.value || '';
        nameList.innerHTML = '';
        getSuggestedNames(q, 12).forEach(function (n) {
          var o = document.createElement('option');
          o.value = n;
          nameList.appendChild(o);
        });
      }
      input.addEventListener('input', render);
      input.addEventListener('focus', render);
    }

    function bindEmail(id) {
      var input = byId(id);
      if (!input) return;
      input.setAttribute('list', 'lfEmailSuggestions');
      function render() {
        var value = String(input.value || '').trim().toLowerCase();
        emailList.innerHTML = '';
        if (!value || value.indexOf('@') < 1) return;
        var parts = value.split('@');
        var local = parts[0];
        var domainPart = parts[1] || '';
        EMAIL_DOMAINS.forEach(function (domain) {
          if (!domainPart || domain.indexOf(domainPart) === 0) {
            var o = document.createElement('option');
            o.value = local + '@' + domain;
            emailList.appendChild(o);
          }
        });
      }
      input.addEventListener('input', render);
      input.addEventListener('focus', render);
    }

    ['calcLeadName', 'contactLeadName', 'lfFaqName', 'lfScheduleName'].forEach(bindName);
    ['calcLeadEmail', 'contactLeadEmail'].forEach(bindEmail);
  }

  function initPhones() {
    ['calcLeadPhone', 'contactLeadPhone', 'lfFaqPhone'].forEach(function (id) {
      var phone = byId(id);
      if (!phone) return;
      phone.addEventListener('focus', function () { if (!this.value) this.value = '+375'; });
      phone.addEventListener('input', function () { this.value = maskPhone(this.value); });
      phone.addEventListener('blur', function () { if (this.value === '+375') this.value = ''; });
    });
  }

  function bindForm(formId, submitId, statusId, validateFn, payloadFn, successText) {
    var form = byId(formId);
    var submit = byId(submitId);
    if (!form || !submit) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setStatus(statusId, '', true);
      var err = validateFn();
      if (err) { setStatus(statusId, err, false); return; }

      submit.disabled = true;
      var old = submit.innerHTML;
      submit.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Отправка...';

      sendLead(payloadFn()).then(function (res) {
        submit.disabled = false;
        submit.innerHTML = old;
        if (!res.ok) {
          setStatus(statusId, 'Ошибка отправки: ' + (res.error || 'unknown'), false);
          return;
        }
        var leadEventPayload = buildFirstDealLeadEventPayload(formId);
        var successSnapshot = calcSnapshot();
        var successScenario = getActiveScenarioData();
        form.reset();
        var resetConsent = form.querySelector('#calcLeadConsent, #contactLeadConsent, #lfScheduleConsent'); if (resetConsent) resetConsent.checked = false;
        setStatus(statusId, successText, true);
        var calcWrap = byId('calcLeadCompetitorFileWrap');
        if (calcWrap) calcWrap.style.display = 'none';
        var contactWrap = byId('contactLeadCompetitorFileWrap');
        if (contactWrap) contactWrap.style.display = 'none';
        var scheduleWrap = byId('lfCompetitorFileWrap');
        if (scheduleWrap) scheduleWrap.style.display = 'none';
        var scheduleModal = byId('lfScheduleModal');
        if (scheduleModal) {
          scheduleModal.classList.remove('open');
          scheduleModal.setAttribute('aria-hidden', 'true');
        }
        pushFirstDealLeadSuccess(formId, leadEventPayload);
        postScenarioMetric('lead_submit', {
          page_key: getPageKey(),
          client_type: 'legal',
          currency: 'BYN',
          category_key: 'first_deal',
          scenario_key: successScenario.key || '',
          scenario_label: successScenario.label || '',
          price: Math.round(successSnapshot.price),
          advance_percent: Math.round(successSnapshot.advancePercent),
          term: 12,
          payment_mode: 'annuity'
        });
        var m = byId('lfSuccessModal');
        if (m) { m.classList.add('open'); m.setAttribute('aria-hidden', 'false'); }
      });
    });
  }

  function initForms() {
    bindForm('calcLeadForm', 'calcLeadSubmit', 'calcLeadStatus', function () {
      if (!((byId('calcLeadName') || {}).value || '').trim()) return 'Заполните поле "Ваше имя".';
      if ((((byId('calcLeadPhone') || {}).value || '').trim()).length < 19) return 'Введите телефон в формате +375 (XX) XXX-XX-XX.';
      if (!((byId('calcLeadConsent') || {}).checked)) return 'Подтвердите согласие на обработку персональных данных.';
      return '';
    }, function () {
      return buildCalcLeadPayload();
    }, 'Расчет отправлен.');

    bindForm('contactLeadForm', 'contactLeadSubmit', 'contactLeadStatus', function () {
      if (!((byId('contactLeadName') || {}).value || '').trim()) return 'Заполните поле "Ваше имя".';
      if ((((byId('contactLeadPhone') || {}).value || '').trim()).length < 19) return 'Введите телефон в формате +375 (XX) XXX-XX-XX.';
      if (!((byId('contactLeadConsent') || {}).checked)) return 'Подтвердите согласие на обработку персональных данных.';
      return '';
    }, function () {
      var params = buildBaseParams('Лид с формы: ОФОРМИТЬ ЛИЗИНГ', ((byId('contactLeadName') || {}).value || '').trim(), ((byId('contactLeadPhone') || {}).value || '').trim(), ((byId('contactLeadEmail') || {}).value || '').trim(), contactComments());
      var better = !!((byId('contactLeadBetterOffer') || {}).checked);
      var file = getOfferFile('contactLeadCompetitorFile');
      if (better) params.append('lf_better_offer', 'Y');
      if (file && file.name) params.append('lf_competitor_file_name', file.name);
      return buildRequestPayload(params, file, 'competitor_offer_file');
    }, 'Заявка отправлена.');

    bindForm('lfFaqForm', 'lfFaqSubmit', 'lfFaqStatus', function () {
      if (!((byId('lfFaqName') || {}).value || '').trim()) return 'Заполните поле "Ваше имя".';
      if ((((byId('lfFaqPhone') || {}).value || '').trim()).length < 19) return 'Введите телефон в формате +375 (XX) XXX-XX-XX.';
      if (!((byId('lfFaqQuestion') || {}).value || '').trim()) return 'Введите ваш вопрос.';
      return '';
    }, function () {
      var comments = ['Вопрос из FAQ', 'Страница: ' + (window.location.href || ''), 'Вопрос: ' + ((byId('lfFaqQuestion') || {}).value || '').trim()].join('\n');
      return buildBaseParams('Лид с FAQ: Вопрос клиента', ((byId('lfFaqName') || {}).value || '').trim(), ((byId('lfFaqPhone') || {}).value || '').trim(), '', comments);
    }, 'Вопрос отправлен.');

    bindForm('lfScheduleShareForm', 'lfScheduleShareSubmit', 'lfScheduleShareStatus', function () {
      var channel = ((byId('lfScheduleChannel') || {}).value || 'telegram').trim().toLowerCase();
      var contact = ((byId('lfScheduleContact') || {}).value || '').trim();
      if (!contact) return 'Укажите контакт для отправки.';
      if (channel === 'email' && !isValidEmail(contact)) return 'Введите корректный e-mail адрес.';
      if (!((byId('lfScheduleConsent') || {}).checked)) return 'Подтвердите согласие на обработку персональных данных.';
      return '';
    }, function () {
      var params = buildScheduleShareParams();
      var better = !!((byId('lfScheduleBetterOffer') || {}).checked);
      var file = getOfferFile('lfScheduleCompetitorFile');
      if (better) params.append('lf_better_offer', 'Y');
      if (file && file.name) params.append('lf_competitor_file_name', file.name);
      return buildRequestPayload(params, file, 'competitor_offer_file');
    }, 'Запрос отправлен.');
  }

  function initReviews() {
    document.querySelectorAll('#leasing-fl-page .lf-review-trigger[data-review-target]').forEach(function (trigger) {
      var id = trigger.getAttribute('data-review-target');
      var card = trigger.closest('.lf-review-card');
      if (!id || !card || !byId(id)) return;
      trigger.addEventListener('click', function () {
        var open = card.classList.toggle('open');
        trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
  }

  function initHelpers() {
    var closeBtn = byId('lfSuccessClose');
    var modal = byId('lfSuccessModal');
    if (closeBtn && modal) closeBtn.addEventListener('click', function () { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); });
    if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); } });

    ['lf-consent-link', 'lf-contact-consent-link', 'lf-schedule-consent-link'].forEach(function (id) { var a = byId(id); if (a) a.href = CONSENT_URL; });

    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('#leasing-fl-page a[href^="#"]') : null;
      if (!a) return;
      var href = a.getAttribute('href');
      if (!href || href === '#') return;
      var target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      window.scrollTo({ top: target.getBoundingClientRect().top + window.pageYOffset - 16, behavior: 'smooth' });
    });
  }

  function normalizeOpenlineButtons() {
    var buttons = document.querySelectorAll('#leasing-fl-page .b24-form-click-btn, #leasing-fl-page .lf-openline-trigger');
    for (var i = 0; i < buttons.length; i++) {
      var button = buttons[i];
      if (button.removeAttribute) button.removeAttribute('onclick');
      if (button.setAttribute) button.setAttribute('data-b24-form', 'click/72/5p0zfi');
      if (button.tagName === 'A' && (!button.getAttribute('href') || button.getAttribute('href') === '#')) {
        button.setAttribute('href', 'javascript:void(0)');
      }
    }
  }

  function tryOpenBitrixCrmForm() {
    var selectors = [
      '.b24-widget-button-crmform',
      '[data-b24-crm-button-widget="crmform"]',
      '.b24-widget-button-social-item.b24-widget-button-crmform',
      '.b24-widget-button-social [data-b24-crm-button-widget="crmform"]'
    ];
    for (var i = 0; i < selectors.length; i++) {
      var trigger = document.querySelector(selectors[i]);
      if (trigger && typeof trigger.click === 'function') {
        try {
          trigger.click();
          return true;
        } catch (err) {}
      }
    }
    return false;
  }

  function bindHeroOpenlineFallback() {
    document.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('#leasing-fl-page .b24-form-click-btn, #leasing-fl-page .lf-openline-trigger') : null;
      if (!btn || (btn.getAttribute && btn.getAttribute('data-lf-calc-openline') === '1')) return;
      e.preventDefault();
      if (tryOpenBitrixCrmForm()) return;
      if (!document.querySelector('script[src*="loader_72.js"]')) {
        var script = document.createElement('script');
        script.type = 'text/javascript';
        script.async = true;
        script.setAttribute('data-b24-form', 'click/72/5p0zfi');
        script.setAttribute('data-skip-moving', 'true');
        script.src = 'https://cdn-ru.bitrix24.by/b16464310/crm/form/loader_72.js?' + ((Date.now() / 180000) | 0);
        (document.body || document.documentElement || document.head).appendChild(script);
      }
      window.setTimeout(function () {
        tryOpenBitrixCrmForm();
      }, 400);
    });
  }

  function hideSidebarMiniCalcOnBigCalcPages() {
    var root = byId('leasing-fl-page');
    if (!root) return;
    var miniBlocks = document.querySelectorAll('.lizing-calc');
    for (var i = 0; i < miniBlocks.length; i++) {
      if (root.contains(miniBlocks[i])) continue;
      miniBlocks[i].style.display = 'none';
      miniBlocks[i].setAttribute('aria-hidden', 'true');
    }
    var multiLinks = document.querySelectorAll('.multi-calc');
    for (var j = 0; j < multiLinks.length; j++) {
      if (root.contains(multiLinks[j])) continue;
      multiLinks[j].style.display = 'none';
      multiLinks[j].setAttribute('aria-hidden', 'true');
    }
  }

  function run() {
    var root = byId('leasing-fl-page');
    if (!root || root.getAttribute('data-lf-init-done') === '1') return;
    root.setAttribute('data-lf-init-done', '1');
    root.setAttribute('data-lf-page', 'first_deal');

    initTabs();
    initSuggestions();
    initPhones();
    initModal();
    initForms();
    initReviews();
    initHelpers();
    hideSidebarMiniCalcOnBigCalcPages();
    window.setTimeout(hideSidebarMiniCalcOnBigCalcPages, 300);
    window.setTimeout(hideSidebarMiniCalcOnBigCalcPages, 1200);
    normalizeOpenlineButtons();
    bindHeroOpenlineFallback();
    bindCalculatorInput('priceInputCalc', 'priceSlider', 'price_input');
    bindCalculatorInput('advanceInputCalc', 'advanceSlider', 'advance_input');
    initCalcScenarios();
    toggleBetterOffer('calcLeadBetterOffer', 'calcLeadCompetitorFileWrap', 'calcLeadCompetitorFile');
    toggleBetterOffer('contactLeadBetterOffer', 'contactLeadCompetitorFileWrap', 'contactLeadCompetitorFile');
    toggleBetterOffer('lfScheduleBetterOffer', 'lfCompetitorFileWrap', 'lfScheduleCompetitorFile');

    if (exists('priceSlider')) byId('priceSlider').addEventListener('input', function () { updateCalculator(); syncScenarioState(); queueScenarioMetric('price_slider', false); });
    if (exists('advanceSlider')) byId('advanceSlider').addEventListener('input', function () { updateCalculator(); syncScenarioState(); queueScenarioMetric('advance_slider', false); });
    updateCalculator();
    syncScenarioState();
    queueScenarioMetric('calculator_init', true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();

