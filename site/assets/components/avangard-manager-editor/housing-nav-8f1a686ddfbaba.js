/* SOURCE: H:\GPT-Codex\AL\avangard\assets\snippets\landing\standard-calc-page.js */
(function () {
  if (window.__LF_LANDING_INIT__) return;
  window.__LF_LANDING_INIT__ = true;

  // Public page must never expose Bitrix webhook in client-side code.
  // Point to server-side/serverless proxy endpoint instead.
  // Default to local PHP proxy; can be overridden from template via window.LF_LEAD_ENDPOINT.
  var LEAD_URL = window.LF_LEAD_ENDPOINT || '/assets/snippets/landing/leads_proxy.php';
  var SCENARIO_URL = window.LF_SCENARIO_ENDPOINT || '/assets/snippets/landing/calc_scenarios.php';
  var ASSIGNED_BY_ID = '16';
  var CONSENT_URL = 'https://avangard.by/home/company/personalnye-dannie/';

  var B24_CLICK_FORM_CODE = 'click/72/5p0zfi';
  var B24_CLICK_LOADER_URL = 'https://cdn-ru.bitrix24.by/b16464310/crm/form/loader_72.js';
  var B24_OPENLINE_LOADER_URL = 'https://cdn-ru.bitrix24.ru/b16464310/crm/site_button/loader_2_rmwa2c.js';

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

  var TXT = {
    leadTitle: 'Лид с калькулятора: ЛИЗИНГ ЖИЛОЙ НЕДВИЖИМОСТИ',
    contactLeadTitle: 'Лид с формы: КОНТАКТЫ ОТДЕЛА ЛИЗИНГА',
    fillName: '\u0417\u0430\u043f\u043e\u043b\u043d\u0438\u0442\u0435 \u043f\u043e\u043b\u0435 "\u0412\u0430\u0448\u0435 \u0438\u043c\u044f".',
    fillPhone: '\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u0442\u0435\u043b\u0435\u0444\u043e\u043d \u0432 \u0444\u043e\u0440\u043c\u0430\u0442\u0435 +375 (XX) XXX-XX-XX.',
    fillConsent: '\u041f\u043e\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u0435 \u0441\u043e\u0433\u043b\u0430\u0441\u0438\u0435 \u043d\u0430 \u043e\u0431\u0440\u0430\u0431\u043e\u0442\u043a\u0443 \u043f\u0435\u0440\u0441\u043e\u043d\u0430\u043b\u044c\u043d\u044b\u0445 \u0434\u0430\u043d\u043d\u044b\u0445.',
    sending: '\u041e\u0442\u043f\u0440\u0430\u0432\u043a\u0430...',
    sent: '\u0420\u0430\u0441\u0447\u0435\u0442 \u043e\u0442\u043f\u0440\u0430\u0432\u043b\u0435\u043d.',
    sentContact: '\u0417\u0430\u044f\u0432\u043a\u0430 \u043e\u0442\u043f\u0440\u0430\u0432\u043b\u0435\u043d\u0430.',
    sendError: '\u041e\u0448\u0438\u0431\u043a\u0430 \u043e\u0442\u043f\u0440\u0430\u0432\u043a\u0438: ',
    scheduleShareLeadTitle: 'Лид с графика платежей: ОТПРАВКА РАСЧЕТА',
    scheduleShareHeader: 'Запрос отправки расчета с модального окна графика платежей',
    fillScheduleContact: 'Введите контакт для отправки расчета.',
    fillScheduleEmail: 'Введите корректный e-mail адрес.',
    sentSchedule: 'Запрос на отправку расчета принят.',
    allReviews: '\u041f\u043e\u043a\u0430\u0437\u0430\u0442\u044c \u0432\u0441\u0435 \u043e\u0442\u0437\u044b\u0432\u044b',
    collapseReviews: '\u0421\u0432\u0435\u0440\u043d\u0443\u0442\u044c \u043e\u0442\u0437\u044b\u0432\u044b',
    commentsHeader: 'Заявка с калькулятора "ЛИЗИНГ ЖИЛОЙ НЕДВИЖИМОСТИ"',
    page: '\u0421\u0442\u0440\u0430\u043d\u0438\u0446\u0430',
    category: '\u041a\u0430\u0442\u0435\u0433\u043e\u0440\u0438\u044f',
    price: '\u0421\u0442\u043e\u0438\u043c\u043e\u0441\u0442\u044c',
    advance: '\u0410\u0432\u0430\u043d\u0441',
    financed: '\u0421\u0443\u043c\u043c\u0430 \u0444\u0438\u043d\u0430\u043d\u0441\u0438\u0440\u043e\u0432\u0430\u043d\u0438\u044f',
    monthly: '\u041f\u043b\u0430\u0442\u0435\u0436/\u043c\u0435\u0441',
    total: '\u041e\u0431\u0449\u0430\u044f \u0441\u0443\u043c\u043c\u0430 \u0432\u044b\u043f\u043b\u0430\u0442',
    buyout: '\u0412\u044b\u043a\u0443\u043f\u043d\u0430\u044f \u0441\u0442\u043e\u0438\u043c\u043e\u0441\u0442\u044c',
    comment: '\u041a\u043e\u043c\u043c\u0435\u043d\u0442\u0430\u0440\u0438\u0439 \u043a\u043b\u0438\u0435\u043d\u0442\u0430',
    consent: '\u0421\u043e\u0433\u043b\u0430\u0441\u0438\u0435 \u041f\u0414',
    contactCommentsHeader: 'Заявка с формы "КОНТАКТЫ ОТДЕЛА ЛИЗИНГА"',
    faqQuestionTitle: 'Лид с FAQ: ВОПРОС ПО ЛИЗИНГУ',
    faqQuestionHeader: 'Вопрос с блока FAQ "ЛИЗИНГ ЖИЛОЙ НЕДВИЖИМОСТИ"',
    sentFaq: 'Вопрос отправлен. Мы скоро свяжемся с вами.'
  };

  function byId(id) { return document.getElementById(id); }
  function exists(id) { return !!byId(id); }
  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function findSection(node) {
    while (node && node !== document.body) {
      if (node.classList && node.classList.contains('lf-section')) return node;
      node = node.parentNode;
    }
    return null;
  }

  function formatNumber(num, digits) {
    var d = typeof digits === 'number' ? digits : 0;
    return Number(num).toLocaleString('ru-RU', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function normalize(str) {
    return String(str || '').toLowerCase().replace(/[\u0451]/g, '\u0435').trim();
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

  function hasCyrillic(str) { return /[а-яё]/i.test(String(str || '')); }
  function hasLatin(str) { return /[a-z]/i.test(String(str || '')); }

  var NAME_ENTRIES = (function () {
    var out = [];
    for (var i = 0; i < NAMES_RU.length; i++) {
      var ru = NAMES_RU[i];
      var lat = LAT_OVERRIDES[ru] || titleCaseLatin(toLatin(ru));
      out.push({ ru: ru, lat: lat, ruNorm: normalize(ru), latNorm: normalize(lat) });
    }
    return out;
  })();

  function isValidPhone(phone) {
    var digits = String(phone || '').replace(/\D/g, '');
    return digits.length >= 11 && digits.length <= 15;
  }

  function isValidTelegramUsername(value) {
    return /^@?[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(String(value || '').trim());
  }

  function normalizeTelegramUsername(value) {
    var out = String(value || '').trim();
    if (out && out.charAt(0) !== '@') out = '@' + out;
    return out;
  }

  function isValidOfferFile(file) {
    if (!file) return true;
    var allowed = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'jpeg', 'png'];
    var name = String(file.name || '').toLowerCase();
    var ext = '';
    var dot = name.lastIndexOf('.');
    if (dot > -1) ext = name.slice(dot + 1);
    if (allowed.indexOf(ext) === -1) return false;
    if (file.size && file.size > 10 * 1024 * 1024) return false;
    return true;
  }

  var INVALID_OFFER_FILE_MSG = 'Недопустимый файл. Используйте PDF/DOC/DOCX/XLS/XLSX/JPG/PNG до 10 МБ.';
  var BETTER_OFFER_HINT_OPEN = 'Приложите файл с расчетом конкурента. Мы передадим его менеджеру и сравним условия.';
  var BETTER_OFFER_HINT_CLOSED = 'Если у вас уже есть расчет другой компании, его можно прикрепить сюда.';

  var LF_CALC_STATE = {
    clientType: 'physical',
    currency: 'BYN'
  };
  var LF_ACTIVE_PAYMENT_MODE = 'diff';
  var LF_RATE_RULES_CACHE = null;
  var LF_CALC_CONFIG_CACHE = null;
  var LF_SCHEDULE_SHARE_STATE = {
    source: '',
    type: '',
    title: '',
    summary: ''
  };
  var LF_ANALYTICS_STATE = {
    lastCalcHash: '',
    lastCalcTs: 0,
    calcTimer: null
  };
  var LF_ADAPTIVE_SCENARIO_STATE = {
    cache: {},
    defaultHtml: '',
    requestToken: 0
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

  function safeString(value, maxLen) {
    var out = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
    var limit = typeof maxLen === 'number' ? maxLen : 120;
    return out.length > limit ? out.slice(0, limit) : out;
  }

  function normalizeMetricPayload(payload) {
    var out = {};
    if (!payload || typeof payload !== 'object') return out;
    for (var key in payload) {
      if (!Object.prototype.hasOwnProperty.call(payload, key)) continue;
      var value = payload[key];
      if (value == null) continue;
      var t = typeof value;
      if (t === 'number') {
        if (isNaN(value) || !isFinite(value)) continue;
        out[key] = Number(value);
        continue;
      }
      if (t === 'boolean') {
        out[key] = value;
        continue;
      }
      if (t === 'string') {
        out[key] = safeString(value, 180);
        continue;
      }
      out[key] = safeString(value, 180);
    }
    return out;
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

  function getLeadFormMeta(formType) {
    var map = {
      calc: { form_name: 'Калькулятор', form_id: 'calcLeadForm', lead_type: 'calc' },
      contact: { form_name: 'Контактная форма', form_id: 'contactLeadForm', lead_type: 'contact' },
      schedule: { form_name: 'Форма отправки графика', form_id: 'lfScheduleShareForm', lead_type: 'schedule' },
      faq: { form_name: 'FAQ форма', form_id: 'lfFaqForm', lead_type: 'faq' }
    };
    return map[formType] || { form_name: 'Форма сайта', form_id: '', lead_type: formType || 'lead' };
  }

  function getCanonicalLeadAliasFormType(eventName) {
    var aliasMap = {
      lead_calc_submit_success: 'calc',
      lead_contact_submit_success: 'contact',
      lead_schedule_submit_success: 'schedule',
      lead_faq_submit_success: 'faq'
    };
    return aliasMap[eventName] || '';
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

  function hasLeadConsent(formType) {
    var consentMap = {
      calc: 'calcLeadConsent',
      contact: 'contactLeadConsent',
      schedule: 'lfScheduleConsent'
    };
    var consentId = consentMap[formType];
    if (!consentId) return false;
    var input = byId(consentId);
    return !!(input && input.checked);
  }

  function collectLeadUserData(formType, payload) {
    if (!hasLeadConsent(formType)) return null;
    var userData = {};
    var nameIdMap = { calc: 'calcLeadName', contact: 'contactLeadName', schedule: 'lfScheduleName', faq: 'lfFaqName' };
    var phoneIdMap = { calc: 'calcLeadPhone', contact: 'contactLeadPhone', faq: 'lfFaqPhone' };
    var emailIdMap = { calc: 'calcLeadEmail', contact: 'contactLeadEmail' };
    var nameValue = ((byId(nameIdMap[formType]) || {}).value || '').trim();
    var phoneValue = ((byId(phoneIdMap[formType]) || {}).value || '').trim();
    var emailValue = ((byId(emailIdMap[formType]) || {}).value || '').trim();
    if (nameValue) userData.name = nameValue;
    if (phoneValue) userData.phone_number = phoneValue;
    if (emailValue) userData.email = emailValue;
    if (formType === 'schedule') {
      var contactValue = ((byId('lfScheduleContact') || {}).value || '').trim();
      var channelValue = (payload && payload.channel) || ((byId('lfScheduleChannel') || {}).value || '').trim().toLowerCase();
      if (contactValue) {
        if (channelValue === 'email') userData.email = contactValue;
        else if (channelValue === 'telegram' && /^@?[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(contactValue)) userData.telegram = contactValue.charAt(0) === '@' ? contactValue : ('@' + contactValue);
        else if (isValidPhone(contactValue)) userData.phone_number = contactValue;
      }
    }
    return Object.keys(userData).length ? userData : null;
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

  function pushDataLayer(eventName, payload) {
    var dataLayer = ensureDataLayer();
    var eventData = normalizeMetricPayload(payload);
    eventData.event = eventName;
    dataLayer.push(eventData);
  }

  function canUseDirectGtag() {
    return window.LF_USE_DIRECT_GTAG === true && typeof window.gtag === 'function';
  }

  function pushGtag(eventName, payload) {
    if (!canUseDirectGtag()) return;
    window.gtag('event', eventName, normalizeMetricPayload(payload));
  }

  function pushRecommendedGa4Event(eventName, payload) {
    var formType = getCanonicalLeadAliasFormType(eventName);
    if (!formType) return;

    var formMeta = getLeadFormMeta(formType);
    var snapshot = typeof collectCalcSnapshot === 'function' ? collectCalcSnapshot() : null;
    var category = typeof getActiveCalcCategoryData === 'function' ? getActiveCalcCategoryData() : null;
    var userData = collectLeadUserData(formType, payload);
    var aliasPayload = {
      form_name: payload && payload.form_name ? payload.form_name : formMeta.form_name,
      form_id: payload && payload.form_id ? payload.form_id : formMeta.form_id,
      lead_type: payload && payload.lead_type ? payload.lead_type : formMeta.lead_type,
      product: payload && payload.product ? payload.product : ((category && category.key) || (payload && payload.lf_page) || 'standard-calc'),
      lead_source: payload && payload.lead_source ? payload.lead_source : 'website',
      event_id: createEventId('generate_lead'),
      timestamp: Date.now(),
      traffic: collectTrafficPayload(),
      form_type: formType,
      lf_page: payload && payload.lf_page ? payload.lf_page : 'standard-calc'
    };
    if (payload && payload.channel) aliasPayload.channel = payload.channel;
    if (snapshot && typeof snapshot.price === 'number' && isFinite(snapshot.price)) aliasPayload.value = Math.round(snapshot.price);
    if (snapshot && snapshot.currency) aliasPayload.currency = snapshot.currency;
    if (userData) aliasPayload.user_data = userData;

    pushCanonicalDataLayerEvent('generate_lead', aliasPayload);
    if (canUseDirectGtag()) {
      var gtagPayload = normalizeMetricPayload(aliasPayload);
      if (typeof aliasPayload.value === 'number') gtagPayload.value = aliasPayload.value;
      if (aliasPayload.currency) gtagPayload.currency = aliasPayload.currency;
      window.gtag('event', 'generate_lead', gtagPayload);
    }
  }

  function pushYandexMetrica(eventName, payload) {
    if (typeof window.ym !== 'function') return;

    var ids = window.LF_YM_IDS || window.LF_METRICA_IDS || [];
    if (typeof ids === 'string' || typeof ids === 'number') ids = [ids];
    if (!ids || !ids.length) return;

    var goalMap = window.LF_YM_GOALS || window.LF_METRICA_GOALS || {};
    var goalName = goalMap[eventName] || ('lf_' + eventName);
    var params = normalizeMetricPayload(payload);

    for (var i = 0; i < ids.length; i++) {
      if (!ids[i]) continue;
      try {
        window.ym(ids[i], 'reachGoal', goalName, params);
      } catch (e) {}
    }
  }

  function trackMetric(eventName, payload) {
    var basePayload = normalizeMetricPayload(payload || {});
    var root = byId('leasing-fl-page');
    basePayload.lf_page = (root && root.getAttribute('data-lf-page')) || 'zhilaya-nedvizhimost';
    basePayload.lf_ts = Date.now();
    var canonicalLeadFormType = getCanonicalLeadAliasFormType(eventName);
    if (!canonicalLeadFormType) {
      pushDataLayer(eventName, basePayload);
      pushGtag(eventName, basePayload);
    }
    pushRecommendedGa4Event(eventName, basePayload);
    pushYandexMetrica(eventName, basePayload);
    if (window.LF_DEBUG_METRICS && window.console && typeof console.log === 'function') {
      console.log('[LF metric]', eventName, basePayload);
    }
  }

  function getCalcPageKey() {
    var root = byId('leasing-fl-page');
    var pageKey = (root && root.getAttribute('data-lf-page')) || '';
    if (pageKey) return pageKey;
    var path = String((window.location && window.location.pathname) || '').toLowerCase();
    if (path.indexOf('/home/lessees/ca') > -1) return 'ca';
    if (path.indexOf('/home/lessees/leaseback') > -1) return 'leaseback';
    if (path.indexOf('/home/fizlitsa/zhilaya-nedvizhimost') > -1) return 'zhilaya-nedvizhimost';
    return 'standard-calc';
  }

  function buildCalcScenarioContext() {
    var category = getActiveCalcCategoryData();
    return {
      page_key: getCalcPageKey(),
      client_type: LF_CALC_STATE.clientType,
      currency: LF_CALC_STATE.currency || 'BYN',
      category_key: category.key || ''
    };
  }

  function buildAdaptiveScenarioKey(ctx) {
    return [ctx.page_key || '', ctx.client_type || '', ctx.currency || '', ctx.category_key || ''].join('|');
  }

  function buildAdaptiveScenarioButton(item, ctx) {
    return '' +
      '<button class="lf-calc-scenario" type="button"' +
        ' data-scenario="' + escapeAdaptiveAttr(item.key || '') + '"' +
        ' data-label="' + escapeAdaptiveAttr(item.label || '') + '"' +
        ' data-price="' + escapeAdaptiveAttr(item.price || 0) + '"' +
        ' data-advance="' + escapeAdaptiveAttr(item.advance || 0) + '"' +
        ' data-term="' + escapeAdaptiveAttr(item.term || 0) + '"' +
        ' data-currency="' + escapeAdaptiveAttr(item.currency || ctx.currency || 'BYN') + '"' +
        ' data-payment-mode="' + escapeAdaptiveAttr(item.paymentMode || 'diff') + '"' +
        ' data-client-type="' + escapeAdaptiveAttr(ctx.client_type || '') + '"' +
        ' aria-pressed="false">' +
          '<span class="lf-calc-scenario-name">' + escapeAdaptiveAttr(item.label || 'Популярный сценарий') + '</span>' +
          '<span class="lf-calc-scenario-meta">' + escapeAdaptiveAttr(item.meta || '') + '</span>' +
      '</button>';
  }

  function escapeAdaptiveAttr(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function captureAdaptiveScenarioDefaults(wrap) {
    if (!wrap) return;
    var ctx = buildCalcScenarioContext();
    var key = buildAdaptiveScenarioKey(ctx);
    var defaults = LF_ADAPTIVE_SCENARIO_STATE.defaultHtmlByContext;
    if (!defaults) defaults = LF_ADAPTIVE_SCENARIO_STATE.defaultHtmlByContext = Object.create(null);
    if (Object.prototype.hasOwnProperty.call(defaults, key)) return;
    var buttons = wrap.querySelectorAll('.lf-calc-scenario[data-scenario]');
    var matches = false;
    for (var i = 0; i < buttons.length; i++) {
      if (buttons[i].getAttribute('data-lf-adaptive-rendered') === '1') continue;
      var client = (buttons[i].getAttribute('data-client-type') || '').trim();
      var currency = (buttons[i].getAttribute('data-currency') || 'BYN').trim().toUpperCase();
      if ((!client || client === ctx.client_type) && currency === ctx.currency) { matches = true; break; }
    }
    if (!matches) return;
    defaults[key] = wrap.innerHTML || '';
    if (!LF_ADAPTIVE_SCENARIO_STATE.defaultHtml) LF_ADAPTIVE_SCENARIO_STATE.defaultHtml = defaults[key];
  }

  function getDefaultAdaptiveScenarioItems(ctx) {
    var defaultsByContext = LF_ADAPTIVE_SCENARIO_STATE.defaultHtmlByContext || {};
    var html = defaultsByContext[buildAdaptiveScenarioKey(ctx)] || LF_ADAPTIVE_SCENARIO_STATE.defaultHtml || '';
    if (!html) return [];
    var holder = document.createElement('div');
    holder.innerHTML = html;
    var buttons = holder.querySelectorAll('.lf-calc-scenario[data-scenario]');
    var items = [];
    var currentClient = String((ctx && ctx.client_type) || '').trim();
    var currentCurrency = String((ctx && ctx.currency) || 'BYN').trim().toUpperCase();
    for (var i = 0; i < buttons.length; i++) {
      var scenarioClient = String(buttons[i].getAttribute('data-client-type') || '').trim();
      var scenarioCurrency = String(buttons[i].getAttribute('data-currency') || 'BYN').trim().toUpperCase();
      if (scenarioClient && currentClient && scenarioClient !== currentClient) continue;
      if (scenarioCurrency && currentCurrency && scenarioCurrency !== currentCurrency) continue;
      items.push({
        key: buttons[i].getAttribute('data-scenario') || '',
        label: buttons[i].getAttribute('data-label') || '',
        price: parseInt(buttons[i].getAttribute('data-price') || '0', 10) || 0,
        advance: parseInt(buttons[i].getAttribute('data-advance') || '0', 10) || 0,
        term: parseInt(buttons[i].getAttribute('data-term') || '0', 10) || 0,
        currency: scenarioCurrency || currentCurrency,
        paymentMode: buttons[i].getAttribute('data-payment-mode') || 'diff',
        meta: (buttons[i].querySelector('.lf-calc-scenario-meta') || {}).textContent || ''
      });
    }
    return items;
  }

  function buildMergedAdaptiveScenarioHtml(items, ctx) {
    var merged = [];
    var seen = {};
    var adaptive = Array.isArray(items) ? items : [];
    var defaults = getDefaultAdaptiveScenarioItems(ctx);

    function normalizeAdaptiveScenarioLabel(label) {
      var value = String(label || '').trim();
      if (!value) return 'Популярный сценарий';
      if (/^Популярн(ый|ого)?\s+(расчет|сценарий)/i.test(value)) return 'Популярный сценарий';
      return value;
    }

    function pushItem(item, isAdaptive) {
      if (!item) return;
      var key = String(item.key || '').trim();
      var price = parseInt(item.price || '0', 10) || 0;
      var advance = parseInt(item.advance || '0', 10) || 0;
      var term = parseInt(item.term || '0', 10) || 0;
      var currency = String(item.currency || (ctx && ctx.currency) || 'BYN').trim().toUpperCase();
      var paymentMode = String(item.paymentMode || 'diff').trim() || 'diff';
      var dedupeKey = key || [price, advance, term, currency, paymentMode].join('|');
      if (!dedupeKey || seen[dedupeKey]) return;
      seen[dedupeKey] = true;
      merged.push({
        key: key,
        label: normalizeAdaptiveScenarioLabel(item.label),
        price: price,
        advance: advance,
        term: term,
        currency: currency,
        paymentMode: paymentMode,
        meta: item.meta || '',
        clientType: (ctx && ctx.client_type) || '',
        isAdaptive: !!isAdaptive
      });
    }

    for (var i = 0; i < adaptive.length; i++) pushItem(adaptive[i], true);
    for (var j = 0; j < defaults.length; j++) pushItem(defaults[j], false);

    if (!merged.length) return LF_ADAPTIVE_SCENARIO_STATE.defaultHtml || '';

    var html = '';
    for (var k = 0; k < merged.length && k < 4; k++) {
      var item = merged[k];
      html += '' +
        '<button class="lf-calc-scenario" type="button" data-lf-adaptive-rendered="1"' +
          ' data-scenario="' + escapeAdaptiveAttr(item.key) + '"' +
          ' data-label="' + escapeAdaptiveAttr(item.label) + '"' +
          ' data-price="' + escapeAdaptiveAttr(item.price) + '"' +
          ' data-advance="' + escapeAdaptiveAttr(item.advance) + '"' +
          ' data-term="' + escapeAdaptiveAttr(item.term) + '"' +
          ' data-currency="' + escapeAdaptiveAttr(item.currency) + '"' +
          ' data-payment-mode="' + escapeAdaptiveAttr(item.paymentMode) + '"' +
          ' data-client-type="' + escapeAdaptiveAttr(item.clientType) + '"' +
          ' aria-pressed="false">' +
            '<span class="lf-calc-scenario-name">' + escapeAdaptiveAttr(item.label) + '</span>' +
            '<span class="lf-calc-scenario-meta">' + escapeAdaptiveAttr(item.meta) + '</span>' +
        '</button>';
    }
    return html;
  }

  function postScenarioMetric(eventName, payload) {
    if (!SCENARIO_URL) return;
    var data = normalizeMetricPayload(payload || {});
    var form = new URLSearchParams();
    form.append('action', 'track');
    form.append('event_name', eventName);
    for (var key in data) {
      if (!Object.prototype.hasOwnProperty.call(data, key)) continue;
      if (data[key] == null || data[key] === '') continue;
      form.append(key, String(data[key]));
    }

    if (navigator && typeof navigator.sendBeacon === 'function') {
      try {
        var blob = new Blob([form.toString()], { type: 'application/x-www-form-urlencoded; charset=UTF-8' });
        navigator.sendBeacon(SCENARIO_URL, blob);
        return;
      } catch (e) {}
    }

    try {
      fetch(SCENARIO_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
        body: form.toString(),
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }

  function trackCalcChange(source, force) {
    var s = collectCalcSnapshot();
    var categoryData = getActiveCalcCategoryData();
    var scenarioData = getActiveCalcScenarioData();
    var hash = [
      LF_CALC_STATE.clientType,
      s.currency,
      s.price,
      s.advancePercent,
      s.term,
      s.longTermRequested ? 1 : 0,
      LF_ACTIVE_PAYMENT_MODE,
      categoryData.key || '-',
      scenarioData.key || '-'
    ].join('|');
    var nowTs = Date.now();
    var dedupeMs = 1200;
    if (!force && hash === LF_ANALYTICS_STATE.lastCalcHash && (nowTs - LF_ANALYTICS_STATE.lastCalcTs) < dedupeMs) return;

    LF_ANALYTICS_STATE.lastCalcHash = hash;
    LF_ANALYTICS_STATE.lastCalcTs = nowTs;
    trackMetric('calc_change', {
      source: source || 'unknown',
      client_type: LF_CALC_STATE.clientType,
      currency: s.currency,
      price: Math.round(s.price),
      advance_percent: Math.round(s.advancePercent),
      term: Math.round(s.term),
      long_term_requested: !!s.longTermRequested,
      payment_mode: LF_ACTIVE_PAYMENT_MODE,
      calc_category: categoryData.key || '',
      calc_scenario: scenarioData.key || '',
      financed_amount: Math.round(s.financedAmount),
      monthly_payment: Math.round(s.monthly),
      total_payment: Math.round(s.total)
    });
    postScenarioMetric('calc_change', {
      page_key: getCalcPageKey(),
      client_type: LF_CALC_STATE.clientType,
      currency: s.currency,
      category_key: categoryData.key || '',
      scenario_key: scenarioData.key || '',
      scenario_label: scenarioData.label || '',
      price: Math.round(s.price),
      advance_percent: Math.round(s.advancePercent),
      term: Math.round(s.term),
      payment_mode: LF_ACTIVE_PAYMENT_MODE
    });
  }

  function getAnnualRate(term, clientType, currency) {
    var termMonths = parseInt(term, 10) || 60;
    var rules = getRateRules();
    var matchedRate = resolveRateFromRules(rules, clientType, currency, termMonths);
    if (matchedRate !== null) return matchedRate;
    if (clientType === 'physical') return termMonths <= 12 ? 24 : 29;
    if (currency === 'BYN') return termMonths <= 12 ? 28.8 : 34.8;
    if (currency === 'USD') return termMonths <= 12 ? 15.6 : 20.4;
    if (currency === 'EUR') return termMonths <= 12 ? 15.6 : 20.4;
    if (currency === 'RUB') return termMonths <= 12 ? 28.8 : 32.4;
    return 20;
  }

  function parseCalcPercent(value, fallback) {
    var num = parseFloat(String(value == null ? '' : value).replace(',', '.'));
    return isNaN(num) ? fallback : num;
  }

  function clampPercent(value, min, max, fallback) {
    var base = typeof fallback === 'number' ? fallback : min;
    var num = parseCalcPercent(value, base);
    return clamp(num, min, max);
  }

  function getCalcConfig() {
    if (LF_CALC_CONFIG_CACHE) return LF_CALC_CONFIG_CACHE;

    var defaults = {
      advancePercent: 20,
      buyoutPercent: 1,
      rateVatPercentLegal: 20,
      rateVatPercentPhysical: 0
    };

    var cfg = {
      advancePercent: defaults.advancePercent,
      buyoutPercent: defaults.buyoutPercent,
      rateVatPercentLegal: defaults.rateVatPercentLegal,
      rateVatPercentPhysical: defaults.rateVatPercentPhysical
    };

    var tag = byId('lfCalcConfig');
    if (tag) {
      var raw = (tag.textContent || '').trim();
      if (raw) {
        try {
          var parsed = JSON.parse(raw);
          cfg.advancePercent = clampPercent(parsed.advancePercent, 0, 99, defaults.advancePercent);
          cfg.buyoutPercent = clampPercent(parsed.buyoutPercent, 0, 99, defaults.buyoutPercent);
          cfg.rateVatPercentLegal = clampPercent(parsed.rateVatPercentLegal, 0, 100, defaults.rateVatPercentLegal);
          cfg.rateVatPercentPhysical = clampPercent(parsed.rateVatPercentPhysical, 0, 100, defaults.rateVatPercentPhysical);
        } catch (e) {}
      }
    }

    LF_CALC_CONFIG_CACHE = cfg;
    return LF_CALC_CONFIG_CACHE;
  }

  function getRateVatPercent(clientType) {
    var cfg = getCalcConfig();
    return clientType === 'legal' ? cfg.rateVatPercentLegal : cfg.rateVatPercentPhysical;
  }

  function getRateRules() {
    if (LF_RATE_RULES_CACHE) return LF_RATE_RULES_CACHE;

    var raw = '';
    var dom = byId('lfCalcRateRules');
    if (dom) {
      raw = dom.getAttribute('data-rules') || dom.textContent || '';
    }
    if (!raw && window.LF_CALC_RATE_RULES) raw = String(window.LF_CALC_RATE_RULES || '');
    LF_RATE_RULES_CACHE = parseRateRules(raw);
    return LF_RATE_RULES_CACHE;
  }

  function parseRateRules(raw) {
    var text = String(raw || '').trim();
    if (!text) return [];
    var items = [];
    var chunks = text.split('||');

    for (var i = 0; i < chunks.length; i++) {
      var chunk = String(chunks[i] || '').trim();
      if (!chunk) continue;
      var parts = chunk.split('::');
      if (parts.length < 5) continue;
      var clientType = parts[0] === 'physical' ? 'physical' : 'legal';
      var currency = String(parts[1] || 'BYN').toUpperCase();
      var fromMonth = parseInt(parts[2], 10) || 0;
      var toMonth = parseInt(parts[3], 10) || 0;
      var rate = parseFloat(String(parts[4]).replace(',', '.'));
      if (!fromMonth || !toMonth || isNaN(rate)) continue;
      items.push({
        clientType: clientType,
        currency: currency,
        fromMonth: fromMonth,
        toMonth: toMonth,
        rate: rate
      });
    }

    return items;
  }

  function resolveRateFromRules(rules, clientType, currency, termMonths) {
    if (!rules || !rules.length) return null;
    var normalizedCurrency = String(currency || 'BYN').toUpperCase();
    var exactMatch = null;
    var nearest = null;
    var bestDistance = Infinity;

    for (var i = 0; i < rules.length; i++) {
      var rule = rules[i];
      if (rule.clientType !== clientType || rule.currency !== normalizedCurrency) continue;
      if (termMonths >= rule.fromMonth && termMonths <= rule.toMonth) {
        exactMatch = rule;
        break;
      }
      var distance = termMonths < rule.fromMonth ? (rule.fromMonth - termMonths) : (termMonths - rule.toMonth);
      if (distance < bestDistance) {
        bestDistance = distance;
        nearest = rule;
      }
    }

    return exactMatch ? exactMatch.rate : (nearest ? nearest.rate : null);
  }

  function updateSliderFill(sliderId, fillId) {
    var slider = byId(sliderId);
    var fill = byId(fillId);
    if (!slider || !fill) return;
    var min = parseFloat(slider.min || '0');
    var max = parseFloat(slider.max || '100');
    var val = parseFloat(slider.value || '0');
    var percent = ((val - min) / (max - min)) * 100;
    fill.style.width = clamp(percent, 0, 100) + '%';
  }

  // Housing semantics: advance AND separate buyout are excluded from the
  // amortized principal. This is deliberately not the leaseback residual model.
  function settleHousingCents(price, advancePercent, term, annualRate, vatPercent, buyoutPercent, mode) {
    function finite(value, min, max, name) {
      if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) throw new RangeError('housing_cent_' + name);
      return value;
    }
    function decimal(value) {
      var text = String(value).toLowerCase().split('e');
      var parts = text[0].split('.');
      var scale = (parts[1] || '').length - Number(text[1] || 0);
      var digits = BigInt(parts.join(''));
      return scale >= 0 ? [digits, 10n ** BigInt(scale)] : [digits * 10n ** BigInt(-scale), 1n];
    }
    function rounded(n, d) {
      if (n < 0n || d <= 0n) throw new RangeError('housing_cent_ratio');
      return (2n * n + d) / (2n * d);
    }
    function safe(n) {
      var result = Number(n);
      if (!Number.isSafeInteger(result) || result < 0) throw new RangeError('housing_cent_range');
      return result;
    }
    finite(price, 1, Number.MAX_SAFE_INTEGER / 100, 'price');
    finite(advancePercent, 0, 99, 'advance');
    finite(buyoutPercent, 0, 99, 'buyout');
    finite(annualRate, 0, 1000, 'annual_rate');
    finite(vatPercent, 0, 100, 'VAT');
    finite(term, 1, 120, 'term');
    if (!Number.isInteger(price) || !Number.isInteger(term) || !['annuity', 'diff'].includes(mode)) throw new RangeError('housing_cent_context');
    var priceCents = BigInt(price) * 100n;
    var advanceRatio = decimal(advancePercent), buyoutRatio = decimal(buyoutPercent);
    var advanceCents = rounded(priceCents * advanceRatio[0], 100n * advanceRatio[1]);
    var buyoutCents = rounded(priceCents * buyoutRatio[0], 100n * buyoutRatio[1]);
    var financedCents = priceCents - advanceCents - buyoutCents;
    if (financedCents < 0n) throw new RangeError('housing_cent_principal');
    var rate = decimal(annualRate), vat = decimal(vatPercent);
    var vatDen = 100n * vat[1], vatNum = vatDen + vat[0];
    var numerator = rate[0] * vatNum, denominator = rate[1] * vat[1] * 120000n;
    var x = numerator, y = denominator;
    while (y) { var remainder = x % y; x = y; y = remainder; }
    if (x) { numerator /= x; denominator /= x; }
    var count = BigInt(term), ordinaryPayment;
    if (numerator) {
      var q = (denominator + numerator) ** count, p = denominator ** count;
      ordinaryPayment = rounded(financedCents * numerator * q, denominator * (q - p));
    } else ordinaryPayment = rounded(financedCents, count);
    var balance = financedCents, payments = 0n, interestTotal = 0n, rewardNetTotal = 0n, vatTotal = 0n;
    var rows = [];
    for (var month = 1; month <= term; month++) {
      var interest = rounded(balance * numerator, denominator);
      var principal;
      if (mode === 'diff') {
        principal = rounded(financedCents * BigInt(month), count) - rounded(financedCents * BigInt(month - 1), count);
      } else principal = ordinaryPayment > interest ? ordinaryPayment - interest : 0n;
      if (month === term || principal > balance) principal = balance;
      var payment = principal + interest;
      var rewardNet = rounded(interest * vatDen, vatNum), rewardVat = interest - rewardNet;
      balance -= principal;
      rows.push({month: month, payment: safe(payment) / 100, principal: safe(principal) / 100,
        interest: safe(interest) / 100, remaining: safe(balance) / 100,
        rewardNoVat: safe(rewardNet) / 100, rewardVat: safe(rewardVat) / 100,
        cents: {payment: safe(payment), principal: safe(principal), interest: safe(interest), remaining: safe(balance), rewardNoVat: safe(rewardNet), rewardVat: safe(rewardVat)}});
      payments += payment; interestTotal += interest; rewardNetTotal += rewardNet; vatTotal += rewardVat;
    }
    if (balance !== 0n) throw new RangeError('housing_cent_unclosed');
    return {mode: mode, rows: rows, price: safe(priceCents) / 100, advanceAmount: safe(advanceCents) / 100,
      buyoutCost: safe(buyoutCents) / 100, financedAmount: safe(financedCents) / 100,
      monthly: rows[0].payment, monthlyLast: rows[rows.length - 1].payment,
      installmentsTotal: safe(payments) / 100, interestTotal: safe(interestTotal) / 100,
      principalTotal: safe(financedCents) / 100, rewardNoVatTotal: safe(rewardNetTotal) / 100,
      rewardVatTotal: safe(vatTotal) / 100, total: safe(advanceCents + payments + buyoutCents) / 100,
      cents: {price: safe(priceCents), advance: safe(advanceCents), buyout: safe(buyoutCents), financed: safe(financedCents),
        installments: safe(payments), interest: safe(interestTotal), rewardNet: safe(rewardNetTotal), VAT: safe(vatTotal), total: safe(advanceCents + payments + buyoutCents)}};
  }

  function updateCalculator() {
    var priceSlider = byId('priceSlider');
    var advanceSlider = byId('advanceSlider');
    var termSlider = byId('termSlider');
    if (!priceSlider || !advanceSlider || !termSlider) return;

    var price = parseInt(priceSlider.value, 10) || 100000;
    var advancePercent = parseInt(advanceSlider.value, 10) || 20;
    var term = parseInt(termSlider.value, 10) || 60;
    var currency = LF_CALC_STATE.currency;

    var cfg = getCalcConfig();
    var buyoutPercent = clampPercent(cfg.buyoutPercent, 0, 99, 1);
    var rateVatPercent = getRateVatPercent(LF_CALC_STATE.clientType);

    var baseAnnualRate = getAnnualRate(term, LF_CALC_STATE.clientType, currency);
    var annuityLedger = settleHousingCents(price, advancePercent, term, baseAnnualRate, rateVatPercent, buyoutPercent, 'annuity');
    var diffLedger = settleHousingCents(price, advancePercent, term, baseAnnualRate, rateVatPercent, buyoutPercent, 'diff');
    var advanceAmount = annuityLedger.advanceAmount;
    var buyoutCost = annuityLedger.buyoutCost;
    var financedAmount = annuityLedger.financedAmount;
    var monthlyRate = baseAnnualRate * (1 + rateVatPercent / 100) / 1200;
    var annuityPayment = annuityLedger.monthly;
    var totalPaymentAnnuity = annuityLedger.total;
    var principalPayment = financedAmount / term;
    var diffFirstPayment = diffLedger.monthly;
    var diffLastPayment = diffLedger.monthlyLast;
    var totalPaymentDiff = diffLedger.total;
    var selectedLedger = LF_ACTIVE_PAYMENT_MODE === 'annuity' ? annuityLedger : diffLedger;
    var selectedTotalPayment = selectedLedger.total;
    var selectedFinancingCost = Math.max(0, selectedTotalPayment - price);
    var yearlyOverpaymentPercent = (term > 0 && price > 0)
      ? (selectedFinancingCost * 12 / term / price * 100)
      : 0;

    if (exists('priceValueCalc')) byId('priceValueCalc').textContent = formatNumber(price, 0) + ' ' + currency;
    if (exists('advanceValueCalc')) byId('advanceValueCalc').textContent = advancePercent + '%';
    if (exists('termValueCalc')) byId('termValueCalc').textContent = term + ' мес.';

    if (exists('annuityResult')) byId('annuityResult').textContent = formatNumber(Math.round(annuityPayment), 0) + ' ' + currency;
    if (exists('annuityFirst')) byId('annuityFirst').textContent = formatNumber(Math.round(annuityPayment), 0) + ' ' + currency;
    if (exists('annuityLast')) byId('annuityLast').textContent = formatNumber(Math.round(annuityLedger.monthlyLast), 0) + ' ' + currency;
    if (exists('diffResult')) byId('diffResult').textContent = formatNumber(Math.round(diffFirstPayment), 0) + ' ' + currency;
    if (exists('diffFirst')) byId('diffFirst').textContent = formatNumber(Math.round(diffFirstPayment), 0) + ' ' + currency;
    if (exists('diffLast')) byId('diffLast').textContent = formatNumber(Math.round(diffLastPayment), 0) + ' ' + currency;

    if (exists('lfCalcAssetValue')) byId('lfCalcAssetValue').textContent = formatNumber(Math.round(price), 0) + ' ' + currency;
    if (exists('financedAmountCalc')) byId('financedAmountCalc').textContent = formatNumber(Math.round(financedAmount), 0) + ' ' + currency;
    if (exists('totalPaymentCalc')) byId('totalPaymentCalc').textContent = formatNumber(yearlyOverpaymentPercent, 1) + '% за год';
    if (exists('vatCreditCalc')) {
      var vatNote = byId('vatCreditCalc');
      var vatCredit = selectedLedger.rewardVatTotal;
      vatNote.textContent = 'НДС к зачету: ' + formatNumber(Math.round(vatCredit), 0) + ' ' + currency;
      vatNote.style.display = 'block';
    }
    if (exists('overpaymentCalc')) byId('overpaymentCalc').textContent = formatNumber(Math.round(selectedFinancingCost), 0) + ' ' + currency;
    if (exists('priceInput')) byId('priceInput').value = price;
    if (exists('advanceInput')) byId('advanceInput').value = advancePercent;
    if (exists('termInput')) byId('termInput').value = term;

    var scheduleData = {
      term: term,
      currency: currency,
      price: price,
      advancePercent: advancePercent,
      financedAmount: financedAmount,
      monthlyRate: monthlyRate,
      annuityPayment: annuityPayment,
      principalPayment: principalPayment,
      advanceAmount: advanceAmount,
      buyoutCost: buyoutCost,
      totalPayment: selectedTotalPayment,
      rateVatPercent: rateVatPercent
    };
    scheduleData.totalPayment = totalPaymentAnnuity;
    scheduleData.centLedger = annuityLedger;
    renderSchedule('annuity', scheduleData);
    scheduleData.totalPayment = totalPaymentDiff;
    scheduleData.centLedger = diffLedger;
    renderSchedule('diff', scheduleData);

    updateSliderFill('priceSlider', 'priceFill');
    updateSliderFill('advanceSlider', 'advanceFill');
    updateSliderFill('termSlider', 'termFill');
    syncCalcScenarioState();
  }

  function setActivePaymentMode(mode) {
    LF_ACTIVE_PAYMENT_MODE = mode === 'annuity' ? 'annuity' : 'diff';
    var cards = document.querySelectorAll('#leasing-fl-page .lf-calc-result-card[data-payment-mode]');
    for (var i = 0; i < cards.length; i++) {
      var active = cards[i].getAttribute('data-payment-mode') === LF_ACTIVE_PAYMENT_MODE;
      cards[i].classList.toggle('active', active);
      cards[i].setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    var toggles = document.querySelectorAll('#leasing-fl-page .lf-calc-mode-btn[data-payment-mode]');
    for (var j = 0; j < toggles.length; j++) {
      var isActive = toggles[j].getAttribute('data-payment-mode') === LF_ACTIVE_PAYMENT_MODE;
      toggles[j].classList.toggle('active', isActive);
      toggles[j].setAttribute('aria-pressed', isActive ? 'true' : 'false');
    }
    updateCalculator();
  }

  function bindPaymentModeControls() {
    var controls = document.querySelectorAll('#leasing-fl-page .lf-calc-result-card[data-payment-mode], #leasing-fl-page .lf-calc-mode-btn[data-payment-mode]');
    for (var i = 0; i < controls.length; i++) {
      controls[i].addEventListener('click', function () {
        setActivePaymentMode(this.getAttribute('data-payment-mode'));
        updateCalcSubmitCta();
      });
      controls[i].addEventListener('keydown', function (e) {
        if (e.target !== this) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setActivePaymentMode(this.getAttribute('data-payment-mode'));
          updateCalcSubmitCta();
        }
      });
    }
  }

  function normalizeCalcActionButtons() {
    var wraps = document.querySelectorAll(
      '#leasing-fl-page #calculator-section .lf-actions,' +
      '#leasing-fl-page #calculator-section .hero-buttons,' +
      '#leasing-fl-page #calculator-section .calculator-action,' +
      '#leasing-fl-page #calculator-section .lf-cta .lf-actions'
    );
    for (var i = 0; i < wraps.length; i++) {
      var links = wraps[i].querySelectorAll('a.lf-btn');
      if (!links.length) links = wraps[i].querySelectorAll('a,button');
      if (links.length < 2) continue;

      var discuss = links[0];
      if (discuss.getAttribute('href') !== '#contactLeadName') {
        discuss.classList.remove('lf-btn-outline', 'btn-secondary', 'calculator-button');
        discuss.classList.add('lf-btn-primary', 'b24-form-click-btn', 'lf-openline-trigger');
        discuss.setAttribute('data-b24-form', B24_CLICK_FORM_CODE);
        discuss.setAttribute('data-lf-calc-openline', '1');
        discuss.innerHTML = '<i class="fas fa-paper-plane"></i> Обсудить сделку';
        if (discuss.tagName === 'A') discuss.setAttribute('href', 'javascript:void(0)');
      }

      var calc = links[1];
      calc.classList.remove('lf-btn-primary', 'b24-form-click-btn', 'lf-openline-trigger', 'btn-primary', 'calculator-button');
      calc.classList.add('lf-btn-outline');
      calc.setAttribute('href', '#calculator-section');
      calc.innerHTML = '<i class="fas fa-calculator"></i> Рассчитать';
    }
  }

  function normalizeHeroButtons() {
    var heroWraps = document.querySelectorAll(
      '#leasing-fl-page .hero-buttons,' +
      '#leasing-fl-page .bl-hero-buttons,' +
      '#leasing-fl-page .lf-hero-actions,' +
      '#leasing-fl-page .lf-actions'
    );
    for (var i = 0; i < heroWraps.length; i++) {
      var wrap = heroWraps[i];
      var primary = wrap.querySelector('a.btn-primary, a.lf-btn-primary, button.b24-form-click-btn, a:first-child, button:first-child');
      var secondary = wrap.querySelector('a.btn-secondary, a.lf-btn-outline, a:last-child, button:last-child');
      if (!primary || !secondary) continue;

      if (primary.getAttribute('href') !== '#contactLeadName') {
        primary.classList.remove('btn-secondary', 'lf-btn-outline');
        primary.classList.add('lf-btn-primary', 'b24-form-click-btn', 'lf-openline-trigger');
        primary.setAttribute('data-b24-form', B24_CLICK_FORM_CODE);
        primary.setAttribute('data-lf-calc-openline', '1');
        if (primary.tagName === 'A') primary.setAttribute('href', 'javascript:void(0)');
        primary.innerHTML = '<i class="fas fa-paper-plane"></i> Обсудить сделку';
      }

      secondary.classList.remove('btn-primary', 'lf-btn-primary', 'b24-form-click-btn', 'lf-openline-trigger');
      secondary.classList.add('lf-btn', 'lf-btn-outline');
      secondary.setAttribute('href', '#calculator-section');
      secondary.innerHTML = '<i class="fas fa-calculator"></i> Рассчитать';
    }
  }

  function switchCategory(scope, category) {
    if (!scope) return;

    var tabs = scope.querySelectorAll('.lf-tab-btn[data-category]');
    var cards = scope.querySelectorAll('.cards-category');
    var targetId = category === 'all' ? 'all-cards' : category + '-cards';

    for (var i = 0; i < tabs.length; i++) tabs[i].classList.remove('active');
    for (var j = 0; j < cards.length; j++) cards[j].classList.remove('active');

    var activeTab = scope.querySelector('.lf-tab-btn[data-category="' + category + '"]');
    var activeCards = scope.querySelector('#' + targetId) || byId(targetId);

    if (activeTab) activeTab.classList.add('active');
    if (activeCards) activeCards.classList.add('active');
  }

  function initTabs() {
    var tabGroups = document.querySelectorAll('#leasing-fl-page .lf-catalog-tabs');
    if (!tabGroups.length) return;

    for (var i = 0; i < tabGroups.length; i++) {
      (function (group) {
        var tabs = group.querySelectorAll('.lf-tab-btn[data-category]');
        var scope = findSection(group) || group.parentNode;
        if (!tabs.length || !scope) return;

        for (var j = 0; j < tabs.length; j++) {
          tabs[j].addEventListener('click', function (e) {
            e.preventDefault();
            var category = this.getAttribute('data-category') || '';
            switchCategory(scope, category);
            trackMetric('catalog_tab_click', { category: category });
          });
        }

        var activeTab = group.querySelector('.lf-tab-btn.active[data-category]');
        var firstCategory = activeTab ? activeTab.getAttribute('data-category') : (tabs[0].getAttribute('data-category') || '');
        if (firstCategory) switchCategory(scope, firstCategory);
      })(tabGroups[i]);
    }
  }

  function initExampleTabs() {
    var tabs = document.querySelectorAll('#leasing-fl-page .lf-example-tab-btn[data-example]');
    var panes = document.querySelectorAll('#leasing-fl-page .lf-example-pane');
    if (!tabs.length || !panes.length) return;

    function activate(id) {
      for (var i = 0; i < tabs.length; i++) tabs[i].classList.remove('active');
      for (var j = 0; j < panes.length; j++) panes[j].classList.remove('active');

      var activeTab = document.querySelector('#leasing-fl-page .lf-example-tab-btn[data-example="' + id + '"]');
      var activePane = byId(id);
      if (activeTab) activeTab.classList.add('active');
      if (activePane) activePane.classList.add('active');
    }

    for (var k = 0; k < tabs.length; k++) {
      tabs[k].addEventListener('click', function () {
        var exampleId = this.getAttribute('data-example') || '';
        activate(exampleId);
        trackMetric('example_tab_click', { example_id: exampleId });
      });
    }

    activate(tabs[0].getAttribute('data-example') || '');
  }

  function initCurrentDateBadge() {
    var monthEl = byId('lfCurrentMonth');
    var yearEl = byId('lfCurrentYear');
    if (!monthEl || !yearEl) return;

    var months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    var now = new Date();
    monthEl.textContent = months[now.getMonth()];
    yearEl.textContent = String(now.getFullYear());
  }

  function initNameSuggestions() {
    var list = byId('lfNameSuggestions');
    if (!list) {
      list = document.createElement('datalist');
      list.id = 'lfNameSuggestions';
      document.body.appendChild(list);
    }
    var ids = ['calcLeadName', 'contactLeadName', 'lfScheduleName'];

    function bind(input) {
      if (!input) return;
      input.setAttribute('list', 'lfNameSuggestions');

      function render() {
        var qRaw = String(input.value || '');
        var q = normalize(qRaw);
        var qLat = toLatin(qRaw);
        var prefersLatin = hasLatin(qRaw) && !hasCyrillic(qRaw);
        list.innerHTML = '';
        var found = [];
        for (var i = 0; i < NAME_ENTRIES.length; i++) {
          var item = NAME_ENTRIES[i];
          if (!q || item.ruNorm.indexOf(q) === 0 || item.latNorm.indexOf(q) === 0 || item.latNorm.indexOf(qLat) === 0) {
            found.push(prefersLatin ? item.lat : item.ru);
          }
        }
        found = found.slice(0, 12);
        for (var j = 0; j < found.length; j++) {
          var o = document.createElement('option');
          o.value = found[j];
          list.appendChild(o);
        }
      }

      input.addEventListener('input', render);
      input.addEventListener('focus', render);
    }

    for (var i = 0; i < ids.length; i++) bind(byId(ids[i]));
  }

  function initEmailSuggestions() {
    var list = byId('lfEmailSuggestions');
    if (!list) {
      list = document.createElement('datalist');
      list.id = 'lfEmailSuggestions';
      document.body.appendChild(list);
    }

    var ids = ['calcLeadEmail', 'contactLeadEmail'];

    function bind(input) {
      if (!input) return;
      input.setAttribute('list', 'lfEmailSuggestions');

      function render() {
        var value = String(input.value || '').trim().toLowerCase();
        list.innerHTML = '';
        if (!value) return;

        var parts = value.split('@');
        var local = parts[0] || '';
        var domainPart = parts[1] || '';
        if (!local) return;

        for (var i = 0; i < EMAIL_DOMAINS.length; i++) {
          var domain = EMAIL_DOMAINS[i];
          if (!domainPart || domain.indexOf(domainPart) === 0) {
            var o = document.createElement('option');
            o.value = local + '@' + domain;
            list.appendChild(o);
          }
        }
      }

      input.addEventListener('input', render);
      input.addEventListener('focus', render);
    }

    for (var i = 0; i < ids.length; i++) bind(byId(ids[i]));
  }

  function maskPhone(value) {
    var digits = String(value || '').replace(/\D/g, '');
    if (digits.indexOf('375') === 0) digits = digits.slice(3);
    while (digits.length > 9 && digits.indexOf('375') === 0) digits = digits.slice(3);
    digits = digits.slice(0, 9);

    var out = '+375';
    if (digits.length > 0) out += ' (' + digits.slice(0, 2);
    if (digits.length >= 2) out += ')';
    if (digits.length > 2) out += ' ' + digits.slice(2, 5);
    if (digits.length > 5) out += '-' + digits.slice(5, 7);
    if (digits.length > 7) out += '-' + digits.slice(7, 9);
    return out;
  }

  function initPhoneMask() {
    var phones = ['calcLeadPhone', 'contactLeadPhone', 'lfFaqPhone'];
    for (var i = 0; i < phones.length; i++) {
      var phone = byId(phones[i]);
      if (!phone) continue;

      phone.addEventListener('focus', function () {
        if (!this.value) this.value = '+375';
      });
      phone.addEventListener('input', function () {
        this.value = maskPhone(this.value);
      });
      phone.addEventListener('blur', function () {
        if (this.value === '+375') this.value = '';
      });
    }
  }

  function collectCalcSnapshot() {
    var price = parseInt((byId('priceSlider') || {}).value || '100000', 10);
    var advancePercent = parseInt((byId('advanceSlider') || {}).value || '20', 10);
    var term = parseInt((byId('termSlider') || {}).value || '60', 10);
    var longTermRequested = !!((byId('lfLongTermToggle') || {}).checked);
    var currency = LF_CALC_STATE.currency || 'BYN';
    var cfg = getCalcConfig();
    var buyoutPercent = clampPercent(cfg.buyoutPercent, 0, 99, 1);
    var rateVatPercent = getRateVatPercent(LF_CALC_STATE.clientType);
    var ledger = settleHousingCents(price, advancePercent, term,
      getAnnualRate(term, LF_CALC_STATE.clientType, currency), rateVatPercent, buyoutPercent,
      LF_ACTIVE_PAYMENT_MODE === 'annuity' ? 'annuity' : 'diff');
    var advanceAmount = ledger.advanceAmount;
    var buyoutCost = ledger.buyoutCost;
    var financedAmount = ledger.financedAmount;
    var monthly = ledger.monthly;
    var monthlyLast = ledger.monthlyLast;
    var total = ledger.total;

    return {
      price: price,
      advancePercent: advancePercent,
      term: term,
      longTermRequested: longTermRequested,
      currency: currency,
      advanceAmount: advanceAmount,
      buyoutCost: buyoutCost,
      financedAmount: financedAmount,
      monthly: monthly,
      monthlyLast: monthlyLast,
      total: total
    };
  }

  function getCalcClientTypeLabel() {
    return LF_CALC_STATE.clientType === 'legal' ? 'Юр. лица и ИП' : 'Физ. лица';
  }

  function getActiveCalcCategoryData() {
    var active = document.querySelector('#leasing-types .lf-tab-btn.active[data-category]');
    if (!active) return { key: '', label: '', actionLabel: '' };
    return {
      key: (active.getAttribute('data-category') || '').trim(),
      label: (active.getAttribute('data-label') || active.textContent || '').replace(/\s+/g, ' ').trim(),
      actionLabel: (active.getAttribute('data-action-label') || '').trim()
    };
  }

  function getActiveCalcScenarioData() {
    var active = document.querySelector('#lfCalcScenarios .lf-calc-scenario.active[data-scenario]');
    if (!active) return { key: '', label: '' };
    return {
      key: (active.getAttribute('data-scenario') || '').trim(),
      label: (active.getAttribute('data-label') || active.textContent || '').replace(/\s+/g, ' ').trim()
    };
  }

  function syncCalcScenarioState() {
    var wrap = byId('lfCalcScenarios');
    if (!wrap) return;
    var buttons = wrap.querySelectorAll('.lf-calc-scenario[data-scenario]:not(.is-hidden)');
    if (!buttons.length) return;

    var snapshot = collectCalcSnapshot();
    var matched = null;

    for (var i = 0; i < buttons.length; i++) {
      var price = parseInt(buttons[i].getAttribute('data-price') || '', 10);
      var advance = parseInt(buttons[i].getAttribute('data-advance') || '', 10);
      var term = parseInt(buttons[i].getAttribute('data-term') || '', 10);
      var currency = (buttons[i].getAttribute('data-currency') || LF_CALC_STATE.currency || 'BYN').trim().toUpperCase();
      var paymentMode = (buttons[i].getAttribute('data-payment-mode') || 'diff').trim();

      if (price === Math.round(snapshot.price) &&
          advance === Math.round(snapshot.advancePercent) &&
          term === Math.round(snapshot.term) &&
          currency === String(snapshot.currency || 'BYN').toUpperCase() &&
          paymentMode === LF_ACTIVE_PAYMENT_MODE) {
        matched = buttons[i];
        break;
      }
    }

    for (var j = 0; j < buttons.length; j++) {
      var active = matched ? buttons[j] === matched : false;
      buttons[j].classList.toggle('active', active);
      buttons[j].setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    wrap.setAttribute('data-selected', matched ? (matched.getAttribute('data-scenario') || '') : '');
  }

  function captureCalcScenarioInputSignature() {
    var values = [buildAdaptiveScenarioKey(buildCalcScenarioContext()), LF_ACTIVE_PAYMENT_MODE || ''];
    var ids = ['priceSlider', 'priceInput', 'advanceSlider', 'advanceInput', 'termSlider', 'termInput'];
    for (var i = 0; i < ids.length; i++) {
      var field = byId(ids[i]);
      values.push(field ? String(field.value) : null);
    }
    var longTerm = byId('lfLongTermToggle');
    var scenarios = byId('lfCalcScenarios');
    values.push(longTerm ? !!longTerm.checked : null);
    var selected = scenarios ? scenarios.querySelector('.lf-calc-scenario.active[data-scenario]') : null;
    values.push(selected ? selected.getAttribute('data-scenario') || '' : '');
    return JSON.stringify(values);
  }

  function fetchAdaptiveCalcScenarios(force) {
    var wrap = byId('lfCalcScenarios');
    if (!wrap || !SCENARIO_URL) return Promise.resolve(false);
    captureAdaptiveScenarioDefaults(wrap);

    var requestToken = ++LF_ADAPTIVE_SCENARIO_STATE.requestToken;
    var ctx = buildCalcScenarioContext();
    if (!ctx.page_key || !ctx.client_type || !ctx.currency) return Promise.resolve(false);

    var cacheKey = buildAdaptiveScenarioKey(ctx);
    if (!force && LF_ADAPTIVE_SCENARIO_STATE.cache[cacheKey]) {
      wrap.innerHTML = LF_ADAPTIVE_SCENARIO_STATE.cache[cacheKey];
      initCalcScenarios(true);
      return Promise.resolve(true);
    }

    var inputSignature = captureCalcScenarioInputSignature();
    var params = new URLSearchParams();
    params.append('action', 'top');
    params.append('page_key', ctx.page_key);
    params.append('client_type', ctx.client_type);
    params.append('currency', ctx.currency);
    params.append('category_key', ctx.category_key || '');
    params.append('limit', '4');

    return fetch(SCENARIO_URL + '?' + params.toString(), { credentials: 'same-origin' })
      .then(function (resp) { return resp.json(); })
      .then(function (data) {
        if (requestToken !== LF_ADAPTIVE_SCENARIO_STATE.requestToken) return false;
        if (byId('lfCalcScenarios') !== wrap || buildAdaptiveScenarioKey(buildCalcScenarioContext()) !== cacheKey) return false;
        var preserveCurrentInputs = captureCalcScenarioInputSignature() !== inputSignature;
        if (!data || !data.ok || !data.items || !data.items.length) return false;
        var html = buildMergedAdaptiveScenarioHtml(data.items, ctx);
        LF_ADAPTIVE_SCENARIO_STATE.cache[cacheKey] = html;
        wrap.innerHTML = html;
        initCalcScenarios(true, preserveCurrentInputs);
        return true;
      })
      .catch(function () {
        return false;
      });
  }

  function resolveCalcActionLabel() {
    var category = getActiveCalcCategoryData();
    if (category.actionLabel) return category.actionLabel;
    var source = (category.label || getActiveCalcScenarioData().label || '').toLowerCase();
    if (!source) return 'Отправить расчет в отдел продаж';
    if (source.indexOf('авто') > -1 || source.indexOf('транспорт') > -1 || source.indexOf('груз') > -1 || source.indexOf('полуприцеп') > -1) return 'Получить расчет по транспорту';
    if (source.indexOf('недвиж') > -1 || source.indexOf('квартир') > -1 || source.indexOf('дом') > -1 || source.indexOf('апартамент') > -1) return 'Получить расчет по недвижимости';
    if (source.indexOf('оборуд') > -1 || source.indexOf('вентиля') > -1 || source.indexOf('энерг') > -1 || source.indexOf('офис') > -1 || source.indexOf('склад') > -1) return 'Получить расчет по оборудованию';
    return 'Получить расчет по сделке';
  }

  function updateCalcSubmitCta() {
    var submit = byId('calcLeadSubmit');
    if (!submit) return;
    submit.innerHTML = '<i class="fas fa-paper-plane"></i> ' + resolveCalcActionLabel();
  }

  function syncCalcScenarioPriceRange(wrap, currency) {
    var slider = byId('priceSlider');
    var input = byId('priceInput');
    if (!slider || !input) return;
    var base = slider.getAttribute('data-lf-base-price-max');
    if (base === null) {
      base = slider.getAttribute('max');
      slider.setAttribute('data-lf-base-price-max', base || '');
    }
    var max = parseInt(base || '', 10);
    if (!Number.isSafeInteger(max) || max <= 0) return;
    var ctx = buildCalcScenarioContext();
    var currentCurrency = String(currency || ctx.currency || 'BYN').trim().toUpperCase();
    var defaults = getDefaultAdaptiveScenarioItems(ctx);
    for (var i = 0; i < defaults.length; i++) {
      var amount = Number(defaults[i].price);
      if (String(defaults[i].currency || currentCurrency).toUpperCase() === currentCurrency && Number.isSafeInteger(amount) && amount > max) max = amount;
    }
    var buttons = wrap.querySelectorAll('.lf-calc-scenario[data-scenario]:not(.is-hidden)');
    for (var j = 0; j < buttons.length; j++) {
      var client = (buttons[j].getAttribute('data-client-type') || '').trim();
      var curr = (buttons[j].getAttribute('data-currency') || currentCurrency).trim().toUpperCase();
      var price = Number(buttons[j].getAttribute('data-price'));
      if ((!client || client === ctx.client_type) && curr === currentCurrency && Number.isSafeInteger(price) && price > max) max = price;
    }
    slider.max = String(max);
    input.max = String(max);
    var row = slider.closest('.lf-slider-row');
    var limits = row && row.querySelectorAll('.lf-slider-limits span');
    if (limits && limits.length === 2) limits[1].textContent = formatNumber(max, 0);
  }

  function activateCalcScenario(button, source) {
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
    var term = parseInt(button.getAttribute('data-term') || '', 10);
    var currency = (button.getAttribute('data-currency') || '').trim();
    var paymentMode = (button.getAttribute('data-payment-mode') || '').trim();

    syncCalcScenarioPriceRange(wrap, currency);
    if (!isNaN(price) && exists('priceSlider')) byId('priceSlider').value = String(price);
    if (!isNaN(advance) && exists('advanceSlider')) byId('advanceSlider').value = String(advance);
    if (!isNaN(term) && term > 60 && term <= 120) {
      var scenarioLongTerm = byId('lfLongTermToggle');
      if (scenarioLongTerm && !scenarioLongTerm.checked) {
        scenarioLongTerm.checked = true;
        scenarioLongTerm.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
    if (!isNaN(term) && exists('termSlider')) byId('termSlider').value = String(term);

    if (currency) {
      var radios = document.querySelectorAll('#leasing-fl-page input[name="lfCalcCurrency"]');
      for (var r = 0; r < radios.length; r++) {
        if (radios[r].value !== currency) continue;
        if (radios[r].disabled) break;
        radios[r].checked = true;
        LF_CALC_STATE.currency = currency;
        break;
      }
    }

    if (paymentMode) setActivePaymentMode(paymentMode);
    else updateCalculator();

    updateCalcSubmitCta();
    trackMetric('calc_scenario_select', {
      source: source || 'scenario_click',
      client_type: LF_CALC_STATE.clientType,
      calc_category: getActiveCalcCategoryData().key || '',
      calc_scenario: button.getAttribute('data-scenario') || '',
      currency: LF_CALC_STATE.currency
    });
    if (source !== 'scenario_init') {
      postScenarioMetric('calc_scenario_select', {
        page_key: getCalcPageKey(),
        client_type: LF_CALC_STATE.clientType,
        currency: (button.getAttribute('data-currency') || LF_CALC_STATE.currency || 'BYN'),
        category_key: getActiveCalcCategoryData().key || '',
        scenario_key: button.getAttribute('data-scenario') || '',
        scenario_label: button.getAttribute('data-label') || '',
        price: parseInt(button.getAttribute('data-price') || '0', 10),
        advance_percent: parseInt(button.getAttribute('data-advance') || '0', 10),
        term: parseInt(button.getAttribute('data-term') || '0', 10),
        payment_mode: button.getAttribute('data-payment-mode') || LF_ACTIVE_PAYMENT_MODE
      });
    }
  }

  function initCalcScenarios(skipAdaptiveFetch, preserveCurrentInputs) {
    var wrap = byId('lfCalcScenarios');
    if (!wrap) {
      updateCalcSubmitCta();
      return;
    }
    captureAdaptiveScenarioDefaults(wrap);
    if (!wrap.__lfBound) {
      wrap.__lfBound = true;
      wrap.addEventListener('click', function (e) {
        var button = e.target && e.target.closest ? e.target.closest('.lf-calc-scenario[data-scenario]') : null;
        if (!button) return;
        activateCalcScenario(button, 'scenario_click');
      });
    }
    var buttons = wrap.querySelectorAll('.lf-calc-scenario[data-scenario]');
    var hasVisible = false;
    for (var i = 0; i < buttons.length; i++) {
      var matchesClientType = true;
      var matchesCurrency = true;
      var scenarioClientType = (buttons[i].getAttribute('data-client-type') || '').trim();
      var scenarioCurrency = (buttons[i].getAttribute('data-currency') || '').trim();
      if (scenarioClientType) matchesClientType = scenarioClientType === LF_CALC_STATE.clientType;
      if (scenarioCurrency) matchesCurrency = scenarioCurrency === LF_CALC_STATE.currency;
      var isVisible = matchesClientType && matchesCurrency;
      buttons[i].style.display = isVisible ? '' : 'none';
      buttons[i].classList.toggle('is-hidden', !isVisible);
      if (isVisible) hasVisible = true;
    }
    wrap.classList.toggle('is-empty', !hasVisible);

    var active = wrap.querySelector('.lf-calc-scenario.active[data-scenario]:not(.is-hidden)')
      || wrap.querySelector('.lf-calc-scenario[data-scenario]:not(.is-hidden)');
    if (active && !preserveCurrentInputs) {
      activateCalcScenario(active, 'scenario_init');
    } else {
      updateCalcSubmitCta();
    }
    syncCalcScenarioState();
    if (!skipAdaptiveFetch) fetchAdaptiveCalcScenarios(false);
  }
  window.LF_INIT_CALC_SCENARIOS = initCalcScenarios;

  function buildLeasebackCommentLines() {
    var legalTab = byId('lfCalcTabLegal');
    var physicalTab = byId('lfCalcTabPhysical');
    var assetTag = byId('lfLeasebackAssetTag');
    var acceptedForCalc = byId('lfLeasebackCalcPrice');
    if (!assetTag && !acceptedForCalc) return [];
    var receivedAmount = byId('financedAmountCalc');
    var totalPayment = byId('totalPaymentCalc');
    var vatCredit = byId('vatCreditCalc');

    var clientType = '';
    if (physicalTab && physicalTab.classList.contains('active')) {
      clientType = 'Физ. лица';
    } else if (legalTab && legalTab.classList.contains('active')) {
      clientType = 'Юр. лица и ИП';
    }

    var asset = ((assetTag || {}).textContent || '').trim();
    var accepted = ((acceptedForCalc || {}).textContent || '').trim();
    var received = ((receivedAmount || {}).textContent || '').trim();
    var total = ((totalPayment || {}).textContent || '').trim();
    var vat = ((vatCredit || {}).textContent || '').trim();

    var hasLeasebackData = !!(clientType || asset || accepted || received || total || vat);
    if (!hasLeasebackData) return [];

    var lines = [
      'Тип клиента: ' + (clientType || '-'),
      'Тип актива: ' + (asset || '-'),
      'К расчету принято: ' + (accepted || '-'),
      'Сколько денег можно получить: ' + (received || '-'),
      'Общая сумма выплат: ' + (total || '-')
    ];

    if (vat && !/^\s*НДС к зачету:\s*0\b/i.test(vat)) {
      lines.push(vat);
    }

    return lines;
  }

  function renderSchedule(type, data) {
    if (!data) return;

    var isDiff = type === 'diff';
    var ledger = data.centLedger;
    if (!ledger || ledger.mode !== type || ledger.rows.length !== data.term) throw new RangeError('housing_schedule_ledger_binding');
    var suffix = isDiff ? 'Diff' : 'Annuity';
    var body = byId('lfScheduleBody' + suffix);
    var summary = byId('lfScheduleSummary' + suffix);
    var title = byId('lfScheduleTitle' + suffix);
    if (!body || !summary || !title) return;

    function formatDate(date) {
      var d = String(date.getDate()).padStart(2, '0');
      var m = String(date.getMonth() + 1).padStart(2, '0');
      var y = date.getFullYear();
      return d + '.' + m + '.' + y;
    }

    function addMonths(source, months) {
      var d = new Date(source.getTime());
      var day = d.getDate();
      d.setMonth(d.getMonth() + months);
      if (d.getDate() < day) d.setDate(0);
      return d;
    }

    var term = parseInt(data.term, 10) || 0;
    var remaining = Number(data.financedAmount) || 0;
    var monthlyRate = Number(data.monthlyRate) || 0;
    var annuityPayment = Number(data.annuityPayment) || 0;
    var principalPayment = Number(data.principalPayment) || 0;
    var currency = data.currency || 'BYN';
    var rateVatPercent = Number(data.rateVatPercent || 0);
    var isDetailed = false;
    var table = body.closest ? body.closest('table') : null;
    if (table && table.classList && table.classList.contains('lf-schedule-table-xl')) isDetailed = true;
    var totalInterest = 0;
    var html = '';

    title.textContent = isDiff
      ? 'Примерный график (дифференцированный, ' + currency + ')'
      : 'Примерный график (аннуитет, ' + currency + ')';

    if (isDetailed) {
      var startDate = addMonths(new Date(), 1);
      var totalPaymentAll = 0;
      var totalVat = 0;
      var totalPrincipalNoVat = 0;
      var totalPrincipalVat = 0;
      var totalRewardNoVat = 0;
      var totalRewardVat = 0;

      html += '<tr class="lf-schedule-advance">' +
        '<td data-label="Наименование">Задаток (аванс)</td>' +
        '<td data-label="Дата">' + formatDate(startDate) + '</td>' +
        '<td data-label="Всего">' + formatNumber(data.advanceAmount || 0, 2) + ' ' + currency + '</td>' +
        '<td data-label="В т.ч. НДС">' + formatNumber(0, 2) + ' ' + currency + '</td>' +
        '<td data-label="Стоимость без НДС">' + formatNumber(0, 2) + ' ' + currency + '</td>' +
        '<td data-label="Стоимость НДС">' + formatNumber(0, 2) + ' ' + currency + '</td>' +
        '<td data-label="Вознаграждение без НДС">' + formatNumber(0, 2) + ' ' + currency + '</td>' +
        '<td data-label="Вознаграждение НДС">' + formatNumber(0, 2) + ' ' + currency + '</td>' +
      '</tr>';

      for (var m = 1; m <= term; m++) {
        var settledRow = ledger.rows[m - 1];
        var interestDetailed = settledRow.interest;
        var principalDetailed = settledRow.principal;
        var monthPaymentDetailed = settledRow.payment;
        remaining = settledRow.remaining;
        totalInterest += interestDetailed;

        var rewardNoVat = settledRow.rewardNoVat;
        var rewardVat = settledRow.rewardVat;

        totalPaymentAll += monthPaymentDetailed;
        totalVat += rewardVat;
        totalPrincipalNoVat += principalDetailed;
        totalRewardNoVat += rewardNoVat;
        totalRewardVat += rewardVat;

        html += '<tr>' +
          '<td data-label="Наименование">Платеж № ' + m + '</td>' +
          '<td data-label="Дата">' + formatDate(addMonths(startDate, m)) + '</td>' +
          '<td data-label="Всего">' + formatNumber(monthPaymentDetailed, 2) + ' ' + currency + '</td>' +
          '<td data-label="В т.ч. НДС">' + formatNumber(rewardVat, 2) + ' ' + currency + '</td>' +
          '<td data-label="Стоимость без НДС">' + formatNumber(principalDetailed, 2) + ' ' + currency + '</td>' +
          '<td data-label="Стоимость НДС">' + formatNumber(0, 2) + ' ' + currency + '</td>' +
          '<td data-label="Вознаграждение без НДС">' + formatNumber(rewardNoVat, 2) + ' ' + currency + '</td>' +
          '<td data-label="Вознаграждение НДС">' + formatNumber(rewardVat, 2) + ' ' + currency + '</td>' +
        '</tr>';
      }

      html += '<tr class="lf-schedule-buyout">' +
        '<td data-label="Наименование">Выкуп</td>' +
        '<td data-label="Дата">' + formatDate(addMonths(startDate, term + 1)) + '</td>' +
        '<td data-label="Всего">' + formatNumber(data.buyoutCost || 0, 2) + ' ' + currency + '</td>' +
        '<td data-label="В т.ч. НДС">' + formatNumber(0, 2) + ' ' + currency + '</td>' +
        '<td data-label="Стоимость без НДС">' + formatNumber(data.buyoutCost || 0, 2) + ' ' + currency + '</td>' +
        '<td data-label="Стоимость НДС">' + formatNumber(0, 2) + ' ' + currency + '</td>' +
        '<td data-label="Вознаграждение без НДС">' + formatNumber(0, 2) + ' ' + currency + '</td>' +
        '<td data-label="Вознаграждение НДС">' + formatNumber(0, 2) + ' ' + currency + '</td>' +
      '</tr>';

      totalPaymentAll = ledger.installmentsTotal;
      totalVat = ledger.rewardVatTotal;
      totalPrincipalNoVat = ledger.principalTotal;
      totalRewardNoVat = ledger.rewardNoVatTotal;
      totalRewardVat = ledger.rewardVatTotal;
      html += '<tr class="lf-schedule-total">' +
        '<td data-label="Наименование" colspan="2"><strong>ИТОГО</strong></td>' +
        '<td data-label="Всего"><strong>' + formatNumber((data.advanceAmount || 0) + totalPaymentAll + (data.buyoutCost || 0), 2) + ' ' + currency + '</strong></td>' +
        '<td data-label="В т.ч. НДС"><strong>' + formatNumber(totalVat, 2) + ' ' + currency + '</strong></td>' +
        '<td data-label="Стоимость без НДС"><strong>' + formatNumber(totalPrincipalNoVat + (data.buyoutCost || 0), 2) + ' ' + currency + '</strong></td>' +
        '<td data-label="Стоимость НДС"><strong>' + formatNumber(totalPrincipalVat, 2) + ' ' + currency + '</strong></td>' +
        '<td data-label="Вознаграждение без НДС"><strong>' + formatNumber(totalRewardNoVat, 2) + ' ' + currency + '</strong></td>' +
        '<td data-label="Вознаграждение НДС"><strong>' + formatNumber(totalRewardVat, 2) + ' ' + currency + '</strong></td>' +
      '</tr>';

      body.innerHTML = html;
      var overpaymentTotalDetailed = Math.max(0, ((data.totalPayment || 0) - (data.price || 0)));
      var overpaymentYearDetailed = term > 0 ? (overpaymentTotalDetailed * 12 / term) : 0;
      summary.textContent =
        'Стоимость имущества: ' + formatNumber(data.price || 0, 0) + ' ' + currency +
        ' • ' + ((byId('financedAmountCalc') && byId('financedAmountCalc').previousElementSibling && byId('financedAmountCalc').previousElementSibling.tagName === 'SPAN' && byId('financedAmountCalc').previousElementSibling.textContent.trim() === 'Сумма без аванса и выкупа') ? 'Сумма без аванса и выкупа' : 'Клиент получает') + ': ' + formatNumber(data.financedAmount || 0, 0) + ' ' + currency +
        ' • Выкуп: ' + formatNumber(data.buyoutCost || 0, 2) + ' ' + currency +
        ' • Сумма переплаты за год: ' + formatNumber(overpaymentYearDetailed, 0) + ' ' + currency +
        ' • Общая сумма переплаты за весь период: ' + formatNumber(overpaymentTotalDetailed, 0) + ' ' + currency;
      return;
    }

    for (var month = 1; month <= term; month++) {
      var settledSimpleRow = ledger.rows[month - 1];
      var interest = settledSimpleRow.interest;
      var principal = settledSimpleRow.principal;
      var monthPayment = settledSimpleRow.payment;
      remaining = settledSimpleRow.remaining;
      totalInterest += interest;

      html += '<tr>' +
        '<td data-label="Период">' + month + '</td>' +
        '<td data-label="Платеж">' + formatNumber(monthPayment, 2) + ' ' + currency + '</td>' +
        '<td data-label="Проценты">' + formatNumber(interest, 2) + ' ' + currency + '</td>' +
        '<td data-label="Остаток">' + formatNumber(remaining, 2) + ' ' + currency + '</td>' +
      '</tr>';
    }

    html += '<tr class="lf-schedule-buyout">' +
      '<td data-label="Период">Выкуп</td>' +
      '<td data-label="Платеж">' + formatNumber(data.buyoutCost || 0, 2) + ' ' + currency + '</td>' +
      '<td data-label="Проценты">0.00 ' + currency + '</td>' +
      '<td data-label="Остаток">0.00 ' + currency + '</td>' +
    '</tr>';

    body.innerHTML = html;
    summary.textContent = 'Аванс: ' + formatNumber(data.advanceAmount || 0, 2) + ' ' + currency +
      ' • Проценты: ' + formatNumber(totalInterest, 2) + ' ' + currency +
      ' • Общая сумма: ' + formatNumber(data.totalPayment || 0, 2) + ' ' + currency;
  }

  function buildLeaseData(price, advancePercent, term, annualRate, currency) {
    var amount = Number(price) || 0;
    var advance = Number(advancePercent) || 0;
    var months = parseInt(term, 10) || 0;
    var rate = Number(annualRate) || 0;
    var curr = currency || 'BYN';

    var cfg = getCalcConfig();
    var buyoutPercent = clampPercent(cfg.buyoutPercent, 0, 99, 1);
    var rateVatPercent = getRateVatPercent(LF_CALC_STATE.clientType);
    var advanceAmount = amount * (advance / 100);
    var buyoutCost = amount * (buyoutPercent / 100);
    var financedAmount = amount - advanceAmount - buyoutCost;
    var monthlyRate = (rate * (1 + rateVatPercent / 100)) / 12 / 100;
    var annuityPayment = 0;

    if (monthlyRate > 0 && months > 0) {
      annuityPayment = financedAmount * (monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
    } else {
      annuityPayment = financedAmount / Math.max(months, 1);
    }

    return {
      term: months,
      currency: curr,
      advanceAmount: advanceAmount,
      buyoutCost: buyoutCost,
      financedAmount: financedAmount,
      monthlyRate: monthlyRate,
      annuityPayment: annuityPayment,
      totalPayment: advanceAmount + annuityPayment * months + buyoutCost
    };
  }

  function renderExampleSchedule(wrap, data, exampleTitle) {
    if (!wrap || !data) return;
    var body = wrap.querySelector('tbody');
    var summary = wrap.querySelector('.lf-schedule-summary');
    var title = wrap.querySelector('.lf-schedule-title');
    if (!body || !summary || !title) return;

    var term = parseInt(data.term, 10) || 0;
    var remaining = Number(data.financedAmount) || 0;
    var monthlyRate = Number(data.monthlyRate) || 0;
    var annuityPayment = Number(data.annuityPayment) || 0;
    var currency = data.currency || 'BYN';
    var totalInterest = 0;
    var html = '';

    title.textContent = 'Примерный график (' + (exampleTitle || 'объект') + ', аннуитет, ' + currency + ')';

    for (var month = 1; month <= term; month++) {
      var interest = remaining * monthlyRate;
      var principal = annuityPayment - interest;
      if (month === term) principal = remaining;
      var monthPayment = principal + interest;
      remaining = Math.max(0, remaining - principal);
      totalInterest += interest;

      html += '<tr>' +
        '<td data-label="Период">' + month + '</td>' +
        '<td data-label="Платеж">' + formatNumber(monthPayment, 2) + ' ' + currency + '</td>' +
        '<td data-label="Проценты">' + formatNumber(interest, 2) + ' ' + currency + '</td>' +
        '<td data-label="Остаток">' + formatNumber(remaining, 2) + ' ' + currency + '</td>' +
      '</tr>';
    }

    html += '<tr class="lf-schedule-buyout">' +
      '<td data-label="Период">Выкуп</td>' +
      '<td data-label="Платеж">' + formatNumber(data.buyoutCost || 0, 2) + ' ' + currency + '</td>' +
      '<td data-label="Проценты">0.00 ' + currency + '</td>' +
      '<td data-label="Остаток">0.00 ' + currency + '</td>' +
    '</tr>';

    body.innerHTML = html;
    summary.textContent = 'Аванс: ' + formatNumber(data.advanceAmount || 0, 2) + ' ' + currency +
      ' • Проценты: ' + formatNumber(totalInterest, 2) + ' ' + currency +
      ' • Общая сумма: ' + formatNumber(data.totalPayment || 0, 2) + ' ' + currency;
  }

  function initExampleSchedules() {
    var cards = document.querySelectorAll('#leasing-fl-page .lf-example-card[data-example-price]');
    if (!cards.length) return;

    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var wrap = card.querySelector('.lf-example-schedule.lf-schedule-pop');
      if (!wrap) continue;
      var btn = wrap.querySelector('.lf-schedule-btn');
      var popover = wrap.querySelector('.lf-schedule-popover');
      if (btn && popover) {
        if (!popover.id) popover.id = 'lfExampleSchedulePopover' + (i + 1);
        btn.setAttribute('aria-controls', popover.id);
        btn.setAttribute('aria-expanded', 'false');
      }

      var data = buildLeaseData(
        parseFloat(card.getAttribute('data-example-price') || '0'),
        parseFloat(card.getAttribute('data-example-advance') || '0'),
        parseInt(card.getAttribute('data-example-term') || '0', 10),
        parseFloat(card.getAttribute('data-example-rate') || '0'),
        card.getAttribute('data-example-currency') || 'BYN'
      );
      renderExampleSchedule(wrap, data, card.getAttribute('data-example-title') || '');
    }
  }

  function initFaqAccordion() {
    var items = document.querySelectorAll('#leasing-fl-page .lf-faq-list .lf-faq-item');
    if (!items.length) return;

    for (var i = 0; i < items.length; i++) {
      items[i].addEventListener('toggle', function () {
        if (!this.open) return;
        var summary = this.querySelector('summary');
        trackMetric('faq_open', { question: safeString(summary ? summary.textContent : '', 140) });
        for (var j = 0; j < items.length; j++) {
          if (items[j] !== this) items[j].open = false;
        }
      });
    }
  }

  function setStatus(statusId, text, ok) {
    var status = byId(statusId);
    if (!status) return;
    status.className = 'lf-calc-status ' + (ok ? 'ok' : 'err');
    status.textContent = text || '';
  }

  function setLeadStatus(text, ok) {
    setStatus('calcLeadStatus', text, ok);
  }

  function setContactLeadStatus(text, ok) {
    setStatus('contactLeadStatus', text, ok);
  }

  function setFaqStatus(text, ok) {
    setStatus('lfFaqStatus', text, ok);
  }

  function setScheduleShareStatus(text, ok) {
    setStatus('lfScheduleShareStatus', text, ok);
  }

  function closeScheduleModalIfOpen() {
    var modal = byId('lfScheduleModal');
    if (!modal || !modal.classList.contains('open')) return;
    var closeBtn = byId('lfScheduleModalClose');
    if (closeBtn && typeof closeBtn.click === 'function') {
      closeBtn.click();
      return;
    }
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function showSuccessModal() {
    closeScheduleModalIfOpen();
    var modal = byId('lfSuccessModal');
    if (!modal) return;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function hideSuccessModal() {
    var modal = byId('lfSuccessModal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function buildLeadPayload(extra) {
    var opts = extra || {};
    var name = ((byId('calcLeadName') || {}).value || '').trim();
    var phone = ((byId('calcLeadPhone') || {}).value || '').trim();
    var email = ((byId('calcLeadEmail') || {}).value || '').trim();
    var comment = ((byId('calcLeadComment') || {}).value || '').trim();
    var calcConsentLink = byId('lf-calc-consent-link') || byId('lf-consent-link');
    var consentLink = ((calcConsentLink || {}).href || CONSENT_URL).trim();
    var betterOffer = !!opts.betterOffer;
    var competitorFileName = (opts.fileName || '').trim();
    var s = collectCalcSnapshot();
    var categoryData = getActiveCalcCategoryData();
    var scenarioData = getActiveCalcScenarioData();
    var leasebackLines = buildLeasebackCommentLines();

    var commentsParts = [
      TXT.commentsHeader,
      TXT.page + ': ' + (window.location.href || ''),
      'Тип клиента: ' + getCalcClientTypeLabel(),
      TXT.category + ': ' + (categoryData.label || 'Не выбрана'),
      'Сценарий: ' + (scenarioData.label || '-'),
      'График платежей: ' + (LF_ACTIVE_PAYMENT_MODE === 'annuity' ? 'Аннуитетный' : 'Дифференцированный'),
      '',
      TXT.price + ': ' + formatNumber(s.price, 0) + ' ' + s.currency,
      TXT.advance + ': ' + s.advancePercent + '% (' + formatNumber(s.advanceAmount, 2) + ' ' + s.currency + ')',
      'Срок: ' + s.term + ' мес.',
      'Опция расчета до 10 лет: ' + (s.longTermRequested ? 'Да' : 'Нет'),
      TXT.financed + ': ' + formatNumber(s.financedAmount, 2) + ' ' + s.currency,
      TXT.monthly + ': ' + formatNumber(s.monthly, 2) + (Math.round(s.monthly * 100) === Math.round(s.monthlyLast * 100) ? '' : ' — ' + formatNumber(s.monthlyLast, 2)) + ' ' + s.currency,
      TXT.total + ': ' + formatNumber(s.total, 2) + ' ' + s.currency,
      TXT.buyout + ': ' + formatNumber(s.buyoutCost, 2) + ' ' + s.currency,
      'Просьба улучшить условия: ' + (betterOffer ? 'Да' : 'Нет'),
      'Файл конкурента: ' + (competitorFileName || '-'),
      '',
      TXT.comment + ': ' + (comment || '-'),
      TXT.consent + ': ' + consentLink
    ];

    if (leasebackLines.length) {
      commentsParts.push('');
      commentsParts.push('Параметры возвратного лизинга:');
      Array.prototype.push.apply(commentsParts, leasebackLines);
    }

    var comments = commentsParts.join('\n');

    var params = new URLSearchParams();
    params.append('fields[TITLE]', TXT.leadTitle);
    params.append('fields[NAME]', name);
    params.append('fields[PHONE][0][VALUE]', phone);
    params.append('fields[PHONE][0][VALUE_TYPE]', 'WORK');
    if (email) {
      params.append('fields[EMAIL][0][VALUE]', email);
      params.append('fields[EMAIL][0][VALUE_TYPE]', 'WORK');
    }
    params.append('fields[SOURCE_ID]', 'WEB');
    params.append('fields[ASSIGNED_BY_ID]', ASSIGNED_BY_ID);
    params.append('fields[COMMENTS]', comments);
    if (betterOffer) params.append('lf_better_offer', 'Y');
    if (competitorFileName) params.append('lf_competitor_file_name', competitorFileName);
    return params;
  }

  function persistOpenlineContext() {
    var snapshot = collectCalcSnapshot();
    var categoryData = getActiveCalcCategoryData();
    var scenarioData = getActiveCalcScenarioData();
    var payload = {
      page: window.location.href || '',
      page_key: getCalcPageKey(),
      page_title: document.title || '',
      client_type: LF_CALC_STATE.clientType || 'physical',
      currency: snapshot.currency || 'BYN',
      payment_mode: LF_ACTIVE_PAYMENT_MODE || 'diff',
      category_key: categoryData.key || '',
      category_label: categoryData.label || '',
      scenario_key: scenarioData.key || '',
      scenario_label: scenarioData.label || '',
      price: snapshot.price || 0,
      advance_percent: snapshot.advancePercent || 0,
      advance_amount: snapshot.advanceAmount || 0,
      term: snapshot.term || 0,
      financed_amount: snapshot.financedAmount || 0,
      monthly: snapshot.monthly || 0,
      total: snapshot.total || 0,
      buyout_cost: snapshot.buyoutCost || 0,
      yclid: buildCurrentAttribution().yclid || '',
      ts: Date.now()
    };
    window.__LF_OPENLINE_CONTEXT__ = payload;
    safeStorageSet('lf_openline_context_v1', JSON.stringify(payload));
    return payload;
  }

  function buildRequestPayload(params, file, fileFieldName) {
    if (!file || typeof FormData === 'undefined') return params;
    var fd = new FormData();
    params.forEach(function (v, k) { fd.append(k, v); });
    fd.append(fileFieldName || 'competitor_offer_file', file);
    return fd;
  }

  function initBetterOfferControls(options) {
    var cfg = options || {};
    var toggle = cfg.toggle;
    var syncPeers = cfg.syncPeers || [];
    var fileWrap = cfg.fileWrap;
    var fileInput = cfg.fileInput;
    var hintEl = cfg.hintEl;
    var cameraInput = null;
    var cameraTrigger = null;
    var setStatusFn = typeof cfg.setStatus === 'function' ? cfg.setStatus : function () {};
    var openHint = cfg.openHint || BETTER_OFFER_HINT_OPEN;
    var closedHint = cfg.closedHint || BETTER_OFFER_HINT_CLOSED;
    var onInvalid = typeof cfg.onInvalid === 'function' ? cfg.onInvalid : function () {};

    function ensureCameraControls() {
      if (!fileWrap || !fileInput || !fileInput.id || byId(fileInput.id + 'Camera')) return;
      cameraInput = document.createElement('input');
      cameraInput.type = 'file';
      cameraInput.id = fileInput.id + 'Camera';
      cameraInput.accept = 'image/*';
      cameraInput.setAttribute('capture', 'environment');
      cameraInput.className = 'lf-camera-input';
      cameraInput.setAttribute('tabindex', '-1');
      cameraInput.setAttribute('aria-hidden', 'true');

      cameraTrigger = document.createElement('button');
      cameraTrigger.type = 'button';
      cameraTrigger.className = 'lf-camera-btn';
      cameraTrigger.innerHTML = '<i class="fas fa-camera" aria-hidden="true"></i> Сделать фото';
      cameraTrigger.addEventListener('click', function () {
        cameraInput.click();
      });

      fileWrap.appendChild(cameraInput);
      fileWrap.appendChild(cameraTrigger);

      fileInput.addEventListener('change', function () {
        if (fileInput.files && fileInput.files.length && cameraInput) cameraInput.value = '';
      });
      cameraInput.addEventListener('change', function () {
        if (cameraInput.files && cameraInput.files.length && fileInput) fileInput.value = '';
        validate({ source: 'camera' });
      });
    }

    function getCurrentFile() {
      if (fileInput && fileInput.files && fileInput.files.length) return fileInput.files[0];
      if (cameraInput && cameraInput.files && cameraInput.files.length) return cameraInput.files[0];
      return null;
    }

    function clearFiles() {
      if (fileInput) fileInput.value = '';
      if (cameraInput) cameraInput.value = '';
    }

    function updateFileHint() {
      if (!hintEl) return;
      var open = !!(toggle && toggle.checked);
      var file = getCurrentFile();
      hintEl.textContent = !open ? closedHint : (file ? 'Выбран файл: ' + String(file.name || '') : openHint);
    }

    function applyUi() {
      var open = !!(toggle && toggle.checked);
      if (fileWrap) fileWrap.style.display = open ? 'block' : 'none';
      if (!open) { clearFiles(); setStatusFn('', true); }
      updateFileHint();
    }

    function syncState() {
      if (!toggle) return;
      for (var i = 0; i < syncPeers.length; i++) {
        if (syncPeers[i] && syncPeers[i] !== toggle) syncPeers[i].checked = toggle.checked;
      }
    }

    function validate(meta) {
      var file = getCurrentFile();
      if (!file) { updateFileHint(); setStatusFn('', true); return true; }
      if (isValidOfferFile(file)) {
        updateFileHint();
        setStatusFn('', true);
        return true;
      }
      clearFiles();
      updateFileHint();
      setStatusFn(INVALID_OFFER_FILE_MSG, false);
      onInvalid(meta || null);
      return false;
    }

    if (toggle) {
      toggle.addEventListener('change', function () {
        syncState();
        applyUi();
      });
    }
    if (fileInput) {
      fileInput.addEventListener('change', function () {
        validate();
      });
    }
    ensureCameraControls();
    applyUi();

    return {
      applyUi: applyUi,
      validate: validate,
      isChecked: function () { return !!(toggle && toggle.checked); },
      setChecked: function (checked) {
        if (!toggle) return;
        toggle.checked = !!checked;
        syncState();
        applyUi();
      },
      getFile: function () {
        return getCurrentFile();
      }
    };
  }

  function buildContactLeadPayload(extra) {
    var opts = extra || {};
    var name = ((byId('contactLeadName') || {}).value || '').trim();
    var phone = ((byId('contactLeadPhone') || {}).value || '').trim();
    var email = ((byId('contactLeadEmail') || {}).value || '').trim();
    var comment = ((byId('contactLeadComment') || {}).value || '').trim();
    var consentLink = ((byId('lf-contact-consent-link') || {}).href || CONSENT_URL).trim();
    var betterOffer = !!opts.betterOffer;
    var competitorFileName = (opts.fileName || '').trim();
    var leasebackLines = buildLeasebackCommentLines();

    var commentsParts = [
      TXT.contactCommentsHeader,
      TXT.page + ': ' + (window.location.href || ''),
      'Просьба улучшить условия: ' + (betterOffer ? 'Да' : 'Нет'),
      'Файл конкурента: ' + (competitorFileName || '-'),
      TXT.comment + ': ' + (comment || '-'),
      TXT.consent + ': ' + consentLink
    ];

    if (leasebackLines.length) {
      commentsParts.push('');
      commentsParts.push('Параметры возвратного лизинга:');
      Array.prototype.push.apply(commentsParts, leasebackLines);
    }

    var comments = commentsParts.join('\n');

    var params = new URLSearchParams();
    params.append('fields[TITLE]', TXT.contactLeadTitle);
    params.append('fields[NAME]', name);
    params.append('fields[PHONE][0][VALUE]', phone);
    params.append('fields[PHONE][0][VALUE_TYPE]', 'WORK');
    if (email) {
      params.append('fields[EMAIL][0][VALUE]', email);
      params.append('fields[EMAIL][0][VALUE_TYPE]', 'WORK');
    }
    params.append('fields[SOURCE_ID]', 'WEB');
    params.append('fields[ASSIGNED_BY_ID]', ASSIGNED_BY_ID);
    params.append('fields[COMMENTS]', comments);
    if (betterOffer) params.append('lf_better_offer', 'Y');
    if (competitorFileName) params.append('lf_competitor_file_name', competitorFileName);
    return params;
  }

  function buildFaqLeadPayload() {
    var name = ((byId('lfFaqName') || {}).value || '').trim();
    var phone = ((byId('lfFaqPhone') || {}).value || '').trim();
    var question = ((byId('lfFaqQuestion') || {}).value || '').trim();

    var comments = [
      TXT.faqQuestionHeader,
      TXT.page + ': ' + (window.location.href || ''),
      TXT.comment + ': ' + (question || '-')
    ].join('\n');

    var params = new URLSearchParams();
    params.append('fields[TITLE]', TXT.faqQuestionTitle);
    params.append('fields[NAME]', name || 'Клиент FAQ');
    params.append('fields[PHONE][0][VALUE]', phone);
    params.append('fields[PHONE][0][VALUE_TYPE]', 'WORK');
    params.append('fields[SOURCE_ID]', 'WEB');
    params.append('fields[ASSIGNED_BY_ID]', ASSIGNED_BY_ID);
    params.append('fields[COMMENTS]', comments);
    return params;
  }

  function buildScheduleSharePayload(extra) {
    var opts = extra || {};
    var name = ((byId('lfScheduleName') || {}).value || '').trim();
    var channel = ((byId('lfScheduleChannel') || {}).value || 'telegram').trim();
    var contact = (opts.contact || ((byId('lfScheduleContact') || {}).value || '')).trim();
    var comment = ((byId('lfScheduleComment') || {}).value || '').trim();
    var consentLink = ((byId('lf-schedule-consent-link') || {}).href || CONSENT_URL).trim();
    var snapshot = collectCalcSnapshot();
    var categoryData = getActiveCalcCategoryData();
    var scenarioData = getActiveCalcScenarioData();
    var betterOffer = !!opts.betterOffer;
    var competitorFileName = (opts.fileName || '').trim();
    var leasebackLines = buildLeasebackCommentLines();

    var commentsParts = [
      TXT.scheduleShareHeader,
      TXT.page + ': ' + (window.location.href || ''),
      'Тип клиента: ' + getCalcClientTypeLabel(),
      TXT.category + ': ' + (categoryData.label || 'Не выбрана'),
      'Сценарий: ' + (scenarioData.label || '-'),
      'Канал отправки: ' + channel,
      'Контакт для отправки: ' + contact,
      'Просьба улучшить условия: ' + (betterOffer ? 'Да' : 'Нет'),
      'Файл конкурента: ' + (competitorFileName || '-'),
      'Источник: ' + (LF_SCHEDULE_SHARE_STATE.source || '-'),
      'Тип графика: ' + (LF_SCHEDULE_SHARE_STATE.type || '-'),
      'Заголовок графика: ' + (LF_SCHEDULE_SHARE_STATE.title || '-'),
      'Сводка графика: ' + (LF_SCHEDULE_SHARE_STATE.summary || '-'),
      '',
      TXT.price + ': ' + formatNumber(snapshot.price, 0) + ' ' + snapshot.currency,
      TXT.advance + ': ' + snapshot.advancePercent + '% (' + formatNumber(snapshot.advanceAmount, 2) + ' ' + snapshot.currency + ')',
      'Срок: ' + snapshot.term + ' мес.',
      TXT.financed + ': ' + formatNumber(snapshot.financedAmount, 2) + ' ' + snapshot.currency,
      TXT.monthly + ': ' + formatNumber(snapshot.monthly, 2) + (Math.round(snapshot.monthly * 100) === Math.round(snapshot.monthlyLast * 100) ? '' : ' — ' + formatNumber(snapshot.monthlyLast, 2)) + ' ' + snapshot.currency,
      TXT.total + ': ' + formatNumber(snapshot.total, 2) + ' ' + snapshot.currency,
      TXT.buyout + ': ' + formatNumber(snapshot.buyoutCost, 2) + ' ' + snapshot.currency,
      '',
      TXT.comment + ': ' + (comment || '-'),
      TXT.consent + ': ' + consentLink
    ];

    if (leasebackLines.length) {
      commentsParts.push('');
      commentsParts.push('Параметры возвратного лизинга:');
      Array.prototype.push.apply(commentsParts, leasebackLines);
    }

    var comments = commentsParts.join('\n');

    var params = new URLSearchParams();
    params.append('fields[TITLE]', TXT.scheduleShareLeadTitle);
    params.append('fields[NAME]', name || 'Клиент графика');

    if (channel === 'email') {
      params.append('fields[EMAIL][0][VALUE]', contact);
      params.append('fields[EMAIL][0][VALUE_TYPE]', 'WORK');
    } else {
      var digits = contact.replace(/\D/g, '');
      if (digits.length >= 7) {
        params.append('fields[PHONE][0][VALUE]', contact);
        params.append('fields[PHONE][0][VALUE_TYPE]', 'WORK');
      }
      var imType = channel === 'whatsapp' ? 'WHATSAPP' : (channel === 'viber' ? 'VIBER' : 'TELEGRAM');
      params.append('fields[IM][0][VALUE]', contact);
      params.append('fields[IM][0][VALUE_TYPE]', imType);
    }

    params.append('fields[SOURCE_ID]', 'WEB');
    params.append('fields[ASSIGNED_BY_ID]', ASSIGNED_BY_ID);
    params.append('fields[COMMENTS]', comments);
    params.append('lf_delivery_channel', channel);
    params.append('lf_delivery_contact', contact);
    if (betterOffer) params.append('lf_better_offer', 'Y');
    if (competitorFileName) params.append('lf_competitor_file_name', competitorFileName);
    return params;
  }

  function parseLeadResponseText(text) {
    var raw = typeof text === 'string' ? text : '';
    raw = raw.replace(/^\uFEFF/, '').trim();
    if (!raw) return null;

    try {
      return JSON.parse(raw);
    } catch (e) {}

    var start = raw.indexOf('{');
    var end = raw.lastIndexOf('}');
    if (start > -1 && end > start) {
      try {
        return JSON.parse(raw.slice(start, end + 1));
      } catch (e2) {}
    }

    return null;
  }

  function sendLead(params,avC2Resource) {
    appendAttributionParams(params);
    var isFormData = typeof FormData !== 'undefined' && params instanceof FormData;
    var fetchOptions = {
      method: 'POST',
      body: isFormData ? params : params.toString()
    };
    if (!isFormData) {
      fetchOptions.headers = { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' };
    }

    if(avC2Resource===164){return globalThis.AvangardCalculatorC2.submit(params);}
return fetch(LEAD_URL, fetchOptions)
      .then(function (resp) {
        return resp.text().then(function (text) {
          var rawText = typeof text === 'string' ? text.replace(/^\uFEFF/, '').trim() : '';
          var data = parseLeadResponseText(text);
          if (!resp.ok) return { ok: false, error: 'HTTP ' + resp.status };
          if (data && typeof data === 'object') {
            if (data.error) return { ok: false, error: data.error_description || data.error };
            if (Object.prototype.hasOwnProperty.call(data, 'result')) return { ok: true, result: data.result };
            if (data.ok === true && Object.prototype.hasOwnProperty.call(data, 'lead_id')) return { ok: true, result: data.lead_id };
            if (data.success === true && Object.prototype.hasOwnProperty.call(data, 'lead_id')) return { ok: true, result: data.lead_id };
            if (data.ok === true || data.success === true || data.status === 'success') return { ok: true };
          }
          if (!rawText) return { ok: true };
          if (/^\s*</.test(rawText) && /<(?:!doctype|html|body|br|b)\b/i.test(rawText)) {
            return { ok: false, error: 'invalid_response_format' };
          }
          return { ok: true };
        });
      })
      .catch(function (err) {
        return { ok: false, error: (err && err.message) ? err.message : 'request_failed' };
      });
  }
  function initLeadForm() {
    var form = byId('calcLeadForm');
    var submit = byId('calcLeadSubmit');
    if (!form || !submit) return;
    var betterOfferInline = byId('lfCalcBetterOfferInline');
    var betterOfferSchedule = byId('lfScheduleBetterOffer');
    var betterOfferUi = initBetterOfferControls({
      toggle: byId('lfCalcBetterOffer'),
      syncPeers: [betterOfferInline, betterOfferSchedule],
      fileWrap: byId('lfCalcCompetitorFileWrap'),
      fileInput: byId('lfCalcCompetitorFile'),
      hintEl: byId('lfCalcFileHint'),
      setStatus: setLeadStatus,
      onInvalid: function () {
        trackMetric('lead_calc_validation_error', { field: 'competitor_file_invalid' });
      }
    });
    if (betterOfferInline) {
      betterOfferInline.addEventListener('change', function () {
        betterOfferUi.setChecked(!!betterOfferInline.checked);
      });
    }

    var closeBtn = byId('lfSuccessClose');
    var modal = byId('lfSuccessModal');
    if (closeBtn) closeBtn.addEventListener('click', hideSuccessModal);
    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === modal) hideSuccessModal();
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var m = byId('lfSuccessModal');
      if (m && m.classList.contains('open')) hideSuccessModal();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setLeadStatus('', true);
      trackMetric('lead_calc_submit_attempt', { form_id: 'calcLeadForm' });

      var name = ((byId('calcLeadName') || {}).value || '').trim();
      var phone = ((byId('calcLeadPhone') || {}).value || '').trim();
      var consent = byId('calcLeadConsent');
      var betterOfferChecked = betterOfferUi.isChecked();
      var competitor = betterOfferUi.getFile();

      if (!name) {
        setLeadStatus(TXT.fillName, false);
        trackMetric('lead_calc_validation_error', { field: 'name' });
        return;
      }
      if (!isValidPhone(phone)) {
        setLeadStatus(TXT.fillPhone, false);
        trackMetric('lead_calc_validation_error', { field: 'phone' });
        return;
      }
      if (!consent || !consent.checked) {
        setLeadStatus(TXT.fillConsent, false);
        trackMetric('lead_calc_validation_error', { field: 'consent' });
        return;
      }
      if (!betterOfferUi.validate()) return;

      submit.disabled = true;
      var oldHtml = submit.innerHTML;
      submit.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ' + TXT.sending;

      var leadPayload = buildLeadPayload({
        betterOffer: betterOfferChecked,
        fileName: competitor ? competitor.name : ''
      });
      var requestPayload = buildRequestPayload(leadPayload, competitor, 'competitor_offer_file');

      sendLead(requestPayload,164).then(function (result) {
        submit.disabled = false;
        submit.innerHTML = oldHtml;

        if (result.ok) {
          var successSnapshot = collectCalcSnapshot();
          var successCategory = getActiveCalcCategoryData();
          var successScenario = getActiveCalcScenarioData();
          form.reset();
          var calcConsent = byId('calcLeadConsent');
          if (calcConsent) calcConsent.checked = false;
          betterOfferUi.applyUi();
          setLeadStatus(TXT.sent, true);
          trackMetric('lead_calc_submit_success', {
            has_result_id: !!result.result,
            better_offer: betterOfferChecked,
            has_file: !!competitor
          });
          showSuccessModal();
        } else {
          setLeadStatus(TXT.sendError + (result.error || 'unknown error'), false);
          trackMetric('lead_calc_submit_error', { error: safeString(result.error || 'unknown_error', 120) });
        }
      });
    });
  }

  function initContactLeadForm() {
    var form = byId('contactLeadForm');
    var submit = byId('contactLeadSubmit');
    if (!form || !submit) return;

    var betterOfferUi = initBetterOfferControls({
      toggle: byId('lfContactBetterOffer'),
      fileWrap: byId('lfContactCompetitorFileWrap'),
      fileInput: byId('lfContactCompetitorFile'),
      hintEl: byId('lfContactFileHint'),
      setStatus: setContactLeadStatus,
      onInvalid: function () {
        trackMetric('lead_contact_validation_error', { field: 'competitor_file_invalid' });
      }
    });
    betterOfferUi.applyUi();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setContactLeadStatus('', true);
      trackMetric('lead_contact_submit_attempt', { form_id: 'contactLeadForm' });

      var name = ((byId('contactLeadName') || {}).value || '').trim();
      var phone = ((byId('contactLeadPhone') || {}).value || '').trim();
      var consent = byId('contactLeadConsent');

      if (!name) {
        setContactLeadStatus(TXT.fillName, false);
        trackMetric('lead_contact_validation_error', { field: 'name' });
        return;
      }
      if (!isValidPhone(phone)) {
        setContactLeadStatus(TXT.fillPhone, false);
        trackMetric('lead_contact_validation_error', { field: 'phone' });
        return;
      }
      if (!consent || !consent.checked) {
        setContactLeadStatus(TXT.fillConsent, false);
        trackMetric('lead_contact_validation_error', { field: 'consent' });
        return;
      }
      if (!betterOfferUi.validate()) return;

      var competitor = betterOfferUi.getFile();
      var betterOfferChecked = betterOfferUi.isChecked();

      submit.disabled = true;
      var oldHtml = submit.innerHTML;
      submit.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ' + TXT.sending;

      var leadPayload = buildContactLeadPayload({
        betterOffer: betterOfferChecked,
        fileName: competitor ? competitor.name : ''
      });
      var requestPayload = buildRequestPayload(leadPayload, competitor, 'competitor_offer_file');

      appendAttributionParams(requestPayload);
      globalThis.AvangardPageFormsC2.submit('contact', requestPayload).then(function (result) {
        submit.disabled = false;
        submit.innerHTML = oldHtml;

        if (result.ok) {
          var successSnapshot = collectCalcSnapshot();
          var successCategory = getActiveCalcCategoryData();
          var successScenario = getActiveCalcScenarioData();
          form.reset();
          var contactConsent = byId('contactLeadConsent');
          if (contactConsent) contactConsent.checked = false;
          betterOfferUi.applyUi();
          setContactLeadStatus(TXT.sentContact, true);
          trackMetric('lead_contact_submit_success', {
            has_result_id: !!result.result,
            better_offer: betterOfferChecked,
            has_file: !!competitor
          });
          postScenarioMetric('lead_submit', {
            page_key: getCalcPageKey(),
            client_type: LF_CALC_STATE.clientType,
            currency: successSnapshot.currency,
            category_key: successCategory.key || '',
            scenario_key: successScenario.key || '',
            scenario_label: successScenario.label || '',
            price: Math.round(successSnapshot.price),
            advance_percent: Math.round(successSnapshot.advancePercent),
            term: Math.round(successSnapshot.term),
            payment_mode: LF_ACTIVE_PAYMENT_MODE
          });
          showSuccessModal();
        } else {
          setContactLeadStatus(TXT.sendError + (result.error || 'unknown error'), false);
          trackMetric('lead_contact_submit_error', { error: safeString(result.error || 'unknown_error', 120) });
        }
      });
    });
  }

  function initScheduleShareForm() {
    var form = byId('lfScheduleShareForm');
    var submit = byId('lfScheduleShareSubmit');
    var channel = byId('lfScheduleChannel');
    var contact = byId('lfScheduleContact');
    if (!form || !submit || !channel || !contact) return;
    var betterOfferMain = byId('lfCalcBetterOffer');
    var betterOfferInline = byId('lfCalcBetterOfferInline');

    function applyChannelUi() {
      var mode = channel.value || 'telegram';
      if (mode === 'email') {
        contact.type = 'email';
        contact.placeholder = 'name@domain.com *';
        return;
      }
      if (mode === 'telegram') {
        contact.type = 'text';
        contact.placeholder = '@username или номер телефона *';
        return;
      }
      contact.type = 'text';
      contact.placeholder = '+375 (__) ___-__-__ *';
    }

    var betterOfferUi = initBetterOfferControls({
      toggle: byId('lfScheduleBetterOffer'),
      syncPeers: [betterOfferMain, betterOfferInline],
      fileWrap: byId('lfCompetitorFileWrap'),
      fileInput: byId('lfScheduleCompetitorFile'),
      hintEl: byId('lfScheduleFileHint'),
      setStatus: setScheduleShareStatus,
      onInvalid: function (meta) {
        var payload = { field: 'competitor_file_invalid' };
        if (meta && meta.channel) payload.channel = meta.channel;
        trackMetric('lead_schedule_validation_error', payload);
      }
    });

    channel.addEventListener('change', function () {
      applyChannelUi();
      trackMetric('schedule_channel_change', { channel: channel.value || 'telegram' });
    });

    applyChannelUi();
    betterOfferUi.applyUi();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setScheduleShareStatus('', true);
      trackMetric('lead_schedule_submit_attempt', { form_id: 'lfScheduleShareForm', channel: channel.value || 'telegram' });

      var consent = byId('lfScheduleConsent');
      var value = String(contact.value || '').trim();
      var mode = channel.value || 'telegram';
      var phoneOk = isValidPhone(value);
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      var telegramOk = isValidTelegramUsername(value);
      var competitor = betterOfferUi.getFile();
      var betterOfferChecked = betterOfferUi.isChecked();

      if (!value) {
        setScheduleShareStatus(TXT.fillScheduleContact, false);
        trackMetric('lead_schedule_validation_error', { field: 'contact', channel: mode });
        return;
      }
      if (mode === 'email' && !emailOk) {
        setScheduleShareStatus(TXT.fillScheduleEmail, false);
        trackMetric('lead_schedule_validation_error', { field: 'email', channel: mode });
        return;
      }
      if (mode === 'telegram') {
        if (!telegramOk && !phoneOk) {
          setScheduleShareStatus('Введите корректный Telegram username (@username) или номер телефона.', false);
          trackMetric('lead_schedule_validation_error', { field: 'telegram_contact', channel: mode });
          return;
        }
        if (telegramOk) {
          value = normalizeTelegramUsername(value);
          contact.value = value;
        }
      }
      if ((mode === 'whatsapp' || mode === 'viber') && !phoneOk) {
        setScheduleShareStatus(TXT.fillPhone, false);
        trackMetric('lead_schedule_validation_error', { field: 'phone', channel: mode });
        return;
      }
      if (!consent || !consent.checked) {
        setScheduleShareStatus(TXT.fillConsent, false);
        trackMetric('lead_schedule_validation_error', { field: 'consent', channel: mode });
        return;
      }
      if (!betterOfferUi.validate({ channel: mode })) return;

      submit.disabled = true;
      var oldHtml = submit.innerHTML;
      submit.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ' + TXT.sending;

      var leadPayload = buildScheduleSharePayload({
        contact: value,
        betterOffer: betterOfferChecked,
        fileName: competitor ? competitor.name : ''
      });
      var requestPayload = buildRequestPayload(leadPayload, competitor, 'competitor_offer_file');

      sendLead(requestPayload).then(function (result) {
        submit.disabled = false;
        submit.innerHTML = oldHtml;

        if (result.ok) {
          form.reset();
          channel.value = 'telegram';
          applyChannelUi();
          betterOfferUi.applyUi();
          var scheduleConsent = byId('lfScheduleConsent');
          if (scheduleConsent) scheduleConsent.checked = false;
          setScheduleShareStatus(TXT.sentSchedule, true);
          trackMetric('lead_schedule_submit_success', {
            has_result_id: !!result.result,
            channel: mode,
            better_offer: betterOfferChecked,
            has_file: !!competitor
          });
        } else {
          setScheduleShareStatus(TXT.sendError + (result.error || 'unknown error'), false);
          trackMetric('lead_schedule_submit_error', { error: safeString(result.error || 'unknown_error', 120), channel: mode });
        }
      });
    });
  }
  function initReviewCards() {
    var triggers = document.querySelectorAll('#leasing-fl-page .lf-review-trigger[data-review-target]');
    if (!triggers.length) return;

    for (var i = 0; i < triggers.length; i++) {
      (function (trigger) {
        var targetId = trigger.getAttribute('data-review-target');
        var panel = targetId ? byId(targetId) : null;
        var card = trigger.closest('.lf-review-card');
        if (!panel || !card) return;

        trigger.setAttribute('aria-controls', targetId);
        trigger.addEventListener('click', function () {
          var open = card.classList.toggle('open');
          trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
          trackMetric(open ? 'review_open' : 'review_close', { review_target: targetId });
        });
      })(triggers[i]);
    }
  }

  function initSchedulePopover() {
    var wraps = document.querySelectorAll('#leasing-fl-page .lf-schedule-pop[data-schedule-type]');
    if (!wraps.length) return;
    var modal = byId('lfScheduleModal');
    var modalBody = byId('lfScheduleModalBody');
    var modalTitle = byId('lfScheduleModalTitle');
    var closeBtn = byId('lfScheduleModalClose');
    var sharePanel = byId('lfScheduleSharePanel');
    var shareToggle = byId('lfScheduleShareToggle');
    if (!modal || !modalBody || !modalTitle || !closeBtn) return;
    var activeBtn = null;
    var mobileMedia = window.matchMedia ? window.matchMedia('(max-width: 767px)') : null;

    function isMobileScheduleUi() {
      return !!(mobileMedia && mobileMedia.matches);
    }

    function setSharePanelOpen(open) {
      if (!sharePanel || !shareToggle) return;
      if (open) sharePanel.classList.add('is-open');
      else sharePanel.classList.remove('is-open');
      shareToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    function captureScheduleState(wrap, popover) {
      var titleEl = popover ? popover.querySelector('.lf-schedule-title') : null;
      var summaryEl = popover ? popover.querySelector('.lf-schedule-summary') : null;
      var scheduleType = (wrap && wrap.getAttribute('data-schedule-type')) || '';
      var source = 'Калькулятор';
      if (scheduleType === 'example') source = 'Пример расчета';

      LF_SCHEDULE_SHARE_STATE.source = source;
      LF_SCHEDULE_SHARE_STATE.type = scheduleType || '-';
      LF_SCHEDULE_SHARE_STATE.title = titleEl ? (titleEl.textContent || '').trim() : '';
      LF_SCHEDULE_SHARE_STATE.summary = summaryEl ? (summaryEl.textContent || '').trim() : '';
    }

    function closeModal() {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      modalBody.innerHTML = '';
      setSharePanelOpen(false);
      setScheduleShareStatus('', true);
      if (activeBtn) {
        activeBtn.setAttribute('aria-expanded', 'false');
        activeBtn.focus();
        activeBtn = null;
      }
    }

    function openModal(btn, popover, wrap) {
      captureScheduleState(wrap, popover);
      modalBody.innerHTML = popover.innerHTML;
      modalTitle.textContent = (btn.textContent || '').trim() || 'График платежей';
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      setSharePanelOpen(!isMobileScheduleUi());
      setScheduleShareStatus('', true);
      activeBtn = btn;
      btn.setAttribute('aria-expanded', 'true');
      trackMetric('schedule_open', {
        source: LF_SCHEDULE_SHARE_STATE.source || '-',
        schedule_type: LF_SCHEDULE_SHARE_STATE.type || '-',
        title: LF_SCHEDULE_SHARE_STATE.title || '-'
      });
      closeBtn.focus();
    }

    for (var i = 0; i < wraps.length; i++) {
      (function (wrap) {
        var btn = wrap.querySelector('.lf-schedule-btn');
        var popover = wrap.querySelector('.lf-schedule-popover');
        if (!btn) return;
        if (!popover) return;

        btn.addEventListener('click', function (e) {
          e.preventDefault();
          openModal(btn, popover, wrap);
        });
      })(wraps[i]);
    }

    closeBtn.addEventListener('click', closeModal);
    if (shareToggle) {
      shareToggle.addEventListener('click', function () {
        if (!sharePanel) return;
        var open = !sharePanel.classList.contains('is-open');
        setSharePanelOpen(open);
      });
    }
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (modal.classList.contains('open')) closeModal();
    });
  }

  function ensureB24Loader(id, formCode, loaderUrl, hostId) {
    if (byId(id)) return;
    if (document.querySelector('script[src*="' + loaderUrl.replace(/^https?:\/\//, '') + '"]')) return;

    var host = hostId ? byId(hostId) : (document.body || document.documentElement);
    if (!host) return;

    var script = document.createElement('script');
    script.id = id;
    script.type = 'text/javascript';
    script.async = true;
    script.setAttribute('data-b24-form', formCode);
    script.setAttribute('data-skip-moving', 'true');
    script.src = loaderUrl + '?' + ((Date.now() / 180000) | 0);
    host.appendChild(script);
  }

  function ensureOpenlineWidgetLoader(callback) {
    if (document.querySelector('script[src*="cdn-ru.bitrix24.ru/b16464310/crm/site_button/loader_2_rmwa2c.js"]')) {
      if (typeof callback === 'function') callback();
      return;
    }

    var script = document.createElement('script');
    script.id = 'lf-b24-openline-sitebutton-loader';
    script.type = 'text/javascript';
    script.async = true;
    script.src = B24_OPENLINE_LOADER_URL + '?' + ((Date.now() / 180000) | 0);
    script.onload = function () {
      if (typeof callback === 'function') callback();
    };
    script.onerror = function () {
      if (typeof callback === 'function') callback();
    };
    (document.body || document.documentElement || document.head).appendChild(script);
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

  function initBitrixForms() {
    var clickButtons = document.querySelectorAll('#leasing-fl-page .b24-form-click-btn');
    if (!clickButtons.length) return;

    for (var i = 0; i < clickButtons.length; i++) {
      clickButtons[i].setAttribute('data-b24-form', B24_CLICK_FORM_CODE);
      if (clickButtons[i].tagName === 'A') clickButtons[i].setAttribute('href', 'javascript:void(0)');
    }
    document.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('#leasing-fl-page .b24-form-click-btn') : null;
      if (!btn) return;
      e.preventDefault();
      trackMetric('b24_click_form_open', { form_code: B24_CLICK_FORM_CODE });
      if (tryOpenBitrixCrmForm()) return;
      ensureB24Loader('lf-b24-click-72-loader', B24_CLICK_FORM_CODE, B24_CLICK_LOADER_URL, null);
      window.setTimeout(function () {
        tryOpenBitrixCrmForm();
      }, 400);
    });
    ensureB24Loader('lf-b24-click-72-loader', B24_CLICK_FORM_CODE, B24_CLICK_LOADER_URL, null);
  }

  function initOpenlineTrigger() {
    document.addEventListener('click', function (e) {
      var trigger = e.target && e.target.closest ? e.target.closest('#leasing-fl-page .lf-openline-trigger[data-lf-calc-openline="1"]') : null;
      if (!trigger) return;
      e.preventDefault();

      var opened = false;
      var shouldSendCalc = trigger.getAttribute('data-lf-calc-openline') === '1';
      var attemptSelectors = [
        '.b24-widget-button-popup',
        '.b24-widget-button-inner-mask',
        '.b24-widget-button-position-bottom-right',
        '.b24-widget-button',
        '.b24-widget-button-wrapper',
        '.b24-widget-button-block',
        '.b24-widget-button-shadow',
        '.b24-widget-button-inner',
        '.b24-widget-button-click',
        '.b24-widget-button-openline',
        '.bx-livechat-head',
        '.bx-livechat-control-btn',
        '[data-b24-open-line]',
        '[data-b24-openline]',
        '[data-b24-open-line-btn]'
      ];

      function tryApiOpen() {
        if (!window.BX24) return false;
        var apiCalls = [
          ['openMessenger'],
          ['openChat'],
          ['openLink'],
          ['openSlider'],
          ['openLine'],
          ['showOpenLine']
        ];
        for (var i = 0; i < apiCalls.length; i++) {
          var fn = apiCalls[i][0];
          if (typeof window.BX24[fn] === 'function') {
            try {
              window.BX24[fn]();
              return true;
            } catch (err) {}
          }
        }
        return false;
      }

      function tryDomOpen() {
        for (var i = 0; i < attemptSelectors.length; i++) {
          var el = document.querySelector(attemptSelectors[i]);
          if (el && typeof el.click === 'function') {
            try {
              el.click();
              return true;
            } catch (err) {}
          }
        }
        return false;
      }

      function tryFallbackClick() {
        var b24Btn = document.querySelector('#leasing-fl-page .b24-form-click-btn');
        if (b24Btn && b24Btn !== trigger && typeof b24Btn.click === 'function') {
          try {
            b24Btn.click();
            return true;
          } catch (err) {}
        }
        return false;
      }

      function openWidget() {
        opened = tryDomOpen() || tryApiOpen() || tryFallbackClick();

        if (!opened) {
          ensureOpenlineWidgetLoader(function () {
            var attempts = 0;
            var timer = window.setInterval(function () {
              attempts++;
              opened = tryDomOpen() || tryApiOpen() || tryFallbackClick();
              if (opened || attempts >= 14) window.clearInterval(timer);
            }, 180);
          });
        }
      }

      if (shouldSendCalc) {
        persistOpenlineContext();
      }
      openWidget();

      trackMetric('openline_open_attempt', {
        source: 'calc_discuss_button',
        calc_context_ready: shouldSendCalc ? 1 : 0,
        opened: opened ? 1 : 0
      });
    });
  }

  function initSmoothAnchors() {
    var scope = byId('leasing-fl-page');
    if (!scope) return;
    var page = window.location.pathname + window.location.search;

    // Absolute-path links keep their target when copied or opened in another tab.
    var links = scope.querySelectorAll('a[href^="#"]');
    for (var i = 0; i < links.length; i++) {
      var fragment = links[i].getAttribute('href');
      if (fragment.length > 1 && byId(fragment.slice(1))) {
        links[i].setAttribute('href', page + fragment);
        links[i].setAttribute('data-lf-scroll-anchor', fragment);
      }
    }

    scope.addEventListener('click', function (e) {
      var anchor = e.target && e.target.closest ? e.target.closest('a[data-lf-scroll-anchor]') : null;
      if (!anchor || e.defaultPrevented || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey ||
          e.shiftKey || (anchor.target && anchor.target !== '_self')) return;

      var fragment = anchor.getAttribute('data-lf-scroll-anchor');
      var target = byId(fragment.slice(1));
      if (!target) return;
      e.preventDefault();
      if (anchor.classList.contains('b24-form-click-btn')) return;

      if (fragment === '#contactLeadName') {
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'center' });
      } else {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        var top = window.scrollY + target.getBoundingClientRect().top - 16;
        var motion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: Math.max(0, top), behavior: motion ? 'instant' : 'smooth' });
      }
      trackMetric('anchor_click', { target: fragment });
    });
  }

  function ensureConsentLink() {
    var ids = ['lf-calc-consent-link', 'lf-consent-link', 'lf-contact-consent-link', 'lf-schedule-consent-link'];
    for (var i = 0; i < ids.length; i++) {
      var link = byId(ids[i]);
      if (link) link.href = CONSENT_URL;
    }
    var consentIds = ['calcLeadConsent', 'contactLeadConsent', 'lfScheduleConsent'];
    for (var j = 0; j < consentIds.length; j++) {
      var checkbox = byId(consentIds[j]);
      if (checkbox) checkbox.checked = false;
    }
  }

  function initCalculatorBindings() {
    var priceSlider = byId('priceSlider');
    var advanceSlider = byId('advanceSlider');
    var termSlider = byId('termSlider');
    var tabPhysical = byId('lfCalcTabPhysical');
    var tabLegal = byId('lfCalcTabLegal');
    var currencyWrap = byId('lfCurrencyWrap');
    var vatLegalNote = byId('lfVatLegalNote');
    var longTermToggle = byId('lfLongTermToggle');
    var termLimitMax = byId('termLimitMax');
    var currencyRadios = document.querySelectorAll('#leasing-fl-page input[name="lfCalcCurrency"]');
    var priceInput = byId('priceInput');
    var advanceInput = byId('advanceInput');
    var termInput = byId('termInput');
    var cfg = getCalcConfig();

    if (priceInput) priceInput.setAttribute('aria-label', 'Стоимость недвижимости');
    if (priceSlider) priceSlider.setAttribute('aria-label', 'Стоимость недвижимости, ползунок');
    if (advanceInput) advanceInput.setAttribute('aria-label', 'Авансовый платеж, %');
    if (advanceSlider) advanceSlider.setAttribute('aria-label', 'Авансовый платеж, %, ползунок');
    if (termInput) termInput.setAttribute('aria-label', 'Срок лизинга, месяцы');
    if (termSlider) termSlider.setAttribute('aria-label', 'Срок лизинга, месяцы, ползунок');

    function applyCalcDefaults() {
      if (!advanceSlider || !advanceInput) return;
      var defaultAdvance = Math.round(clampPercent(cfg.advancePercent, 0, 99, 20));
      var minAdvance = parseInt(advanceSlider.min || '0', 10);
      var maxAdvance = parseInt(advanceSlider.max || '99', 10);
      if (!isNaN(minAdvance) && !isNaN(maxAdvance)) {
        defaultAdvance = clamp(defaultAdvance, minAdvance, maxAdvance);
      }
      advanceSlider.value = String(defaultAdvance);
      advanceInput.value = String(defaultAdvance);
    }

    function applyTermRange() {
      if (!termSlider || !termInput) return;
      var maxTerm = (longTermToggle && longTermToggle.checked) ? 120 : 60;
      termSlider.max = String(maxTerm);
      termInput.max = String(maxTerm);
      if (termLimitMax) termLimitMax.textContent = maxTerm + ' мес.';

      var current = parseInt(termSlider.value, 10) || 60;
      if (current > maxTerm) {
        termSlider.value = String(maxTerm);
        termInput.value = String(maxTerm);
      }
    }

    function updateCurrencyOptionsUi() {
      if (tabPhysical) tabPhysical.setAttribute('aria-pressed', LF_CALC_STATE.clientType === 'physical' ? 'true' : 'false');
      if (tabLegal) tabLegal.setAttribute('aria-pressed', LF_CALC_STATE.clientType === 'legal' ? 'true' : 'false');
      var options = document.querySelectorAll('#leasing-fl-page .lf-currency-option');
      for (var o = 0; o < options.length; o++) options[o].classList.remove('active');
      for (var i = 0; i < currencyRadios.length; i++) {
        if (currencyRadios[i].checked && currencyRadios[i].parentNode) {
          currencyRadios[i].parentNode.classList.add('active');
        }
        var isPhysical = LF_CALC_STATE.clientType === 'physical';
        if (isPhysical) {
          currencyRadios[i].disabled = currencyRadios[i].value !== 'BYN';
          if (currencyRadios[i].parentNode) {
            currencyRadios[i].parentNode.style.display = currencyRadios[i].value === 'BYN' ? '' : 'none';
          }
        } else {
          currencyRadios[i].disabled = false;
          if (currencyRadios[i].parentNode) {
            currencyRadios[i].parentNode.style.display = '';
          }
        }
      }
      if (currencyWrap) {
        if (LF_CALC_STATE.clientType === 'physical') currencyWrap.classList.add('is-byn-only');
        else currencyWrap.classList.remove('is-byn-only');
      }
    }

    function syncInitialCalcStateFromUi() {
      if (tabLegal && tabLegal.classList.contains('active')) LF_CALC_STATE.clientType = 'legal';
      else LF_CALC_STATE.clientType = 'physical';

      var checkedCurrency = null;
      for (var i = 0; i < currencyRadios.length; i++) {
        if (currencyRadios[i].checked) {
          checkedCurrency = currencyRadios[i].value || 'BYN';
          break;
        }
      }
      LF_CALC_STATE.currency = checkedCurrency || 'BYN';

      if (vatLegalNote) vatLegalNote.style.display = LF_CALC_STATE.clientType === 'legal' ? 'block' : 'none';
      if (currencyWrap) currencyWrap.style.display = 'flex';
    }

    function queueCalcMetric(source, force) {
      if (force) {
        if (LF_ANALYTICS_STATE.calcTimer) {
          clearTimeout(LF_ANALYTICS_STATE.calcTimer);
          LF_ANALYTICS_STATE.calcTimer = null;
        }
        trackCalcChange(source, true);
        return;
      }
      if (LF_ANALYTICS_STATE.calcTimer) clearTimeout(LF_ANALYTICS_STATE.calcTimer);
      LF_ANALYTICS_STATE.calcTimer = setTimeout(function () {
        LF_ANALYTICS_STATE.calcTimer = null;
        trackCalcChange(source, false);
      }, 450);
    }

    function bindNumericInput(slider, input) {
      if (!slider || !input) return;
      function sync() {
        var min = parseInt(slider.min || '0', 10);
        var max = parseInt(slider.max || '100', 10);
        var step = parseInt(slider.step || '1', 10);
        var raw = parseInt(input.value, 10);
        if (isNaN(raw)) return;
        var clamped = clamp(raw, min, max);
        clamped = Math.round((clamped - min) / step) * step + min;
        clamped = clamp(clamped, min, max);
        slider.value = clamped;
        updateCalculator();
        updateCalcSubmitCta();
        queueCalcMetric('numeric_input', false);
      }
      input.addEventListener('change', sync);
      input.addEventListener('blur', sync);
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          sync();
        }
      });
    }

    if (priceSlider) priceSlider.addEventListener('input', function () {
      updateCalculator();
      updateCalcSubmitCta();
      queueCalcMetric('price_slider', false);
    });
    if (advanceSlider) advanceSlider.addEventListener('input', function () {
      updateCalculator();
      updateCalcSubmitCta();
      queueCalcMetric('advance_slider', false);
    });
    if (termSlider) termSlider.addEventListener('input', function () {
      updateCalculator();
      updateCalcSubmitCta();
      queueCalcMetric('term_slider', false);
    });
    if (longTermToggle) {
      longTermToggle.addEventListener('change', function () {
        applyTermRange();
        updateCalculator();
        updateCalcSubmitCta();
        queueCalcMetric('long_term_toggle', true);
      });
    }

    if (tabPhysical) {
      tabPhysical.addEventListener('click', function () {
        LF_CALC_STATE.clientType = 'physical';
        LF_CALC_STATE.currency = 'BYN';
        tabPhysical.classList.add('active');
        if (tabLegal) tabLegal.classList.remove('active');
        if (currencyWrap) currencyWrap.style.display = 'flex';
        if (vatLegalNote) vatLegalNote.style.display = 'none';
        var byn = document.querySelector('#leasing-fl-page input[name="lfCalcCurrency"][value="BYN"]');
        if (byn) byn.checked = true;
        updateCurrencyOptionsUi();
        updateCalculator();
        initCalcScenarios();
        updateCalcSubmitCta();
        queueCalcMetric('client_type_physical', true);
      });
    }

    if (tabLegal) {
      tabLegal.addEventListener('click', function () {
        LF_CALC_STATE.clientType = 'legal';
        tabLegal.classList.add('active');
        if (tabPhysical) tabPhysical.classList.remove('active');
        if (currencyWrap) currencyWrap.style.display = 'flex';
        if (vatLegalNote) vatLegalNote.style.display = 'block';
        updateCurrencyOptionsUi();
        updateCalculator();
        initCalcScenarios();
        updateCalcSubmitCta();
        queueCalcMetric('client_type_legal', true);
      });
    }

    for (var i = 0; i < currencyRadios.length; i++) {
      currencyRadios[i].addEventListener('change', function () {
        if (!this.checked) return;
        LF_CALC_STATE.currency = this.value || 'BYN';
        updateCurrencyOptionsUi();
        updateCalculator();
        initCalcScenarios();
        updateCalcSubmitCta();
        queueCalcMetric('currency_switch', true);
      });
    }

    bindNumericInput(priceSlider, priceInput);
    bindNumericInput(advanceSlider, advanceInput);
    bindNumericInput(termSlider, termInput);
    bindPaymentModeControls();
    normalizeHeroButtons();
    normalizeCalcActionButtons();

    applyCalcDefaults();
    applyTermRange();
    syncInitialCalcStateFromUi();
    updateCurrencyOptionsUi();
    setActivePaymentMode('diff');
    initCalcScenarios();
    updateCalcSubmitCta();
    queueCalcMetric('calculator_init', true);
  }

  function initFaqQuestionForm() {
    var form = byId('lfFaqForm');
    var submit = byId('lfFaqSubmit');
    if (!form || !submit) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setFaqStatus('', true);
      trackMetric('lead_faq_submit_attempt', { form_id: 'lfFaqForm' });

      var name = ((byId('lfFaqName') || {}).value || '').trim();
      var phone = ((byId('lfFaqPhone') || {}).value || '').trim();
      var question = ((byId('lfFaqQuestion') || {}).value || '').trim();

      if (!name) {
        setFaqStatus(TXT.fillName, false);
        trackMetric('lead_faq_validation_error', { field: 'name' });
        return;
      }
      if (!isValidPhone(phone)) {
        setFaqStatus(TXT.fillPhone, false);
        trackMetric('lead_faq_validation_error', { field: 'phone' });
        return;
      }
      if (!question) {
        trackMetric('lead_faq_validation_error', { field: 'question' });
        setFaqStatus('Введите ваш вопрос.', false);
        return;
      }

      var consent = byId('lfFaqConsent');
      if (!consent || !consent.checked) { setFaqStatus(TXT.fillConsent, false); return; }
      submit.disabled = true;
      var oldHtml = submit.innerHTML;
      submit.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ' + TXT.sending;

      var requestPayload = buildFaqLeadPayload();
      appendAttributionParams(requestPayload);
      globalThis.AvangardPageFormsC2.submit('faq', requestPayload).then(function (result) {
        submit.disabled = false;
        submit.innerHTML = oldHtml;

        if (result.ok) {
          form.reset();
          setFaqStatus(TXT.sentFaq, true);
          trackMetric('lead_faq_submit_success', { has_result_id: !!result.result });
          showSuccessModal();
        } else {
          setFaqStatus(TXT.sendError + (result.error || 'unknown error'), false);
          trackMetric('lead_faq_submit_error', { error: safeString(result.error || 'unknown_error', 120) });
        }
      });
    });
  }

  function enhanceImageAccessibility() {
    var cards = document.querySelectorAll('#leasing-fl-page .lf-card');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var image = card.querySelector('img.lf-card-image');
      if (!image) continue;
      var titleEl = card.querySelector('.lf-card-content h3');
      var title = titleEl ? String(titleEl.textContent || '').trim() : '';
      var alt = String(image.getAttribute('alt') || '').trim();
      if (!alt || alt === 'Изображение недвижимости') {
        image.setAttribute('alt', title || 'Объект недвижимости');
      }
      if (!image.getAttribute('decoding')) image.setAttribute('decoding', 'async');
    }
  }

  function hideSidebarMiniCalcOnBigCalcPages() {
    var root = byId('leasing-fl-page');
    if (!root) return;
    var miniBlocks = document.querySelectorAll('.lizing-calc');
    for (var i = 0; i < miniBlocks.length; i++) {
      miniBlocks[i].style.display = 'none';
      miniBlocks[i].setAttribute('aria-hidden', 'true');
    }
    var multiLinks = document.querySelectorAll('.multi-calc');
    for (var j = 0; j < multiLinks.length; j++) {
      multiLinks[j].style.display = 'none';
      multiLinks[j].setAttribute('aria-hidden', 'true');
    }
  }

  function run() {
    var root = byId('leasing-fl-page');
    if (!root) return false;
    // Use runtime flag instead of trusting server-rendered attributes.
    // This prevents accidental "already initialized" state after copy/paste deployment.
    if (root.__lfInitDone) return true;

    function safeInit(name, fn) {
      try {
        fn();
      } catch (e) {
        if (window.console && typeof console.error === 'function') {
          console.error('[LF init error]', name, e);
        }
      }
    }

    safeInit('ensureConsentLink', ensureConsentLink);
    safeInit('initCurrentDateBadge', initCurrentDateBadge);
    safeInit('initTabs', initTabs);
    safeInit('initExampleTabs', initExampleTabs);
    safeInit('initExampleSchedules', initExampleSchedules);
    safeInit('enhanceImageAccessibility', enhanceImageAccessibility);
    safeInit('hideSidebarMiniCalcOnBigCalcPages', hideSidebarMiniCalcOnBigCalcPages);
    window.setTimeout(hideSidebarMiniCalcOnBigCalcPages, 300);
    window.setTimeout(hideSidebarMiniCalcOnBigCalcPages, 1200);
    safeInit('initCalculatorBindings', initCalculatorBindings);
    safeInit('initNameSuggestions', initNameSuggestions);
    safeInit('initEmailSuggestions', initEmailSuggestions);
    safeInit('initPhoneMask', initPhoneMask);
    safeInit('initFaqAccordion', initFaqAccordion);
    safeInit('initLeadForm', initLeadForm);
    safeInit('initContactLeadForm', initContactLeadForm);
    safeInit('initScheduleShareForm', initScheduleShareForm);
    safeInit('initFaqQuestionForm', initFaqQuestionForm);
    safeInit('initReviewCards', initReviewCards);
    safeInit('initSchedulePopover', initSchedulePopover);
    safeInit('initBitrixForms', initBitrixForms);
    safeInit('initOpenlineTrigger', initOpenlineTrigger);
    safeInit('initSmoothAnchors', initSmoothAnchors);

    root.__lfInitDone = true;
    root.setAttribute('data-lf-init-done', '1');

    trackMetric('landing_ready', {
      client_type: LF_CALC_STATE.clientType,
      currency: LF_CALC_STATE.currency
    });
    return true;
  }

  function boot() {
    if (run()) return;

    var attempts = 0;
    var timer = setInterval(function () {
      attempts++;
      if (run() || attempts >= 30) clearInterval(timer);
    }, 400);

    if (window.MutationObserver && document.body) {
      var observer = new MutationObserver(function () {
        if (run()) observer.disconnect();
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();


/* SOURCE: H:\GPT-Codex\AL\avangard\assets\snippets\landing\zhilaya-page.js */
(function () {
  if (window.__LF_ZHILAYA_PAGE_INIT__) return;
  window.__LF_ZHILAYA_PAGE_INIT__ = true;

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

  function bindHeroOpenlineFallback() {
    return;
  }

  function run() {
    var root = document.getElementById('leasing-fl-page');
    if (!root) return;
    root.setAttribute('data-lf-page', 'zhilaya');
    normalizeOpenlineButtons();
    bindHeroOpenlineFallback();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();

/* SOURCE: H:\GPT-Codex\AL\avangard\assets\snippets\landing\zhilaya-card-redesign.js */
(function () {
  if (window.__LF_ZHILAYA_CARD_REDESIGN_INIT__) return;
  window.__LF_ZHILAYA_CARD_REDESIGN_INIT__ = true;

  function ensureStylesheet() {
    if (document.getElementById('lf-zhilaya-standalone-link')) return;

    var existing = document.querySelector('link[href*="/assets/snippets/landing/zhilaya-standalone.css"]');
    if (existing) {
      existing.id = 'lf-zhilaya-standalone-link';
      return;
    }

    if (!document.head || !document.createElement) return;

    var link = document.createElement('link');
    link.id = 'lf-zhilaya-standalone-link';
    link.rel = 'stylesheet';
    link.href = '/assets/snippets/landing/zhilaya-standalone.css?v=20260405-standalone-8';
    document.head.appendChild(link);
  }

  function applyCenterCardShell(root) {
    var node = root;
    var shells = [];

    while (node && node !== document.body) {
      if (node.classList && node.classList.contains('center_c')) {
        shells.push(node);
      }
      node = node.parentNode;
    }

    if (!shells.length) return;

    var outerShell = shells[shells.length - 1];
    outerShell.classList.add('zhilaya-center-card-shell');

    if (shells[0] && shells[0] !== outerShell) {
      shells[0].classList.add('zhilaya-center-card-inner');
    }

    var contentWrap = document.getElementById('content-wrap');
    if (contentWrap && contentWrap.classList) {
      contentWrap.classList.add('zhilaya-center-card-column');
    }
  }

  function formatPrice(value) {
    var digits = String(value || '').replace(/[^\d]/g, '');
    if (!digits) return '';
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function enhanceScenarioCards(root) {
    var cards = root.querySelectorAll('.lf-calc-scenario');
    for (var i = 0; i < cards.length; i += 1) {
      var card = cards[i];
      if (card.getAttribute('data-lf-scenario-ui') === 'done') continue;

      var meta = card.querySelector('.lf-calc-scenario-meta');
      if (!meta) continue;

      var price = formatPrice(card.getAttribute('data-price'));
      var currency = card.getAttribute('data-currency') || 'BYN';
      var advance = card.getAttribute('data-advance');
      var term = card.getAttribute('data-term');
      var points = [];

      if (advance) points.push(advance + '% аванс');
      if (term) points.push(term + ' мес.');

      var parts = [];
      if (price) {
        parts.push('<span class="lf-calc-scenario-price">' + price + ' ' + currency + '</span>');
      }

      if (points.length) {
        parts.push(
          '<span class="lf-calc-scenario-points">' +
            points.map(function (item) {
              return '<span>' + item + '</span>';
            }).join('') +
          '</span>'
        );
      }

      if (parts.length) {
        meta.innerHTML = parts.join('');
      }

      card.setAttribute('data-lf-scenario-ui', 'done');
    }
  }

  function isMobileViewport() {
    return window.matchMedia && window.matchMedia('(max-width: 767px)').matches;
  }

  function buildCollapsedList(sourceList, hiddenWrap, sectionId) {
    var hiddenList = sourceList.cloneNode(false);
    hiddenList.classList.add('lf-mobile-more-list');
    var items = sourceList.querySelectorAll(':scope > li');

    if (items.length < 2) return false;

    for (var i = 1; i < items.length; i += 1) {
      hiddenList.appendChild(items[i].cloneNode(true));
    }

    hiddenWrap.appendChild(hiddenList);
    sourceList.setAttribute('data-lf-mobile-teaser-list', sectionId);
    return true;
  }

  function buildCollapsedSection(section, index) {
    if (!isMobileViewport()) return;
    if (section.getAttribute('data-lf-mobile-teaser') === 'ready') return;
    if (section.id === 'calculator-section' || section.id === 'benefits-section' || section.id === 'contact') return;
    if (section.querySelector('.lf-calc-wrap, .lf-review-panel, .lf-review-card, .lf-contact-grid, .lf-faq-list, .lf-conditions-grid')) return;

    var heading = section.querySelector(':scope > h2, :scope > .lf-h2');
    if (!heading) return;

    var directChildren = [];
    for (var i = 0; i < section.children.length; i += 1) {
      var child = section.children[i];
      if (child === heading) continue;
      directChildren.push(child);
    }

    if (directChildren.length < 3) return;

    var firstParagraph = null;
    var firstList = null;
    for (var j = 0; j < directChildren.length; j += 1) {
      if (!firstParagraph && directChildren[j].tagName === 'P') firstParagraph = directChildren[j];
      if (!firstList && directChildren[j].tagName === 'UL') firstList = directChildren[j];
    }

    if (!firstParagraph && !firstList) return;

    var hiddenWrap = document.createElement('div');
    hiddenWrap.className = 'lf-mobile-more';
    hiddenWrap.id = 'lfMobileMore' + index;

    var appended = false;
    var firstListMoved = false;

    for (var k = 0; k < directChildren.length; k += 1) {
      var node = directChildren[k];
      if (node === firstParagraph) continue;

      if (node === firstList && !firstListMoved) {
        firstListMoved = buildCollapsedList(firstList, hiddenWrap, String(index));
        appended = appended || firstListMoved;
        continue;
      }

      hiddenWrap.appendChild(node);
      appended = true;
    }

    if (!appended || !hiddenWrap.children.length) return;

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'lf-mobile-more-toggle';
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', hiddenWrap.id);
    button.innerHTML = '<span class="lf-mobile-more-toggle-main">Показать полностью</span><span class="lf-mobile-more-toggle-sub">Остальной текст скрыт для удобства чтения</span>';

    button.addEventListener('click', function () {
      var expanded = section.classList.toggle('lf-mobile-more-open');
      button.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      button.querySelector('.lf-mobile-more-toggle-main').textContent = expanded ? 'Свернуть текст' : 'Показать полностью';
      button.querySelector('.lf-mobile-more-toggle-sub').textContent = expanded ? 'Секция раскрыта' : 'Остальной текст скрыт для удобства чтения';
    });

    section.appendChild(hiddenWrap);
    section.appendChild(button);
    section.classList.add('lf-mobile-teaser-section');
    section.setAttribute('data-lf-mobile-teaser', 'ready');
  }

  function enhanceMobileTextSections(root) {
    if (!isMobileViewport()) return;
    var sections = root.querySelectorAll(':scope > section');
    for (var i = 0; i < sections.length; i += 1) {
      buildCollapsedSection(sections[i], i + 1);
    }
  }

  function isLegacyParityPath() {
    var path = String(window.location && window.location.pathname || '').replace(/\/+$/, '');
    return path === '/home/fizlitsa/zhilaya-nedvizhimost';
  }

  function run() {
    var root = document.getElementById('leasing-fl-page');
    if (!root) return;
    root.setAttribute('data-lf-page', 'zhilaya');
    var legacyParityPath = isLegacyParityPath();
    if (!legacyParityPath && document.body && document.body.classList) {
      document.body.classList.add('lf-zhilaya-page');
    }
    if (!legacyParityPath) {
      ensureStylesheet();
      applyCenterCardShell(root);
    }
    enhanceScenarioCards(root);
    enhanceMobileTextSections(root);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();

