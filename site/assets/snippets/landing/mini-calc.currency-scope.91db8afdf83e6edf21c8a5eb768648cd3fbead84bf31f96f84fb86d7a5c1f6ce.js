(function(){
      if (window.__avCalcDerivedBound) return;
      window.__avCalcDerivedBound = true;
      var RULES_CACHE = null;
      var CONFIG_CACHE = null;
      var LEAD_URL = window.LF_LEAD_ENDPOINT || '/assets/snippets/landing/leads_proxy.php';
      var LF_ATTRIBUTION_STORAGE_KEY = 'lf_first_touch_v1';
      var LF_OPENLINE_CONTEXT_STORAGE_KEY = 'lf_openline_context_v1';
      var B24_OPENLINE_LOADER_URL = 'https://cdn-ru.bitrix24.ru/b16464310/crm/site_button/loader_2_rmwa2c.js';
      function fmt(v){
        var n = String(v || '').replace(/[^\d.,-]/g,'').replace(',', '.');
        if (!n) return '0';
        var p = n.split('.');
        p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
        return p.join('.');
      }
      function toNum(v){
        var n = Number(String(v || '').replace(',', '.'));
        return isNaN(n) ? 0 : n;
      }
      function trimText(value){
        var text = String(value == null ? '' : value);
        if (text && text.charCodeAt(0) === 65279) {
          text = text.substring(1);
        }
        if (typeof text.trim === 'function') {
          return text.trim();
        }
        return text.replace(/^\s+/, '').replace(/\s+$/, '');
      }
      function readCookie(name){
        var escaped = String(name || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        var match = document.cookie.match(new RegExp('(?:^|; )' + escaped + '=([^;]*)'));
        return match ? decodeURIComponent(match[1]) : '';
      }
      function safeStorageGet(key){
        try {
          return window.localStorage ? window.localStorage.getItem(key) : '';
        } catch (e) {
          return '';
        }
      }
      function safeStorageSet(key, value){
        try {
          if (window.localStorage) window.localStorage.setItem(key, value);
        } catch (e) {}
      }
      function parseStoredAttribution(raw){
        if (!raw) return {};
        try {
          var parsed = JSON.parse(raw);
          return parsed && typeof parsed === 'object' ? parsed : {};
        } catch (e) {
          return {};
        }
      }
      function buildCurrentAttribution(){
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

        ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'gbraid', 'wbraid', 'yclid'].forEach(function(key){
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
      function appendAttributionParams(target){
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
        return target;
      }
      function safeString(value, maxLen){
        var out = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
        var limit = typeof maxLen === 'number' ? maxLen : 120;
        return out.length > limit ? out.slice(0, limit) : out;
      }
      function normalizeMetricPayload(payload){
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
          out[key] = safeString(value, 180);
        }
        return out;
      }
      function ensureDataLayer(){
        window.dataLayer = window.dataLayer || [];
        return window.dataLayer;
      }
      function createEventId(prefix){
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
      function collectTrafficPayload(){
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
      function collectMiniCalcUserData(){
        var userData = {};
        var phone = trimText((document.getElementById('send-viber') || {}).value || '');
        if (phone && isValidPhone(phone)) userData.phone_number = phone;
        return Object.keys(userData).length ? userData : null;
      }
      function getCanonicalLeadAliasFormType(eventName){
        return eventName === 'lead_calc_submit_success' ? 'calc' : '';
      }
      function pushCanonicalDataLayerEvent(eventName, payload){
        var dataLayer = ensureDataLayer();
        var eventData = { event: eventName };
        for (var key in payload) {
          if (!Object.prototype.hasOwnProperty.call(payload, key)) continue;
          if (payload[key] == null) continue;
          eventData[key] = payload[key];
        }
        dataLayer.push(eventData);
      }
      function pushDataLayer(eventName, payload){
        var dataLayer = ensureDataLayer();
        var eventData = normalizeMetricPayload(payload);
        eventData.event = eventName;
        dataLayer.push(eventData);
      }
      function canUseDirectGtag(){
        return window.LF_USE_DIRECT_GTAG === true && typeof window.gtag === 'function';
      }
      function pushGtag(eventName, payload){
        if (!canUseDirectGtag()) return;
        window.gtag('event', eventName, normalizeMetricPayload(payload));
      }
      function pushRecommendedGa4Event(eventName, payload){
        var formType = getCanonicalLeadAliasFormType(eventName);
        if (!formType) return;

        var aliasPayload = {
          form_name: 'Мини-калькулятор',
          form_id: 'send-viber',
          lead_type: formType,
          product: 'mini-calc',
          lead_source: 'website',
          event_id: createEventId('generate_lead'),
          timestamp: Date.now(),
          traffic: collectTrafficPayload(),
          form_type: formType,
          lf_page: 'mini-calc'
        };
        if (payload && payload.channel) aliasPayload.channel = payload.channel;
        if (payload && payload.delivery_channel) aliasPayload.delivery_channel = payload.delivery_channel;
        if (payload && typeof payload.price === 'number' && isFinite(payload.price)) aliasPayload.value = Math.round(payload.price);
        if (payload && payload.currency) aliasPayload.currency = payload.currency;
        var userData = collectMiniCalcUserData();
        if (userData) aliasPayload.user_data = userData;

        pushCanonicalDataLayerEvent('generate_lead', aliasPayload);
        if (canUseDirectGtag()) {
          var gtagPayload = normalizeMetricPayload(aliasPayload);
          if (typeof aliasPayload.value === 'number') gtagPayload.value = aliasPayload.value;
          if (aliasPayload.currency) gtagPayload.currency = aliasPayload.currency;
          window.gtag('event', 'generate_lead', gtagPayload);
        }
      }
      function pushYandexMetrica(eventName, payload){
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
      function trackMetric(eventName, payload){
        var basePayload = normalizeMetricPayload(payload || {});
        basePayload.lf_page = 'mini-calc';
        basePayload.lf_ts = Date.now();
        var canonicalLeadFormType = getCanonicalLeadAliasFormType(eventName);
        if (!canonicalLeadFormType) {
          pushDataLayer(eventName, basePayload);
          pushGtag(eventName, basePayload);
        }
        pushRecommendedGa4Event(eventName, basePayload);
        pushYandexMetrica(eventName, basePayload);
        if (window.LF_DEBUG_METRICS && window.console && typeof console.log === 'function') {
          console.log('[LF mini-calc metric]', eventName, basePayload);
        }
      }
      function mapCurrency(val){
        if (String(val) === '1') return 'USD';
        if (String(val) === '2') return 'BYN';
        if (String(val) === '3') return 'RUB';
        if (String(val) === '4') return 'EUR';
        return 'BYN';
      }
      function getFallbackMonthlyRate(currency){
        if (currency === 'BYN') return 0.30 / 12;
        if (currency === 'EUR') return 0.025;
        return 0.16 / 12;
      }
      function getClientScope(){
        var active = document.querySelector('.calc-client-option.is-active');
        if (!active) return 'legal';
        return String(active.getAttribute('data-scope') || 'legal') === 'physical' ? 'physical' : 'legal';
      }
      function getClientScopeLabel(scope){
        return scope === 'physical' ? 'Физлицо' : 'Юрлицо / ИП';
      }
      function setClientScope(scope){
        var normalized = scope === 'physical' ? 'physical' : 'legal';
        var nodes = document.querySelectorAll('.calc-client-option');
        for (var i = 0; i < nodes.length; i++){
          var node = nodes[i];
          var isActive = String(node.getAttribute('data-scope') || '') === normalized;
          if (node.classList) {
            if (isActive) node.classList.add('is-active');
            else node.classList.remove('is-active');
          } else {
            node.className = node.className.replace(/\bis-active\b/g, '');
            if (isActive) node.className += ' is-active';
          }
          if (node.setAttribute) node.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        }
      }
      function getConfig(){
        if (CONFIG_CACHE) return CONFIG_CACHE;
        var el = document.getElementById('miniCalcConfig');
        var raw = el ? trimText(el.text || el.textContent || el.innerHTML || '') : '';
        if (!raw) {
          CONFIG_CACHE = {};
          return CONFIG_CACHE;
        }
        try {
          CONFIG_CACHE = JSON.parse(raw);
        } catch (e) {
          CONFIG_CACHE = {};
        }
        return CONFIG_CACHE;
      }
      function applyConfigDefaults(){
        var cfg = getConfig();
        var ps = document.getElementById('ps');
        var val = document.querySelector('#miniCalcPanel #val');
        var sl = document.getElementById('sl');
        var app = document.getElementById('app');
        var vsp = document.getElementById('vsp');
        var rulesNode = document.getElementById('miniCalcRateRules');
        var defaultScope = 'legal';
        if (ps && cfg.priceDefault) ps.value = String(cfg.priceDefault).replace(/[^0-9]/g, '') || ps.value;
        if (app && cfg.advancePercent !== undefined && cfg.advancePercent !== '') app.value = String(cfg.advancePercent).replace(/[^0-9]/g, '') || app.value;
        if (vsp && cfg.buyoutPercent !== undefined && cfg.buyoutPercent !== '') vsp.value = String(cfg.buyoutPercent).replace(/[^0-9]/g, '') || vsp.value;
        if (val && cfg.currencyDefault !== undefined && cfg.currencyDefault !== '') val.value = String(cfg.currencyDefault);
        if (sl && cfg.termDefault !== undefined && cfg.termDefault !== '') {
          var desired = String(cfg.termDefault).replace(/[^0-9]/g, '');
          if (desired) sl.value = desired;
        }
        if (cfg.clientTypeDefault) {
          defaultScope = String(cfg.clientTypeDefault).toLowerCase() === 'physical' ? 'physical' : 'legal';
        }
        setClientScope(defaultScope);
        if (rulesNode && cfg.rateRules) {
          rulesNode.setAttribute('data-rules', String(cfg.rateRules));
        }
      }
      function syncCurrencyLabels(){
        var val = document.querySelector('#miniCalcPanel #val');
        var currency = mapCurrency(val ? val.value : '');
        var ids = ['calcCurrencyBadge','aps-currency','vss-currency','slp-currency'];
        for (var i = 0; i < ids.length; i++){
          var node = document.getElementById(ids[i]);
          if (node) node.innerHTML = currency;
        }
      }
      function safeText(value){
        return String(value == null ? '' : value)
          .replace(/&/g,'&amp;')
          .replace(/</g,'&lt;')
          .replace(/>/g,'&gt;')
          .replace(/"/g,'&quot;');
      }
      function isValidPhone(phone){
        var digits = String(phone || '').replace(/\D/g,'');
        return digits.length >= 11 && digits.length <= 15;
      }
      function buildMiniCalcSnapshot(){
        var ps = document.getElementById('ps');
        var app = document.getElementById('app');
        var vsp = document.getElementById('vsp');
        var sl = document.getElementById('sl');
        var aps = document.getElementById('aps');
        var vss = document.getElementById('vss');
        var slp = document.getElementById('slp');
        var val = document.querySelector('#miniCalcPanel #val');
        var currency = mapCurrency(val ? val.value : '');
        return {
          pageUrl: window.location.href || '',
          title: document.title || 'Мини-калькулятор лизинга',
          clientType: getClientScopeLabel(getClientScope()),
          price: fmt(ps ? ps.value : '0'),
          advancePercent: fmt(app ? app.value : '0'),
          buyoutPercent: fmt(vsp ? vsp.value : '0'),
          term: fmt(sl ? sl.value : '0'),
          advanceAmount: fmt(aps ? aps.value : '0'),
          buyoutAmount: fmt(vss ? vss.value : '0'),
          monthlyPayment: fmt(slp ? slp.value : '0'),
          currency: currency
        };
      }
      function buildMiniCalcExportHtml(snapshot){
        var lt = '\x3C';
        return [
          lt + '!DOCTYPE html>',
          lt + 'html>',
          lt + 'head>',
          lt + 'meta charset="UTF-8">',
          lt + 'title>Расчёт мини-калькулятора' + lt + '/title>',
          lt + 'style>body{font-family:Arial,sans-serif;color:#1f2f46;padding:24px}h1{font-size:22px;margin:0 0 12px}table{border-collapse:collapse;width:100%;max-width:560px}td{padding:10px 12px;border:1px solid #d6deea;font-size:14px}td:first-child{font-weight:700;background:#f7fafc;width:48%}.accent{color:#e0552f;font-weight:700}' + lt + '/style>',
          lt + '/head>',
          lt + 'body>',
          lt + 'h1>Расчёт мини-калькулятора' + lt + '/h1>',
          lt + 'table>',
          lt + 'tr>' + lt + 'td>Страница' + lt + '/td>' + lt + 'td>' + lt + 'a href="' + safeText(snapshot.pageUrl) + '">' + safeText(snapshot.pageUrl) + lt + '/a>' + lt + '/td>' + lt + '/tr>',
          lt + 'tr>' + lt + 'td>Тип клиента' + lt + '/td>' + lt + 'td>' + safeText(snapshot.clientType) + lt + '/td>' + lt + '/tr>',
          lt + 'tr>' + lt + 'td>Стоимость имущества' + lt + '/td>' + lt + 'td>' + safeText(snapshot.price) + ' ' + safeText(snapshot.currency) + lt + '/td>' + lt + '/tr>',
          lt + 'tr>' + lt + 'td>Срок лизинга' + lt + '/td>' + lt + 'td>' + safeText(snapshot.term) + ' мес.' + lt + '/td>' + lt + '/tr>',
          lt + 'tr>' + lt + 'td>Аванс' + lt + '/td>' + lt + 'td>' + safeText(snapshot.advancePercent) + '% / ' + safeText(snapshot.advanceAmount) + ' ' + safeText(snapshot.currency) + lt + '/td>' + lt + '/tr>',
          lt + 'tr>' + lt + 'td>Выкупная стоимость' + lt + '/td>' + lt + 'td>' + safeText(snapshot.buyoutPercent) + '% / ' + safeText(snapshot.buyoutAmount) + ' ' + safeText(snapshot.currency) + lt + '/td>' + lt + '/tr>',
          lt + 'tr>' + lt + 'td>Платёж в месяц' + lt + '/td>' + lt + 'td class="accent">' + safeText(snapshot.monthlyPayment) + ' ' + safeText(snapshot.currency) + lt + '/td>' + lt + '/tr>',
          lt + '/table>',
          lt + '/body>',
          lt + '/html>'
        ].join('');
      }
      function buildMiniCalcLeadPayload(phone){
        var snapshot = buildMiniCalcSnapshot();
        var params = new URLSearchParams();
        var newline = String.fromCharCode(10);
        var comments = [
          'Запрос отправки расчёта из мини-калькулятора',
          'Страница: ' + snapshot.pageUrl,
          'Канал отправки: Viber',
          'Контакт для отправки: ' + phone,
          '',
          'Тип клиента: ' + snapshot.clientType,
          'Стоимость: ' + snapshot.price + ' ' + snapshot.currency,
          'Срок: ' + snapshot.term + ' мес.',
          'Аванс: ' + snapshot.advancePercent + '% (' + snapshot.advanceAmount + ' ' + snapshot.currency + ')',
          'Выкупная: ' + snapshot.buyoutPercent + '% (' + snapshot.buyoutAmount + ' ' + snapshot.currency + ')',
          'Платёж в месяц: ' + snapshot.monthlyPayment + ' ' + snapshot.currency
        ].join(newline);
        params.append('fields[TITLE]', 'Лид с мини-калькулятора: отправка расчёта в Viber');
        params.append('fields[NAME]', 'Клиент мини-калькулятора');
        params.append('fields[PHONE][0][VALUE]', phone);
        params.append('fields[PHONE][0][VALUE_TYPE]', 'WORK');
        params.append('fields[IM][0][VALUE]', phone);
        params.append('fields[IM][0][VALUE_TYPE]', 'VIBER');
        params.append('fields[SOURCE_ID]', 'WEB');
        params.append('fields[COMMENTS]', comments);
        params.append('lf_delivery_channel', 'viber');
        params.append('lf_delivery_contact', phone);
        params.append('lf_calc_export_title', 'Расчёт мини-калькулятора');
        params.append('lf_calc_export_html', buildMiniCalcExportHtml(snapshot));
        params.append('lf_calc_export_summary', [
          'Тип клиента: ' + snapshot.clientType,
          'Стоимость: ' + snapshot.price + ' ' + snapshot.currency,
          'Срок: ' + snapshot.term + ' мес.',
          'Аванс: ' + snapshot.advancePercent + '% / ' + snapshot.advanceAmount + ' ' + snapshot.currency,
          'Выкупная: ' + snapshot.buyoutPercent + '% / ' + snapshot.buyoutAmount + ' ' + snapshot.currency,
          'Платёж в месяц: ' + snapshot.monthlyPayment + ' ' + snapshot.currency
        ].join(' | '));
        appendAttributionParams(params);
        return params;
      }
      function persistOpenlineContext(){
        var snapshot = buildMiniCalcSnapshot();
        var payload = {
          page: window.location.href || '',
          page_title: document.title || '',
          page_key: 'mini-calc',
          client_type: getClientScope(),
          client_type_label: snapshot.clientType || '',
          currency: snapshot.currency || 'BYN',
          price: toNum((snapshot.price || '').replace(/\s+/g, '')),
          advance_percent: toNum((snapshot.advancePercent || '').replace(/\s+/g, '')),
          buyout_percent: toNum((snapshot.buyoutPercent || '').replace(/\s+/g, '')),
          term: toNum((snapshot.term || '').replace(/\s+/g, '')),
          advance_amount: toNum((snapshot.advanceAmount || '').replace(/\s+/g, '')),
          buyout_amount: toNum((snapshot.buyoutAmount || '').replace(/\s+/g, '')),
          monthly: toNum((snapshot.monthlyPayment || '').replace(/\s+/g, '')),
          yclid: buildCurrentAttribution().yclid || '',
          ts: Date.now()
        };
        window.__LF_OPENLINE_CONTEXT__ = payload;
        safeStorageSet(LF_OPENLINE_CONTEXT_STORAGE_KEY, JSON.stringify(payload));
        return payload;
      }
      function sendLead(params){
        return fetch(LEAD_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
          body: params.toString()
        }).then(function(resp){
          return resp.text().then(function(text){
            var raw = trimText(text || '');
            var data = null;
            if (raw) {
              try { data = JSON.parse(raw); } catch (e) {}
            }
            if (!resp.ok) return { ok:false, error:'HTTP ' + resp.status };
            if (data && data.error) return { ok:false, error:data.error_description || data.error };
            if (data && (data.result || data.lead_id || data.ok === true || data.success === true || data.status === 'success')) {
              return { ok:true, result:data.result || data.lead_id || '' };
            }
            return { ok: raw === '' || !(/^\s*</.test(raw)) };
          });
        }).catch(function(err){
          return { ok:false, error:(err && err.message) ? err.message : 'request_failed' };
        });
      }
      function setViberStatus(message, ok){
        var node = document.getElementById('calcViberStatus');
        if (!node) return;
        node.className = 'calc-viber-status' + (message ? (ok ? ' is-success' : ' is-error') : '');
        node.innerHTML = message || '';
      }
      function parseRules(raw){
        var text = String(raw || '').trim();
        if (!text) return [];
        var rows = [];
        var chunks = text.split('||');
        for (var i = 0; i < chunks.length; i++){
          var c = String(chunks[i] || '').trim();
          if (!c) continue;
          var p = c.split('::');
          if (p.length < 5) continue;
          var scopeRaw = String(p[0] || '').toLowerCase();
          var scope = 'legal';
          if (scopeRaw === 'physical') scope = 'physical';
          else if (scopeRaw === 'all' || scopeRaw === 'any' || scopeRaw === 'both') scope = 'all';
          var currency = String(p[1] || '').toUpperCase();
          if (currency === 'RUR') currency = 'RUB';
          var from = parseInt(p[2], 10) || 0;
          var to = parseInt(p[3], 10) || 0;
          var rate = Number(String(p[4] || '').replace(',', '.'));
          if (!from || !to || isNaN(rate)) continue;
          rows.push({scope: scope, currency: currency, from: from, to: to, rate: rate});
        }
        return rows;
      }
      function getRules(){
        if (RULES_CACHE) return RULES_CACHE;
        var el = document.getElementById('miniCalcRateRules');
        var raw = el ? (el.getAttribute('data-rules') || '') : '';
        RULES_CACHE = parseRules(raw);
        return RULES_CACHE;
      }
      function resolveRate(rows, scope, currency, term){
        if (!rows || !rows.length) return null;
        var exact = null;
        var nearest = null;
        var exactAll = null;
        var nearestAll = null;
        var bestDistance = 1e9;
        var bestDistanceAll = 1e9;
        for (var i = 0; i < rows.length; i++){
          var r = rows[i];
          if (r.currency !== currency) continue;
          var isExactScope = r.scope === scope;
          var isAllScope = r.scope === 'all';
          if (!isExactScope && !isAllScope) continue;
          if (term >= r.from && term <= r.to){
            if (isExactScope){
              exact = r;
              break;
            }
            if (!exactAll) exactAll = r;
            continue;
          }
          var d = term < r.from ? (r.from - term) : (term - r.to);
          if (isExactScope && d < bestDistance){
            bestDistance = d;
            nearest = r;
          }
          if (isAllScope && d < bestDistanceAll){
            bestDistanceAll = d;
            nearestAll = r;
          }
        }
        if (exact) return exact.rate;
        if (exactAll) return exactAll.rate;
        if (nearest) return nearest.rate;
        return nearestAll ? nearestAll.rate : null;
      }
      function applyRulesPayment(){
        var ps = document.getElementById('ps');
        var val = document.querySelector('#miniCalcPanel #val');
        var sl = document.getElementById('sl');
        var app = document.getElementById('app');
        var vsp = document.getElementById('vsp');
        var aps = document.getElementById('aps');
        var vss = document.getElementById('vss');
        var slp = document.getElementById('slp');
        if (!ps || !val || !sl || !app || !vsp || !slp) return;

        var price = Math.max(0, toNum(ps.value));
        var term = Math.max(1, parseInt(sl.value, 10) || 36);
        var advancePercent = Math.max(0, Math.min(99, toNum(app.value)));
        var buyoutPercent = Math.max(0, Math.min(99, toNum(vsp.value)));
        var currency = mapCurrency(val.value);
        var rules = getRules();
        var scope = getClientScope();
        var rate = resolveRate(rules, scope, currency, term);

        var advanceAmount = price * advancePercent / 100;
        var buyoutAmount = price * buyoutPercent / 100;
        var financed = Math.max(0, price - advanceAmount - buyoutAmount);
        var monthlyRate = rate == null ? getFallbackMonthlyRate(currency) : (rate / 12 / 100);
        var payment = 0;

        if (monthlyRate > 0){
          var factor = Math.pow(1 + monthlyRate, term);
          payment = financed * (monthlyRate * factor) / (factor - 1);
        } else {
          payment = financed / term;
        }

        if (aps) aps.value = String(Math.round(advanceAmount));
        if (vss) vss.value = String(Math.round(buyoutAmount));
        slp.value = String(Math.round(Math.max(0, payment)));
      }
      function upd(){
        var aps = document.getElementById('aps');
        var vss = document.getElementById('vss');
        var a = document.getElementById('aps-view');
        var v = document.getElementById('vss-view');
        if (a && aps) a.textContent = fmt(aps.value);
        if (v && vss) v.textContent = fmt(vss.value);
        syncCurrencyLabels();
      }
      var timer = null;
      function recalc(){
        if (timer) clearTimeout(timer);
        timer = setTimeout(function(){
          applyRulesPayment();
          upd();
        }, 80);
      }
      function findLeadCaptureTarget(){
        var contactInput = document.getElementById('contactLeadName') || document.getElementById('contactLeadPhone');
        if (contactInput) {
          return {
            section: document.getElementById('contactLeadForm') || document.getElementById('contact'),
            input: contactInput,
            status: document.getElementById('contactLeadStatus')
          };
        }
        var calcInput = document.getElementById('calcLeadName') || document.getElementById('calcLeadPhone');
        if (calcInput) {
          return {
            section: document.getElementById('calcLeadForm') || document.getElementById('calculator-section'),
            input: calcInput,
            status: document.getElementById('calcLeadStatus')
          };
        }
        return null;
      }
      function redirectDiscussToLeadCapture(){
        var target = findLeadCaptureTarget();
        if (!target) return false;
        var scrollNode = target.section || target.input;
        if (scrollNode && typeof scrollNode.scrollIntoView === 'function') {
          try {
            scrollNode.scrollIntoView({ behavior:'smooth', block:'start' });
          } catch (e) {
            scrollNode.scrollIntoView();
          }
        }
        if (target.status) {
          target.status.className = 'lf-calc-status ok';
          target.status.textContent = 'Чтобы обсудить сделку, заполните имя и телефон.';
        }
        if (target.input) {
          setTimeout(function(){
            try {
              target.input.focus();
              if (typeof target.input.select === 'function') target.input.select();
            } catch (e) {}
          }, 260);
        }
        return true;
      }
      function shouldUseLeadCaptureDiscuss(trigger){
        if (!trigger) return false;
        var path = String((window.location && window.location.pathname) || '').toLowerCase();
        if (path.indexOf('/home/lessees/leasing_objects/special_vehicle') === -1) return false;
        if (!findLeadCaptureTarget()) return false;
        var captureMode = String(trigger.getAttribute('data-lf-contact-capture') || '').trim();
        if (captureMode) return true;
        var href = String(trigger.getAttribute('href') || '').trim().toLowerCase();
        return href === '#contact';
      }
      function ensureOpenlineWidgetLoader(callback){
        if (document.querySelector('script[src*="cdn-ru.bitrix24.ru/b16464310/crm/site_button/loader_2_rmwa2c.js"]')) {
          if (typeof callback === 'function') callback();
          return;
        }
        var script = document.createElement('script');
        script.id = 'lf-b24-openline-sitebutton-loader';
        script.type = 'text/javascript';
        script.async = true;
        script.src = B24_OPENLINE_LOADER_URL + '?' + ((Date.now() / 180000) | 0);
        script.onload = function(){
          if (typeof callback === 'function') callback();
        };
        script.onerror = function(){
          if (typeof callback === 'function') callback();
        };
        (document.body || document.documentElement || document.head).appendChild(script);
      }
      function tryOpenlineApi(){
        if (window.BXLiveChat && typeof window.BXLiveChat.open === 'function') {
          try {
            window.BXLiveChat.open();
            return true;
          } catch (err) {}
        }
        if (!window.BX24) return false;
        var apiCalls = ['openMessenger', 'openChat', 'openLink', 'openSlider', 'openLine', 'showOpenLine'];
        for (var i = 0; i < apiCalls.length; i++) {
          var fn = apiCalls[i];
          if (typeof window.BX24[fn] !== 'function') continue;
          try {
            window.BX24[fn]();
            return true;
          } catch (err) {}
        }
        return false;
      }
      function tryOpenlineDom(trigger){
        var selectors = [
          '.b24-widget-button-social-item.b24-widget-button-openline_livechat',
          '.b24-widget-button-social-item.b24-widget-button-openline',
          '.b24-widget-button-openline_livechat',
          '.b24-widget-button-openline',
          '.b24-widget-button-popup',
          '.b24-widget-button-inner-mask',
          '.b24-widget-button-position-bottom-right',
          '.b24-widget-button',
          '.b24-widget-button-wrapper',
          '.b24-widget-button-block',
          '.b24-widget-button-shadow',
          '.b24-widget-button-inner',
          '.b24-widget-button-click',
          '.bx-livechat-head',
          '.bx-livechat-control-btn',
          '[data-b24-open-line]',
          '[data-b24-openline]',
          '[data-b24-open-line-btn]',
          '[title*="чат"]',
          '[aria-label*="чат"]'
        ];
        for (var i = 0; i < selectors.length; i++) {
          var el = document.querySelector(selectors[i]);
          if (!el || el === trigger || typeof el.click !== 'function') continue;
          try {
            el.click();
            return true;
          } catch (err) {}
        }
        return false;
      }
      function miniDiscussContactUrl(){
        var snapshot = buildMiniCalcSnapshot();
        // Public calculator values only; never copy URL query, contacts or storage.
        snapshot.pageUrl = window.location.pathname;
        snapshot.title = String(document.title || '').slice(0, 180);
        return '/home/company/contacts/#mini-calc=' + encodeURIComponent(JSON.stringify(snapshot));
      }
      function openMiniCalcOpenline(trigger, source){
        if (!trigger) return false;
        if (shouldUseLeadCaptureDiscuss(trigger)) {
          redirectDiscussToLeadCapture();
          trackMetric('lead_capture_redirect', {
            source: source || 'mini_calc_discuss_button',
            calc_context_ready: 1
          });
          return false;
        }
        // The site's accepted C1 backend is primary, independent of third-party chat.
        // This navigation never sends a lead; the visitor still reviews and submits.
        window.location.assign(miniDiscussContactUrl());
        return false;
      }
      function bindDiscussButton(){
        var btn = document.getElementById('calcDiscussBtn');
        if (!btn || btn.__calcOpenlineBound) return;
        btn.__calcOpenlineBound = true;
        btn.onclick = function(e){
          if (e && e.preventDefault) e.preventDefault();
          applyRulesPayment();
          upd();
          openMiniCalcOpenline(btn, 'direct_bind');
          return false;
        };
      }
      window.__avMiniCalcOpenline = function(trigger){
        applyRulesPayment();
        upd();
        return openMiniCalcOpenline(trigger || document.getElementById('calcDiscussBtn'), 'inline_fallback');
      };
      function bindViberSend(){
        var toggle = document.getElementById('calcViberToggleBtn');
        var panel = document.getElementById('calcViberPanel');
        var phone = document.getElementById('calcViberPhone');
        var submit = document.getElementById('calcViberSubmitBtn');
        if (!toggle || !panel || !phone || !submit || toggle.__calcViberBound) return;
        toggle.__calcViberBound = true;
        function setPanel(open){
          panel.className = open ? 'calc-viber-panel is-open' : 'calc-viber-panel';
          if (open) {
            setTimeout(function(){ try { phone.focus(); } catch (e) {} }, 30);
          }
        }
        toggle.onclick = function(e){
          if (e && e.preventDefault) e.preventDefault();
          var open = panel.className.indexOf('is-open') === -1;
          setPanel(open);
          if (!open) setViberStatus('', true);
          return false;
        };
        phone.oninput = function(){
          this.value = String(this.value || '').replace(/[^0-9+()\-\s]/g,'');
        };
        submit.onclick = function(e){
          if (e && e.preventDefault) e.preventDefault();
          var value = trimText(phone.value || '');
          if (!isValidPhone(value)) {
            setViberStatus('Введите номер в формате +375 (__) ___-__-__.', false);
            return false;
          }
          applyRulesPayment();
          upd();
          submit.className += submit.className.indexOf(' is-pending') === -1 ? ' is-pending' : '';
          setViberStatus('Отправка...', true);
          sendLead(buildMiniCalcLeadPayload(value)).then(function(result){
            submit.className = String(submit.className || '').replace(' is-pending', '').replace('is-pending', '');
            if (result.ok) {
              var snapshot = buildMiniCalcSnapshot();
              trackMetric('lead_calc_submit_success', {
                channel: 'viber',
                delivery_channel: 'viber',
                client_type: getClientScope(),
                calc_client_type: snapshot.clientType,
                currency: snapshot.currency,
                price: snapshot.price,
                has_result_id: !!result.result
              });
              setViberStatus('Запрос на отправку расчёта принят. Данные и расчёт добавлены в лид.', true);
              phone.value = '';
              return;
            }
            setViberStatus('Не удалось отправить заявку: ' + (result.error || 'unknown_error'), false);
          });
          return false;
        };
      }
      function bindRangePair(inputId, rangeId, options){
        var input = document.getElementById(inputId);
        var range = document.getElementById(rangeId);
        if (!input || !range) return;
        var min = options && typeof options.min === 'number' ? options.min : parseInt(range.min, 10) || 0;
        var max = options && typeof options.max === 'number' ? options.max : parseInt(range.max, 10) || 100;
        var step = options && typeof options.step === 'number' ? options.step : parseInt(range.step, 10) || 1;
        function clampValue(value){
          var n = parseInt(String(value || '').replace(/[^0-9]/g, ''), 10);
          if (isNaN(n)) n = min;
          n = Math.max(min, Math.min(max, n));
          if (step > 1) n = Math.round((n - min) / step) * step + min;
          return Math.max(min, Math.min(max, n));
        }
        function syncFromInput(){
          var value = clampValue(input.value);
          input.value = String(value);
          range.value = String(value);
          recalc();
        }
        function syncFromRange(){
          input.value = String(clampValue(range.value));
          range.value = input.value;
          recalc();
        }
        input.addEventListener('input', syncFromInput);
        input.addEventListener('change', syncFromInput);
        range.addEventListener('input', syncFromRange);
        range.addEventListener('change', syncFromRange);
        syncFromInput();
      }
      window.__avCalcRecalc = function(){
        applyRulesPayment();
        upd();
      };
      window.jsCalc = window.__avCalcRecalc;
      ['ps','val','sl','app','vsp'].forEach(function(id){
        var el = document.querySelector('#miniCalcPanel [id="' + id + '"]');
        if (!el) return;
        el.addEventListener('input', recalc);
        el.addEventListener('change', recalc);
      });
      applyConfigDefaults();
      bindRangePair('ps', 'ps-range', { min: 10000, max: 1000000, step: 1000 });
      bindRangePair('app', 'app-range', { min: 0, max: 40, step: 1 });
      bindRangePair('vsp', 'vsp-range', { min: 0, max: 25, step: 1 });
      bindRangePair('sl', 'sl-range', { min: 12, max: 60, step: 12 });
      var clientNodes = document.querySelectorAll('.calc-client-option');
      for (var i = 0; i < clientNodes.length; i++){
        (function(node){
          node.onclick = function(){
            setClientScope(node.getAttribute('data-scope') || 'legal');
            recalc();
          };
        })(clientNodes[i]);
      }
      bindDiscussButton();
      bindViberSend();
      applyRulesPayment();
      upd();
    })();
(function(){
      if (window.__avCalcDerivedBound) return;
      window.__avCalcDerivedBound = true;
      var RULES_CACHE = null;
      var BYN_RATES = {BYN: 1};
      var BYN_RATES_LOADING = null;
      var CONFIG_CACHE = null;
      var LEAD_URL = window.LF_LEAD_ENDPOINT || '/assets/snippets/landing/leads_proxy.php';
      var LF_ATTRIBUTION_STORAGE_KEY = 'lf_first_touch_v1';
      var LF_OPENLINE_CONTEXT_STORAGE_KEY = 'lf_openline_context_v1';
      var B24_OPENLINE_LOADER_URL = 'https://cdn-ru.bitrix24.ru/b16464310/crm/site_button/loader_2_rmwa2c.js';
      function fmt(v){
        var n = String(v || '').replace(/[^\d.,-]/g,'').replace(',', '.');
        if (!n) return '0';
        var p = n.split('.');
        p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
        return p.join('.');
      }
      function toNum(v){
        var n = Number(String(v || '').replace(',', '.'));
        return isNaN(n) ? 0 : n;
      }
      function trimText(value){
        var text = String(value == null ? '' : value);
        if (text && text.charCodeAt(0) === 65279) {
          text = text.substring(1);
        }
        if (typeof text.trim === 'function') {
          return text.trim();
        }
        return text.replace(/^\s+/, '').replace(/\s+$/, '');
      }
      function readCookie(name){
        var escaped = String(name || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        var match = document.cookie.match(new RegExp('(?:^|; )' + escaped + '=([^;]*)'));
        return match ? decodeURIComponent(match[1]) : '';
      }
      function safeStorageGet(key){
        try {
          return window.localStorage ? window.localStorage.getItem(key) : '';
        } catch (e) {
          return '';
        }
      }
      function safeStorageSet(key, value){
        try {
          if (window.localStorage) window.localStorage.setItem(key, value);
        } catch (e) {}
      }
      function parseStoredAttribution(raw){
        if (!raw) return {};
        try {
          var parsed = JSON.parse(raw);
          return parsed && typeof parsed === 'object' ? parsed : {};
        } catch (e) {
          return {};
        }
      }
      function buildCurrentAttribution(){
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

        ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'gbraid', 'wbraid', 'yclid'].forEach(function(key){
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
      function appendAttributionParams(target){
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
        return target;
      }
      function safeString(value, maxLen){
        var out = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
        var limit = typeof maxLen === 'number' ? maxLen : 120;
        return out.length > limit ? out.slice(0, limit) : out;
      }
      function normalizeMetricPayload(payload){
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
          out[key] = safeString(value, 180);
        }
        return out;
      }
      function ensureDataLayer(){
        window.dataLayer = window.dataLayer || [];
        return window.dataLayer;
      }
      function createEventId(prefix){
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
      function collectTrafficPayload(){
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
      function collectMiniCalcUserData(){
        var userData = {};
        var phone = trimText((document.getElementById('send-viber') || {}).value || '');
        if (phone && isValidPhone(phone)) userData.phone_number = phone;
        return Object.keys(userData).length ? userData : null;
      }
      function getCanonicalLeadAliasFormType(eventName){
        return eventName === 'lead_calc_submit_success' ? 'calc' : '';
      }
      function pushCanonicalDataLayerEvent(eventName, payload){
        var dataLayer = ensureDataLayer();
        var eventData = { event: eventName };
        for (var key in payload) {
          if (!Object.prototype.hasOwnProperty.call(payload, key)) continue;
          if (payload[key] == null) continue;
          eventData[key] = payload[key];
        }
        dataLayer.push(eventData);
      }
      function pushDataLayer(eventName, payload){
        var dataLayer = ensureDataLayer();
        var eventData = normalizeMetricPayload(payload);
        eventData.event = eventName;
        dataLayer.push(eventData);
      }
      function canUseDirectGtag(){
        return window.LF_USE_DIRECT_GTAG === true && typeof window.gtag === 'function';
      }
      function pushGtag(eventName, payload){
        if (!canUseDirectGtag()) return;
        window.gtag('event', eventName, normalizeMetricPayload(payload));
      }
      function pushRecommendedGa4Event(eventName, payload){
        var formType = getCanonicalLeadAliasFormType(eventName);
        if (!formType) return;

        var aliasPayload = {
          form_name: 'Мини-калькулятор',
          form_id: 'send-viber',
          lead_type: formType,
          product: 'mini-calc',
          lead_source: 'website',
          event_id: createEventId('generate_lead'),
          timestamp: Date.now(),
          traffic: collectTrafficPayload(),
          form_type: formType,
          lf_page: 'mini-calc'
        };
        if (payload && payload.channel) aliasPayload.channel = payload.channel;
        if (payload && payload.delivery_channel) aliasPayload.delivery_channel = payload.delivery_channel;
        if (payload && typeof payload.price === 'number' && isFinite(payload.price)) aliasPayload.value = Math.round(payload.price);
        if (payload && payload.currency) aliasPayload.currency = payload.currency;
        var userData = collectMiniCalcUserData();
        if (userData) aliasPayload.user_data = userData;

        pushCanonicalDataLayerEvent('generate_lead', aliasPayload);
        if (canUseDirectGtag()) {
          var gtagPayload = normalizeMetricPayload(aliasPayload);
          if (typeof aliasPayload.value === 'number') gtagPayload.value = aliasPayload.value;
          if (aliasPayload.currency) gtagPayload.currency = aliasPayload.currency;
          window.gtag('event', 'generate_lead', gtagPayload);
        }
      }
      function pushYandexMetrica(eventName, payload){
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
      function trackMetric(eventName, payload){
        var basePayload = normalizeMetricPayload(payload || {});
        basePayload.lf_page = 'mini-calc';
        basePayload.lf_ts = Date.now();
        var canonicalLeadFormType = getCanonicalLeadAliasFormType(eventName);
        if (!canonicalLeadFormType) {
          pushDataLayer(eventName, basePayload);
          pushGtag(eventName, basePayload);
        }
        pushRecommendedGa4Event(eventName, basePayload);
        pushYandexMetrica(eventName, basePayload);
        if (window.LF_DEBUG_METRICS && window.console && typeof console.log === 'function') {
          console.log('[LF mini-calc metric]', eventName, basePayload);
        }
      }
      function mapCurrency(val){
        if (String(val) === '1') return 'USD';
        if (String(val) === '2') return 'BYN';
        if (String(val) === '3') return 'RUB';
        if (String(val) === '4') return 'EUR';
        return 'BYN';
      }
      function getFallbackMonthlyRate(currency){
        if (currency === 'BYN') return 0.30 / 12;
        if (currency === 'EUR') return 0.025;
        return 0.16 / 12;
      }
      function getClientScope(){
        var active = document.querySelector('.calc-client-option.is-active');
        if (!active) return 'legal';
        return String(active.getAttribute('data-scope') || 'legal') === 'physical' ? 'physical' : 'legal';
      }
      function getClientScopeLabel(scope){
        return scope === 'physical' ? 'Физлицо' : 'Юрлицо / ИП';
      }
      function setClientScope(scope){
        var normalized = scope === 'physical' ? 'physical' : 'legal';
        var nodes = document.querySelectorAll('.calc-client-option');
        for (var i = 0; i < nodes.length; i++){
          var node = nodes[i];
          var isActive = String(node.getAttribute('data-scope') || '') === normalized;
          if (node.classList) {
            if (isActive) node.classList.add('is-active');
            else node.classList.remove('is-active');
          } else {
            node.className = node.className.replace(/\bis-active\b/g, '');
            if (isActive) node.className += ' is-active';
          }
          if (node.setAttribute) node.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        }
      }
      function getConfig(){
        if (CONFIG_CACHE) return CONFIG_CACHE;
        var el = document.getElementById('miniCalcConfig');
        var raw = el ? trimText(el.text || el.textContent || el.innerHTML || '') : '';
        if (!raw) {
          CONFIG_CACHE = {};
          return CONFIG_CACHE;
        }
        try {
          CONFIG_CACHE = JSON.parse(raw);
        } catch (e) {
          CONFIG_CACHE = {};
        }
        return CONFIG_CACHE;
      }
      function applyConfigDefaults(){
        var cfg = getConfig();
        var ps = document.getElementById('ps');
        var val = document.querySelector('#miniCalcPanel #val');
        var sl = document.getElementById('sl');
        var app = document.getElementById('app');
        var vsp = document.getElementById('vsp');
        var rulesNode = document.getElementById('miniCalcRateRules');
        var defaultScope = 'legal';
        if (ps && cfg.priceDefault) ps.value = String(cfg.priceDefault).replace(/[^0-9]/g, '') || ps.value;
        if (app && cfg.advancePercent !== undefined && cfg.advancePercent !== '') app.value = String(cfg.advancePercent).replace(/[^0-9]/g, '') || app.value;
        if (vsp && cfg.buyoutPercent !== undefined && cfg.buyoutPercent !== '') vsp.value = String(cfg.buyoutPercent).replace(/[^0-9]/g, '') || vsp.value;
        if (val && cfg.currencyDefault !== undefined && cfg.currencyDefault !== '') val.value = String(cfg.currencyDefault);
        if (sl && cfg.termDefault !== undefined && cfg.termDefault !== '') {
          var desired = String(cfg.termDefault).replace(/[^0-9]/g, '');
          if (desired) sl.value = desired;
        }
        if (cfg.clientTypeDefault) {
          defaultScope = String(cfg.clientTypeDefault).toLowerCase() === 'physical' ? 'physical' : 'legal';
        }
        setClientScope(defaultScope);
        if (rulesNode && cfg.rateRules) {
          rulesNode.setAttribute('data-rules', String(cfg.rateRules));
        }
      }
      function syncCurrencyLabels(){
        var val = document.querySelector('#miniCalcPanel #val');
        var currency = mapCurrency(val ? val.value : '');
        var ids = ['calcCurrencyBadge','aps-currency','vss-currency','slp-currency'];
        for (var i = 0; i < ids.length; i++){
          var node = document.getElementById(ids[i]);
          if (node) node.innerHTML = currency;
        }
      }
      function safeText(value){
        return String(value == null ? '' : value)
          .replace(/&/g,'&amp;')
          .replace(/</g,'&lt;')
          .replace(/>/g,'&gt;')
          .replace(/"/g,'&quot;');
      }
      function isValidPhone(phone){
        var digits = String(phone || '').replace(/\D/g,'');
        return digits.length >= 11 && digits.length <= 15;
      }
      function buildMiniCalcSnapshot(){
        var ps = document.getElementById('ps');
        var app = document.getElementById('app');
        var vsp = document.getElementById('vsp');
        var sl = document.getElementById('sl');
        var aps = document.getElementById('aps');
        var vss = document.getElementById('vss');
        var slp = document.getElementById('slp');
        var val = document.querySelector('#miniCalcPanel #val');
        var currency = mapCurrency(val ? val.value : '');
        return {
          pageUrl: window.location.href || '',
          title: document.title || 'Мини-калькулятор лизинга',
          clientType: getClientScopeLabel(getClientScope()),
          price: fmt(ps ? ps.value : '0'),
          advancePercent: fmt(app ? app.value : '0'),
          buyoutPercent: fmt(vsp ? vsp.value : '0'),
          term: fmt(sl ? sl.value : '0'),
          advanceAmount: fmt(aps ? aps.value : '0'),
          buyoutAmount: fmt(vss ? vss.value : '0'),
          monthlyPayment: fmt(slp ? slp.value : '0'),
          currency: currency
        };
      }
      function buildMiniCalcExportHtml(snapshot){
        var lt = '\x3C';
        return [
          lt + '!DOCTYPE html>',
          lt + 'html>',
          lt + 'head>',
          lt + 'meta charset="UTF-8">',
          lt + 'title>Расчёт мини-калькулятора' + lt + '/title>',
          lt + 'style>body{font-family:Arial,sans-serif;color:#1f2f46;padding:24px}h1{font-size:22px;margin:0 0 12px}table{border-collapse:collapse;width:100%;max-width:560px}td{padding:10px 12px;border:1px solid #d6deea;font-size:14px}td:first-child{font-weight:700;background:#f7fafc;width:48%}.accent{color:#e0552f;font-weight:700}' + lt + '/style>',
          lt + '/head>',
          lt + 'body>',
          lt + 'h1>Расчёт мини-калькулятора' + lt + '/h1>',
          lt + 'table>',
          lt + 'tr>' + lt + 'td>Страница' + lt + '/td>' + lt + 'td>' + lt + 'a href="' + safeText(snapshot.pageUrl) + '">' + safeText(snapshot.pageUrl) + lt + '/a>' + lt + '/td>' + lt + '/tr>',
          lt + 'tr>' + lt + 'td>Тип клиента' + lt + '/td>' + lt + 'td>' + safeText(snapshot.clientType) + lt + '/td>' + lt + '/tr>',
          lt + 'tr>' + lt + 'td>Стоимость имущества' + lt + '/td>' + lt + 'td>' + safeText(snapshot.price) + ' ' + safeText(snapshot.currency) + lt + '/td>' + lt + '/tr>',
          lt + 'tr>' + lt + 'td>Срок лизинга' + lt + '/td>' + lt + 'td>' + safeText(snapshot.term) + ' мес.' + lt + '/td>' + lt + '/tr>',
          lt + 'tr>' + lt + 'td>Аванс' + lt + '/td>' + lt + 'td>' + safeText(snapshot.advancePercent) + '% / ' + safeText(snapshot.advanceAmount) + ' ' + safeText(snapshot.currency) + lt + '/td>' + lt + '/tr>',
          lt + 'tr>' + lt + 'td>Выкупная стоимость' + lt + '/td>' + lt + 'td>' + safeText(snapshot.buyoutPercent) + '% / ' + safeText(snapshot.buyoutAmount) + ' ' + safeText(snapshot.currency) + lt + '/td>' + lt + '/tr>',
          lt + 'tr>' + lt + 'td>Платёж в месяц' + lt + '/td>' + lt + 'td class="accent">' + safeText(snapshot.monthlyPayment) + ' ' + safeText(snapshot.currency) + lt + '/td>' + lt + '/tr>',
          lt + '/table>',
          lt + '/body>',
          lt + '/html>'
        ].join('');
      }
      function buildMiniCalcLeadPayload(phone){
        var snapshot = buildMiniCalcSnapshot();
        var params = new URLSearchParams();
        var newline = String.fromCharCode(10);
        var comments = [
          'Запрос отправки расчёта из мини-калькулятора',
          'Страница: ' + snapshot.pageUrl,
          'Канал отправки: Viber',
          'Контакт для отправки: ' + phone,
          '',
          'Тип клиента: ' + snapshot.clientType,
          'Стоимость: ' + snapshot.price + ' ' + snapshot.currency,
          'Срок: ' + snapshot.term + ' мес.',
          'Аванс: ' + snapshot.advancePercent + '% (' + snapshot.advanceAmount + ' ' + snapshot.currency + ')',
          'Выкупная: ' + snapshot.buyoutPercent + '% (' + snapshot.buyoutAmount + ' ' + snapshot.currency + ')',
          'Платёж в месяц: ' + snapshot.monthlyPayment + ' ' + snapshot.currency
        ].join(newline);
        params.append('fields[TITLE]', 'Лид с мини-калькулятора: отправка расчёта в Viber');
        params.append('fields[NAME]', 'Клиент мини-калькулятора');
        params.append('fields[PHONE][0][VALUE]', phone);
        params.append('fields[PHONE][0][VALUE_TYPE]', 'WORK');
        params.append('fields[IM][0][VALUE]', phone);
        params.append('fields[IM][0][VALUE_TYPE]', 'VIBER');
        params.append('fields[SOURCE_ID]', 'WEB');
        params.append('fields[COMMENTS]', comments);
        params.append('lf_delivery_channel', 'viber');
        params.append('lf_delivery_contact', phone);
        params.append('lf_calc_export_title', 'Расчёт мини-калькулятора');
        params.append('lf_calc_export_html', buildMiniCalcExportHtml(snapshot));
        params.append('lf_calc_export_summary', [
          'Тип клиента: ' + snapshot.clientType,
          'Стоимость: ' + snapshot.price + ' ' + snapshot.currency,
          'Срок: ' + snapshot.term + ' мес.',
          'Аванс: ' + snapshot.advancePercent + '% / ' + snapshot.advanceAmount + ' ' + snapshot.currency,
          'Выкупная: ' + snapshot.buyoutPercent + '% / ' + snapshot.buyoutAmount + ' ' + snapshot.currency,
          'Платёж в месяц: ' + snapshot.monthlyPayment + ' ' + snapshot.currency
        ].join(' | '));
        appendAttributionParams(params);
        return params;
      }
      function persistOpenlineContext(){
        var snapshot = buildMiniCalcSnapshot();
        var payload = {
          page: window.location.href || '',
          page_title: document.title || '',
          page_key: 'mini-calc',
          client_type: getClientScope(),
          client_type_label: snapshot.clientType || '',
          currency: snapshot.currency || 'BYN',
          price: toNum((snapshot.price || '').replace(/\s+/g, '')),
          advance_percent: toNum((snapshot.advancePercent || '').replace(/\s+/g, '')),
          buyout_percent: toNum((snapshot.buyoutPercent || '').replace(/\s+/g, '')),
          term: toNum((snapshot.term || '').replace(/\s+/g, '')),
          advance_amount: toNum((snapshot.advanceAmount || '').replace(/\s+/g, '')),
          buyout_amount: toNum((snapshot.buyoutAmount || '').replace(/\s+/g, '')),
          monthly: toNum((snapshot.monthlyPayment || '').replace(/\s+/g, '')),
          yclid: buildCurrentAttribution().yclid || '',
          ts: Date.now()
        };
        window.__LF_OPENLINE_CONTEXT__ = payload;
        safeStorageSet(LF_OPENLINE_CONTEXT_STORAGE_KEY, JSON.stringify(payload));
        return payload;
      }
      function sendLead(params){
        return fetch(LEAD_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
          body: params.toString()
        }).then(function(resp){
          return resp.text().then(function(text){
            var raw = trimText(text || '');
            var data = null;
            if (raw) {
              try { data = JSON.parse(raw); } catch (e) {}
            }
            if (!resp.ok) return { ok:false, error:'HTTP ' + resp.status };
            if (data && data.error) return { ok:false, error:data.error_description || data.error };
            if (data && (data.result || data.lead_id || data.ok === true || data.success === true || data.status === 'success')) {
              return { ok:true, result:data.result || data.lead_id || '' };
            }
            return { ok: raw === '' || !(/^\s*</.test(raw)) };
          });
        }).catch(function(err){
          return { ok:false, error:(err && err.message) ? err.message : 'request_failed' };
        });
      }
      function setViberStatus(message, ok){
        var node = document.getElementById('calcViberStatus');
        if (!node) return;
        node.className = 'calc-viber-status' + (message ? (ok ? ' is-success' : ' is-error') : '');
        node.innerHTML = message || '';
      }
      function parseRules(raw){
        var text = String(raw || '').trim();
        if (!text) return [];
        var rows = [];
        var chunks = text.split('||');
        for (var i = 0; i < chunks.length; i++){
          var c = String(chunks[i] || '').trim();
          if (!c) continue;
          var p = c.split('::');
          if (p.length < 5) continue;
          var scopeRaw = String(p[0] || '').toLowerCase();
          var scope = 'legal';
          if (scopeRaw === 'physical') scope = 'physical';
          else if (scopeRaw === 'all' || scopeRaw === 'any' || scopeRaw === 'both') scope = 'all';
          var currency = String(p[1] || '').toUpperCase();
          if (currency === 'RUR') currency = 'RUB';
          var from = parseInt(p[2], 10) || 0;
          var to = parseInt(p[3], 10) || 0;
          var rate = Number(String(p[4] || '').replace(',', '.'));
          if (!from || !to || isNaN(rate)) continue;
          var amountFrom = p.length > 6 && String(p[6] || '').trim() !== '' ? toNum(p[6]) : 0;
          var amountTo = p.length > 7 && String(p[7] || '').trim() !== '' ? toNum(p[7]) : 0;
          if (amountTo > 0 && amountTo < amountFrom) continue;
          rows.push({scope: scope, currency: currency, from: from, to: to, rate: rate, amountFrom: amountFrom, amountTo: amountTo});
        }
        return rows;
      }
      function getRules(){
        if (RULES_CACHE) return RULES_CACHE;
        var el = document.getElementById('miniCalcRateRules');
        var raw = el ? (el.getAttribute('data-rules') || '') : '';
        RULES_CACHE = parseRules(raw);
        return RULES_CACHE;
      }
      function loadBynRates(){
        if (BYN_RATES_LOADING || Object.keys(BYN_RATES).length > 1) return BYN_RATES_LOADING || Promise.resolve(BYN_RATES);
        if (!window.fetch) return Promise.resolve(BYN_RATES);
        BYN_RATES_LOADING = window.fetch('https://api.nbrb.by/exrates/rates?periodicity=0', {cache: 'no-store'})
          .then(function(response){ return response.ok ? response.json() : []; })
          .then(function(rows){
            for (var i = 0; i < rows.length; i++){
              var code = String(rows[i].Cur_Abbreviation || '').toUpperCase();
              var scale = Number(rows[i].Cur_Scale) || 1;
              var official = Number(rows[i].Cur_OfficialRate);
              if (code && official > 0) BYN_RATES[code] = official / scale;
            }
            return BYN_RATES;
          })
          .catch(function(){ return BYN_RATES; });
        return BYN_RATES_LOADING;
      }
      function getAmountByn(price, currency){
        var rate = BYN_RATES[currency];
        return rate && price > 0 ? price * rate : null;
      }
      function resolveRate(rows, scope, currency, term, amountByn){
        if (!rows || !rows.length) return null;
        var exact = null;
        var nearest = null;
        var exactAll = null;
        var nearestAll = null;
        var bestDistance = 1e9;
        var bestDistanceAll = 1e9;
        for (var i = 0; i < rows.length; i++){
          var r = rows[i];
          if (r.currency !== currency) continue;
          if ((r.amountFrom || r.amountTo) && (amountByn == null || amountByn < r.amountFrom || (r.amountTo > 0 && amountByn > r.amountTo))) continue;
          var isExactScope = r.scope === scope;
          var isAllScope = r.scope === 'all';
          if (!isExactScope && !isAllScope) continue;
          if (term >= r.from && term <= r.to){
            if (isExactScope){
              exact = r;
              break;
            }
            if (!exactAll) exactAll = r;
            continue;
          }
          var d = term < r.from ? (r.from - term) : (term - r.to);
          if (isExactScope && d < bestDistance){
            bestDistance = d;
            nearest = r;
          }
          if (isAllScope && d < bestDistanceAll){
            bestDistanceAll = d;
            nearestAll = r;
          }
        }
        if (exact) return exact.rate;
        if (exactAll) return exactAll.rate;
        if (nearest) return nearest.rate;
        return nearestAll ? nearestAll.rate : null;
      }
      function applyRulesPayment(){
        var ps = document.getElementById('ps');
        var val = document.querySelector('#miniCalcPanel #val');
        var sl = document.getElementById('sl');
        var app = document.getElementById('app');
        var vsp = document.getElementById('vsp');
        var aps = document.getElementById('aps');
        var vss = document.getElementById('vss');
        var slp = document.getElementById('slp');
        if (!ps || !val || !sl || !app || !vsp || !slp) return;

        var price = Math.max(0, toNum(ps.value));
        var term = Math.max(1, parseInt(sl.value, 10) || 36);
        var advancePercent = Math.max(0, Math.min(99, toNum(app.value)));
        var buyoutPercent = Math.max(0, Math.min(99, toNum(vsp.value)));
        var currency = mapCurrency(val.value);
        var rules = getRules();
        var scope = getClientScope();
        var amountByn = getAmountByn(price, currency);
        var rate = resolveRate(rules, scope, currency, term, amountByn);

        var advanceAmount = price * advancePercent / 100;
        var buyoutAmount = price * buyoutPercent / 100;
        var financed = Math.max(0, price - advanceAmount - buyoutAmount);
        var monthlyRate = rate == null ? getFallbackMonthlyRate(currency) : (rate / 12 / 100);
        var payment = 0;

        if (monthlyRate > 0){
          var factor = Math.pow(1 + monthlyRate, term);
          payment = financed * (monthlyRate * factor) / (factor - 1);
        } else {
          payment = financed / term;
        }

        if (aps) aps.value = String(Math.round(advanceAmount));
        if (vss) vss.value = String(Math.round(buyoutAmount));
        slp.value = String(Math.round(Math.max(0, payment)));
      }
      function upd(){
        var aps = document.getElementById('aps');
        var vss = document.getElementById('vss');
        var a = document.getElementById('aps-view');
        var v = document.getElementById('vss-view');
        if (a && aps) a.textContent = fmt(aps.value);
        if (v && vss) v.textContent = fmt(vss.value);
        syncCurrencyLabels();
      }
      var timer = null;
      function recalc(){
        if (timer) clearTimeout(timer);
        timer = setTimeout(function(){
          applyRulesPayment();
          upd();
        }, 80);
      }
      function findLeadCaptureTarget(){
        var contactInput = document.getElementById('contactLeadName') || document.getElementById('contactLeadPhone');
        if (contactInput) {
          return {
            section: document.getElementById('contactLeadForm') || document.getElementById('contact'),
            input: contactInput,
            status: document.getElementById('contactLeadStatus')
          };
        }
        var calcInput = document.getElementById('calcLeadName') || document.getElementById('calcLeadPhone');
        if (calcInput) {
          return {
            section: document.getElementById('calcLeadForm') || document.getElementById('calculator-section'),
            input: calcInput,
            status: document.getElementById('calcLeadStatus')
          };
        }
        return null;
      }
      function redirectDiscussToLeadCapture(){
        var target = findLeadCaptureTarget();
        if (!target) return false;
        var scrollNode = target.section || target.input;
        if (scrollNode && typeof scrollNode.scrollIntoView === 'function') {
          try {
            scrollNode.scrollIntoView({ behavior:'smooth', block:'start' });
          } catch (e) {
            scrollNode.scrollIntoView();
          }
        }
        if (target.status) {
          target.status.className = 'lf-calc-status ok';
          target.status.textContent = 'Чтобы обсудить сделку, заполните имя и телефон.';
        }
        if (target.input) {
          setTimeout(function(){
            try {
              target.input.focus();
              if (typeof target.input.select === 'function') target.input.select();
            } catch (e) {}
          }, 260);
        }
        return true;
      }
      function shouldUseLeadCaptureDiscuss(trigger){
        if (!trigger) return false;
        var path = String((window.location && window.location.pathname) || '').toLowerCase();
        if (path.indexOf('/home/lessees/leasing_objects/special_vehicle') === -1) return false;
        if (!findLeadCaptureTarget()) return false;
        var captureMode = String(trigger.getAttribute('data-lf-contact-capture') || '').trim();
        if (captureMode) return true;
        var href = String(trigger.getAttribute('href') || '').trim().toLowerCase();
        return href === '#contact';
      }
      function ensureOpenlineWidgetLoader(callback){
        if (document.querySelector('script[src*="cdn-ru.bitrix24.ru/b16464310/crm/site_button/loader_2_rmwa2c.js"]')) {
          if (typeof callback === 'function') callback();
          return;
        }
        var script = document.createElement('script');
        script.id = 'lf-b24-openline-sitebutton-loader';
        script.type = 'text/javascript';
        script.async = true;
        script.src = B24_OPENLINE_LOADER_URL + '?' + ((Date.now() / 180000) | 0);
        script.onload = function(){
          if (typeof callback === 'function') callback();
        };
        script.onerror = function(){
          if (typeof callback === 'function') callback();
        };
        (document.body || document.documentElement || document.head).appendChild(script);
      }
      function tryOpenlineApi(){
        if (window.BXLiveChat && typeof window.BXLiveChat.open === 'function') {
          try {
            window.BXLiveChat.open();
            return true;
          } catch (err) {}
        }
        if (!window.BX24) return false;
        var apiCalls = ['openMessenger', 'openChat', 'openLink', 'openSlider', 'openLine', 'showOpenLine'];
        for (var i = 0; i < apiCalls.length; i++) {
          var fn = apiCalls[i];
          if (typeof window.BX24[fn] !== 'function') continue;
          try {
            window.BX24[fn]();
            return true;
          } catch (err) {}
        }
        return false;
      }
      function tryOpenlineDom(trigger){
        var selectors = [
          '.b24-widget-button-social-item.b24-widget-button-openline_livechat',
          '.b24-widget-button-social-item.b24-widget-button-openline',
          '.b24-widget-button-openline_livechat',
          '.b24-widget-button-openline',
          '.b24-widget-button-popup',
          '.b24-widget-button-inner-mask',
          '.b24-widget-button-position-bottom-right',
          '.b24-widget-button',
          '.b24-widget-button-wrapper',
          '.b24-widget-button-block',
          '.b24-widget-button-shadow',
          '.b24-widget-button-inner',
          '.b24-widget-button-click',
          '.bx-livechat-head',
          '.bx-livechat-control-btn',
          '[data-b24-open-line]',
          '[data-b24-openline]',
          '[data-b24-open-line-btn]',
          '[title*="чат"]',
          '[aria-label*="чат"]'
        ];
        for (var i = 0; i < selectors.length; i++) {
          var el = document.querySelector(selectors[i]);
          if (!el || el === trigger || typeof el.click !== 'function') continue;
          try {
            el.click();
            return true;
          } catch (err) {}
        }
        return false;
      }
      function miniDiscussContactUrl(){
        var snapshot = buildMiniCalcSnapshot();
        // Public calculator values only; never copy URL query, contacts or storage.
        snapshot.pageUrl = window.location.pathname;
        snapshot.title = String(document.title || '').slice(0, 180);
        return '/home/company/contacts/#mini-calc=' + encodeURIComponent(JSON.stringify(snapshot));
      }
      function openMiniCalcOpenline(trigger, source){
        if (!trigger) return false;
        if (shouldUseLeadCaptureDiscuss(trigger)) {
          redirectDiscussToLeadCapture();
          trackMetric('lead_capture_redirect', {
            source: source || 'mini_calc_discuss_button',
            calc_context_ready: 1
          });
          return false;
        }
        // The site's accepted C1 backend is primary, independent of third-party chat.
        // This navigation never sends a lead; the visitor still reviews and submits.
        window.location.assign(miniDiscussContactUrl());
        return false;
      }
      function bindDiscussButton(){
        var btn = document.getElementById('calcDiscussBtn');
        if (!btn || btn.__calcOpenlineBound) return;
        btn.__calcOpenlineBound = true;
        btn.onclick = function(e){
          if (e && e.preventDefault) e.preventDefault();
          applyRulesPayment();
          upd();
          openMiniCalcOpenline(btn, 'direct_bind');
          return false;
        };
      }
      window.__avMiniCalcOpenline = function(trigger){
        applyRulesPayment();
        upd();
        return openMiniCalcOpenline(trigger || document.getElementById('calcDiscussBtn'), 'inline_fallback');
      };
      function bindViberSend(){
        var toggle = document.getElementById('calcViberToggleBtn');
        var panel = document.getElementById('calcViberPanel');
        var phone = document.getElementById('calcViberPhone');
        var submit = document.getElementById('calcViberSubmitBtn');
        if (!toggle || !panel || !phone || !submit || toggle.__calcViberBound) return;
        toggle.__calcViberBound = true;
        function setPanel(open){
          panel.className = open ? 'calc-viber-panel is-open' : 'calc-viber-panel';
          if (open) {
            setTimeout(function(){ try { phone.focus(); } catch (e) {} }, 30);
          }
        }
        toggle.onclick = function(e){
          if (e && e.preventDefault) e.preventDefault();
          var open = panel.className.indexOf('is-open') === -1;
          setPanel(open);
          if (!open) setViberStatus('', true);
          return false;
        };
        phone.oninput = function(){
          this.value = String(this.value || '').replace(/[^0-9+()\-\s]/g,'');
        };
        submit.onclick = function(e){
          if (e && e.preventDefault) e.preventDefault();
          var value = trimText(phone.value || '');
          if (!isValidPhone(value)) {
            setViberStatus('Введите номер в формате +375 (__) ___-__-__.', false);
            return false;
          }
          applyRulesPayment();
          upd();
          submit.className += submit.className.indexOf(' is-pending') === -1 ? ' is-pending' : '';
          setViberStatus('Отправка...', true);
          sendLead(buildMiniCalcLeadPayload(value)).then(function(result){
            submit.className = String(submit.className || '').replace(' is-pending', '').replace('is-pending', '');
            if (result.ok) {
              var snapshot = buildMiniCalcSnapshot();
              trackMetric('lead_calc_submit_success', {
                channel: 'viber',
                delivery_channel: 'viber',
                client_type: getClientScope(),
                calc_client_type: snapshot.clientType,
                currency: snapshot.currency,
                price: snapshot.price,
                has_result_id: !!result.result
              });
              setViberStatus('Запрос на отправку расчёта принят. Данные и расчёт добавлены в лид.', true);
              phone.value = '';
              return;
            }
            setViberStatus('Не удалось отправить заявку: ' + (result.error || 'unknown_error'), false);
          });
          return false;
        };
      }
      function bindRangePair(inputId, rangeId, options){
        var input = document.getElementById(inputId);
        var range = document.getElementById(rangeId);
        if (!input || !range) return;
        var min = options && typeof options.min === 'number' ? options.min : parseInt(range.min, 10) || 0;
        var max = options && typeof options.max === 'number' ? options.max : parseInt(range.max, 10) || 100;
        var step = options && typeof options.step === 'number' ? options.step : parseInt(range.step, 10) || 1;
        function clampValue(value){
          var n = parseInt(String(value || '').replace(/[^0-9]/g, ''), 10);
          if (isNaN(n)) n = min;
          n = Math.max(min, Math.min(max, n));
          if (step > 1) n = Math.round((n - min) / step) * step + min;
          return Math.max(min, Math.min(max, n));
        }
        function syncFromInput(){
          var value = clampValue(input.value);
          input.value = String(value);
          range.value = String(value);
          recalc();
        }
        function syncFromRange(){
          input.value = String(clampValue(range.value));
          range.value = input.value;
          recalc();
        }
        input.addEventListener('input', syncFromInput);
        input.addEventListener('change', syncFromInput);
        range.addEventListener('input', syncFromRange);
        range.addEventListener('change', syncFromRange);
        syncFromInput();
      }
      window.__avCalcRecalc = function(){
        applyRulesPayment();
        upd();
      };
      window.jsCalc = window.__avCalcRecalc;
      ['ps','val','sl','app','vsp'].forEach(function(id){
        var el = document.querySelector('#miniCalcPanel [id="' + id + '"]');
        if (!el) return;
        el.addEventListener('input', recalc);
        el.addEventListener('change', recalc);
      });
      applyConfigDefaults();
      bindRangePair('ps', 'ps-range', { min: 10000, max: 1000000, step: 1000 });
      bindRangePair('app', 'app-range', { min: 0, max: 40, step: 1 });
      bindRangePair('vsp', 'vsp-range', { min: 0, max: 25, step: 1 });
      bindRangePair('sl', 'sl-range', { min: 12, max: 60, step: 12 });
      var clientNodes = document.querySelectorAll('.calc-client-option');
      for (var i = 0; i < clientNodes.length; i++){
        (function(node){
          node.onclick = function(){
            setClientScope(node.getAttribute('data-scope') || 'legal');
            recalc();
          };
        })(clientNodes[i]);
      }
      bindDiscussButton();
      bindViberSend();
      applyRulesPayment();
      upd();
      loadBynRates().then(function(){
        applyRulesPayment();
        upd();
      });
    })();
