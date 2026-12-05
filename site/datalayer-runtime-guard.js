;(function (window, document) {
  if (!window || !document) return;
  if (window.AvDataLayerRuntimeGuard && window.AvDataLayerRuntimeGuard.__initialized) return;

  var DEDUPE_WINDOW_MS = 1500;
  var dedupeCache = {};
  var B24_SUCCESS_EVENT_RE = /^Успешно заполнена форма #(\d+)$/;
  var B24_SUCCESS_PAGE_PATH_RE = /^B24_(\d+)_END\.html$/i;

  function now() {
    return Date.now ? Date.now() : new Date().getTime();
  }

  function trimText(value) {
    return String(value == null ? "" : value).replace(/^\s+|\s+$/g, "");
  }

  function ensureDataLayer() {
    window.dataLayer = window.dataLayer || [];
    return window.dataLayer;
  }

  function createEventId(prefix) {
    var token = "";
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      var bytes = new Uint32Array(2);
      window.crypto.getRandomValues(bytes);
      token = bytes[0].toString(36) + bytes[1].toString(36);
    }
    if (!token) token = Math.random().toString(36).slice(2, 12);
    return (prefix || "evt") + "_" + now() + "_" + token.slice(0, 12);
  }

  function normalizePhone(value) {
    return trimText(value).replace(/[^\d\+]/g, "");
  }

  function cloneShallow(source) {
    var target = {};
    if (!source || typeof source !== "object") return target;
    for (var key in source) {
      if (!Object.prototype.hasOwnProperty.call(source, key)) continue;
      target[key] = source[key];
    }
    return target;
  }

  function pruneEmpty(value) {
    if (value == null) return undefined;

    if (typeof value === "string") {
      var trimmed = trimText(value);
      return trimmed === "" ? undefined : trimmed;
    }

    if (typeof value === "number") {
      return isNaN(value) || !isFinite(value) ? undefined : value;
    }

    if (typeof value === "boolean") {
      return value;
    }

    if (Object.prototype.toString.call(value) === "[object Array]") {
      var arr = [];
      for (var i = 0; i < value.length; i++) {
        var item = pruneEmpty(value[i]);
        if (item !== undefined) arr.push(item);
      }
      return arr.length ? arr : undefined;
    }

    if (typeof value === "object") {
      var obj = {};
      for (var key in value) {
        if (!Object.prototype.hasOwnProperty.call(value, key)) continue;
        var cleaned = pruneEmpty(value[key]);
        if (cleaned !== undefined) obj[key] = cleaned;
      }
      for (var testKey in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, testKey)) return obj;
      }
      return undefined;
    }

    return undefined;
  }

  function cleanupExpiredEntries() {
    var ts = now();
    for (var key in dedupeCache) {
      if (!Object.prototype.hasOwnProperty.call(dedupeCache, key)) continue;
      if (ts - dedupeCache[key] > DEDUPE_WINDOW_MS) delete dedupeCache[key];
    }
  }

  function buildGenerateLeadSignature(payload) {
    var userData = payload.user_data || {};
    return [
      "generate_lead",
      trimText(payload.form_id),
      trimText(payload.form_name),
      trimText(payload.lead_type),
      trimText(payload.product),
      trimText(payload.lead_source),
      normalizePhone(userData.phone_number || ""),
      trimText(userData.email || ""),
      trimText(userData.telegram || "")
    ].join("|");
  }

  function buildPhoneClickSignature(payload) {
    return [
      "phone_click",
      normalizePhone(payload.phone_number || ""),
      trimText(payload.click_location),
      trimText(payload.click_text)
    ].join("|");
  }

  function buildB24SuccessSignature(payload) {
    return [
      "b24_form_success",
      trimText(payload.form_id),
      trimText(payload.goal_name)
    ].join("|");
  }

  function isDuplicateSignature(signature) {
    if (!signature) return false;
    cleanupExpiredEntries();
    var ts = now();
    if (dedupeCache[signature] && ts - dedupeCache[signature] <= DEDUPE_WINDOW_MS) {
      return true;
    }
    dedupeCache[signature] = ts;
    return false;
  }

  function normalizeGenerateLead(payload) {
    var event = cloneShallow(payload);
    if (!trimText(event.event_id)) event.event_id = createEventId("generate_lead");
    if (typeof event.timestamp !== "number") event.timestamp = now();
    if (!trimText(event.lead_source)) event.lead_source = "website_form";
    var traffic = pruneEmpty(event.traffic);
    if (traffic) event.traffic = traffic;
    else delete event.traffic;
    var userData = pruneEmpty(event.user_data);
    if (userData) event.user_data = userData;
    else delete event.user_data;
    return event;
  }

  function normalizePhoneClick(payload) {
    var event = cloneShallow(payload);
    event.phone_number = normalizePhone(event.phone_number || "");
    if (!trimText(event.event_id)) event.event_id = createEventId("phone_click");
    if (typeof event.timestamp !== "number") event.timestamp = now();
    if (!trimText(event.click_text) && event.phone_number) event.click_text = event.phone_number;
    if (!trimText(event.click_location)) event.click_location = trimText(window.location && window.location.pathname);
    return event;
  }

  function normalizeEventObject(item) {
    if (!item || typeof item !== "object") return item;
    if (!item.event || typeof item.event !== "string") return item;

    if (item.event === "generate_lead") return normalizeGenerateLead(item);
    if (item.event === "phone_click") return normalizePhoneClick(item);
    return item;
  }

  function shouldDropEvent(item) {
    if (!item || typeof item !== "object" || !item.event) return false;

    if (item.event === "generate_lead") {
      return isDuplicateSignature(buildGenerateLeadSignature(item));
    }

    if (item.event === "phone_click") {
      return isDuplicateSignature(buildPhoneClickSignature(item));
    }

    return false;
  }

  function getMetricaIds() {
    var ids = window.LF_YM_IDS || window.LF_METRICA_IDS || [];
    if (typeof ids === "string" || typeof ids === "number") return [ids];
    return Object.prototype.toString.call(ids) === "[object Array]" ? ids : [];
  }

  function getPrimaryContactGoalName() {
    var goalMap = window.LF_YM_GOALS || window.LF_METRICA_GOALS || {};
    return trimText(goalMap.lead_contact_submit_success || "") || "Send_Form";
  }

  function getCallbackSubmitGoalName() {
    var goalMap = window.LF_YM_GOALS || window.LF_METRICA_GOALS || {};
    return trimText(goalMap.callback_order_submit_success || "") || "Callback_Form";
  }

  function isCallbackFormId(formId) {
    return trimText(formId) === "72";
  }

  function pushYandexGoal(goalName, payload) {
    var ids = getMetricaIds();
    if (!ids.length || typeof window.ym !== "function") return false;

    var goal = trimText(goalName);
    if (!goal) return false;

    var params = pruneEmpty(payload);
    for (var i = 0; i < ids.length; i++) {
      if (!ids[i]) continue;
      try {
        window.ym(ids[i], "reachGoal", goal, params || {});
      } catch (e) {}
    }
    return true;
  }

  function extractB24SuccessPayload(item) {
    var type = Object.prototype.toString.call(item);
    var eventName = "";
    var eventCategory = "";
    var pagePath = "";
    var formId = "";
    var match = null;

    if (type === "[object Array]") {
      if (item[0] === "event" && typeof item[1] === "string") {
        eventName = trimText(item[1]);
        if (item[2] && typeof item[2] === "object" && typeof item[2].event_category === "string") {
          eventCategory = trimText(item[2].event_category);
        }
      } else if (item[0] === "config" && item[2] && typeof item[2] === "object" && typeof item[2].page_path === "string") {
        pagePath = trimText(item[2].page_path);
      }
    } else if (type === "[object Object]") {
      eventName = trimText(item.event_name || item.event || "");
      eventCategory = trimText(item.event_category || "");
      pagePath = trimText(item.page_path || "");
    } else {
      return null;
    }

    match = eventName.match(B24_SUCCESS_EVENT_RE);
    if (match) formId = trimText(match[1]);
    if (!formId && pagePath) {
      match = pagePath.match(B24_SUCCESS_PAGE_PATH_RE);
      if (match) formId = trimText(match[1]);
    }
    if (!formId) return null;

    return {
      form_id: formId,
      goal_name: getPrimaryContactGoalName(),
      event_name: eventName,
      event_category: eventCategory,
      page_path: pagePath
    };
  }

  function bridgeB24SuccessToMetrica(item) {
    var payload = extractB24SuccessPayload(item);
    var sent = false;
    var callbackGoal = "";
    if (!payload) return false;
    if (isDuplicateSignature(buildB24SuccessSignature(payload))) return false;

    sent = pushYandexGoal(payload.goal_name, {
      form_id: payload.form_id,
      source: "b24_form",
      event_name: payload.event_name,
      event_category: payload.event_category,
      page_path: payload.page_path
    });

    if (isCallbackFormId(payload.form_id)) {
      callbackGoal = getCallbackSubmitGoalName();
      if (!isDuplicateSignature(buildB24SuccessSignature({
        form_id: payload.form_id,
        goal_name: callbackGoal
      }))) {
        sent = pushYandexGoal(callbackGoal, {
          form_id: payload.form_id,
          source: "b24_footer_callback_form",
          event_name: payload.event_name,
          event_category: payload.event_category,
          page_path: payload.page_path
        }) || sent;
      }
    }

    return sent;
  }

  function patchDataLayerPush() {
    var dataLayer = ensureDataLayer();
    if (dataLayer.__avGuardPatched) return dataLayer;

    var originalPush = Array.prototype.push;
    if (typeof dataLayer.push === "function") {
      originalPush = dataLayer.push;
    }

    dataLayer.push = function () {
      var accepted = [];
      for (var i = 0; i < arguments.length; i++) {
        var normalized = normalizeEventObject(arguments[i]);
        if (shouldDropEvent(normalized)) continue;
        accepted.push(normalized);
        bridgeB24SuccessToMetrica(arguments[i]);
      }
      if (!accepted.length) return dataLayer.length;
      return originalPush.apply(dataLayer, accepted);
    };

    dataLayer.__avGuardPatched = true;
    dataLayer.__avOriginalPush = originalPush;
    return dataLayer;
  }

  patchDataLayerPush();

  window.AvDataLayerRuntimeGuard = {
    __initialized: true,
    ensureDataLayer: ensureDataLayer,
    patchDataLayerPush: patchDataLayerPush,
    createEventId: createEventId,
    normalizeEventObject: normalizeEventObject,
    extractB24SuccessPayload: extractB24SuccessPayload,
    bridgeB24SuccessToMetrica: bridgeB24SuccessToMetrica,
    getCallbackSubmitGoalName: getCallbackSubmitGoalName,
    pushYandexGoal: pushYandexGoal,
    shouldDropEvent: shouldDropEvent,
    pruneEmpty: pruneEmpty
  };
})(window, document);
