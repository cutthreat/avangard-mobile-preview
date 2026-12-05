(function () {
  if (window.AvConsentManager) return;

  var STORAGE_KEY = "avangard_cookie_preferences_v2";
  var LEGACY_KEY = "avangard_cookie_consent";
  var COOKIE_DAYS = 365;
  var UPDATE_WAIT_MS = 500;
  var currentState = {
    necessary: true,
    analytics: false,
    functional: false,
    marketing: false
  };
  var hasStoredDecision = false;
  var services = {};
  var openSettingsCallbacks = [];

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
  }

  function cloneState(source) {
    return {
      necessary: true,
      analytics: !!(source && source.analytics),
      functional: !!(source && source.functional),
      marketing: !!(source && source.marketing)
    };
  }

  function readCookie(name) {
    var escaped = String(name || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    var match = document.cookie.match(new RegExp("(?:^|; )" + escaped + "=([^;]*)"));
    return match ? decodeURIComponent(match[1]) : "";
  }

  function writeCookie(name, value, days) {
    var expires = new Date();
    var cookie = "";

    expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
    cookie = name + "=" + encodeURIComponent(value) + "; expires=" + expires.toUTCString() + "; path=/; SameSite=Lax";

    if (window.location.protocol === "https:") {
      cookie += "; Secure";
    }

    document.cookie = cookie;
  }

  function safeStorageGet(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : "";
    } catch (error) {
      return "";
    }
  }

  function safeStorageSet(key, value) {
    try {
      if (window.localStorage) window.localStorage.setItem(key, value);
    } catch (error) {}
  }

  function parseStoredState(raw) {
    if (!raw) return null;
    try {
      return cloneState(JSON.parse(raw));
    } catch (error) {
      return null;
    }
  }

  function readStoredState() {
    var raw = safeStorageGet(STORAGE_KEY) || readCookie(STORAGE_KEY);
    var parsed = parseStoredState(raw);
    var legacy = "";

    if (parsed) {
      hasStoredDecision = true;
      return parsed;
    }

    legacy = safeStorageGet(LEGACY_KEY) || readCookie(LEGACY_KEY);
    if (legacy === "accepted") {
      hasStoredDecision = true;
      return {
        necessary: true,
        analytics: true,
        functional: true,
        marketing: true
      };
    }

    if (legacy === "declined") {
      hasStoredDecision = true;
      return cloneState(currentState);
    }

    return null;
  }

  function buildGoogleConsentPayload(state, includeWait) {
    var payload = {
      analytics_storage: state.analytics ? "granted" : "denied",
      functionality_storage: state.functional ? "granted" : "denied",
      security_storage: "granted",
      ad_storage: state.marketing ? "granted" : "denied",
      ad_user_data: state.marketing ? "granted" : "denied",
      ad_personalization: state.marketing ? "granted" : "denied"
    };

    if (includeWait) {
      payload.wait_for_update = UPDATE_WAIT_MS;
    }

    return payload;
  }

  function dispatchConsentEvent() {
    var eventName = "av:consent-changed";
    var detail = {
      state: cloneState(currentState),
      hasStoredDecision: hasStoredDecision
    };
    var event;

    if (typeof window.CustomEvent === "function") {
      event = new CustomEvent(eventName, { detail: detail });
    } else if (document.createEvent) {
      event = document.createEvent("CustomEvent");
      event.initCustomEvent(eventName, false, false, detail);
    }

    if (event && window.dispatchEvent) {
      window.dispatchEvent(event);
    }
  }

  function appendCacheBuster(url, minutes) {
    if (!minutes) return url;
    return url + (url.indexOf("?") === -1 ? "?" : "&") + ((Date.now() / (minutes * 60 * 1000)) | 0);
  }

  function loadScriptOnce(service) {
    var key = service.key || service.url;
    var existing;
    var script;

    if (!key || service.loaded) return;

    existing = document.querySelector('script[data-av-consent-service="' + key + '"]');
    if (existing) {
      service.loaded = true;
      return;
    }

    script = document.createElement("script");
    script.async = true;
    script.src = appendCacheBuster(service.url, service.cacheMinutes || 0);
    script.setAttribute("data-av-consent-service", key);

    if (service.attrs) {
      for (var attrName in service.attrs) {
        if (!Object.prototype.hasOwnProperty.call(service.attrs, attrName)) continue;
        script.setAttribute(attrName, service.attrs[attrName]);
      }
    }

    (document.head || document.body || document.documentElement).appendChild(script);
    service.loaded = true;
  }

  function shouldLoadService(service) {
    if (!service || service.loaded) return false;
    if (!service.category || service.category === "necessary") return true;
    return !!currentState[service.category];
  }

  function evaluateServices() {
    for (var key in services) {
      var service = services[key];
      if (!Object.prototype.hasOwnProperty.call(services, key)) continue;
      if (!shouldLoadService(service)) continue;

      if (typeof service.load === "function") {
        service.load(window.AvConsentManager);
        service.loaded = true;
      } else if (service.url) {
        loadScriptOnce(service);
      }
    }
  }

  function persistState(state) {
    var serialized = JSON.stringify(state);
    safeStorageSet(STORAGE_KEY, serialized);
    writeCookie(STORAGE_KEY, serialized, COOKIE_DAYS);

    if (state.analytics && state.functional && state.marketing) {
      safeStorageSet(LEGACY_KEY, "accepted");
      writeCookie(LEGACY_KEY, "accepted", COOKIE_DAYS);
      return;
    }

    if (!state.analytics && !state.functional && !state.marketing) {
      safeStorageSet(LEGACY_KEY, "declined");
      writeCookie(LEGACY_KEY, "declined", COOKIE_DAYS);
      return;
    }

    safeStorageSet(LEGACY_KEY, "custom");
    writeCookie(LEGACY_KEY, "custom", COOKIE_DAYS);
  }

  function applyState(state, persist) {
    currentState = cloneState(state);
    hasStoredDecision = true;

    if (persist !== false) {
      persistState(currentState);
    }

    window.gtag("consent", "update", buildGoogleConsentPayload(currentState, false));
    evaluateServices();
    dispatchConsentEvent();
  }

  function registerService(config) {
    if (!config || !config.key) return;
    services[config.key] = {
      key: config.key,
      category: config.category || "necessary",
      url: config.url || "",
      cacheMinutes: config.cacheMinutes || 0,
      attrs: config.attrs || null,
      load: config.load || null,
      loaded: !!config.loaded
    };
    evaluateServices();
  }

  function requestOpenSettings(context) {
    for (var i = 0; i < openSettingsCallbacks.length; i += 1) {
      try {
        openSettingsCallbacks[i](context || {});
      } catch (error) {}
    }
  }

// Site-owned modal with the existing native Bitrix inline form. No second sender.
function createAvangardCallback72(window, document) {
  var root = null;
  var closeButton = null;
  var status = null;
  var script = null;
  var opened = false;
  var ready = false;
  var failed = false;
  var lastFocus = null;
  var previousOverflow = "";
  var version = "20261205-callback-fields";
  var english = /^en(?:-|$)/i.test(document.documentElement.lang || "");

  // Exact SDK instance portal, not the shared .b24-window-mounts container.
  var callbackPanel = null;
  var callbackPortalHost = null;
  var callbackPortalMount = null;
  var callbackPortalObserver = null;
  var callbackPortalInstance = "";
  var callbackActivePopup = null;
  var callbackPopupReturnFocus = null;
  var callbackLastPanelFocus = null;

  function rememberCallbackFocus(event) {
    if (callbackPanel && callbackPanel.contains(event.target)) callbackLastPanelFocus = event.target;
  }

  function syncVendorPopup() {
    if (!opened || !callbackPortalMount) return;
    var popups = callbackPortalMount.querySelectorAll(".b24-window-popup");
    var popup = null;
    for (var i = popups.length - 1; i >= 0; i -= 1) {
      if (popups[i].getClientRects().length && window.getComputedStyle(popups[i]).visibility !== "hidden") {
        popup = popups[i];
        break;
      }
    }
    // Native inert can blur the active control immediately; remember its
    // earlier focusin even when the SDK already focused its new popup.
    if (popup && !callbackActivePopup && !callbackPopupReturnFocus) {
      callbackPopupReturnFocus = callbackLastPanelFocus || closeButton;
    }
    callbackPanel.inert = !!popup;
    // The vendor can restore body scrolling while our parent dialog stays open.
    document.body.style.overflow = "hidden";
    if (popup) {
      var title = popup.querySelector(".b24-window-popup-title");
      popup.setAttribute("role", "dialog");
      popup.setAttribute("aria-modal", "true");
      popup.setAttribute("aria-label", title && title.textContent.trim() || "Окно формы обратного звонка");
      popup.tabIndex = -1;
      if (popup !== callbackActivePopup || !popup.contains(document.activeElement)) popup.focus();
    } else if (callbackActivePopup && callbackPopupReturnFocus && root.contains(callbackPopupReturnFocus)) {
      callbackPopupReturnFocus.focus();
      callbackPopupReturnFocus = null;
    }
    callbackActivePopup = popup;
  }

  function connectVendorPortal(form) {
    if (!form || typeof form.getId !== "function" || typeof window.MutationObserver !== "function") return false;
    var instance = String(form.getId());
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(instance) || instance === "empty") return false;
    if (callbackPortalInstance) return callbackPortalInstance === instance;
    callbackPortalInstance = instance;
    callbackPortalHost.setAttribute("data-av-form-instance", instance);
    function adopt() {
      if (callbackPortalMount) return;
      var mount = document.getElementById("b24-window-mount-" + instance);
      if (!mount || !mount.classList.contains("b24-form")) return;
      // Keep current per-instance palette/font variables without creating a
      // second globally discoverable SDK .b24-window-mounts container.
      var computed = window.getComputedStyle(mount);
      var palette = [];
      for (var i = 0; i < computed.length; i += 1) {
        var name = computed[i];
        if (name.indexOf("--b24-") === 0) palette.push([name, computed.getPropertyValue(name)]);
      }
      for (var j = 0; j < palette.length; j += 1) mount.style.setProperty(palette[j][0], palette[j][1]);
      callbackPortalHost.appendChild(mount);
      callbackPortalMount = mount;
      callbackPortalObserver.disconnect();
      callbackPortalObserver.observe(mount, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });
    }
    callbackPortalObserver = new window.MutationObserver(function () { adopt(); syncVendorPopup(); });
    callbackPortalObserver.observe(document.body, { childList: true, subtree: true });
    adopt();
    syncVendorPopup();
    return true;
  }

  function keepCallbackFocus(event) {
    if (!opened || event.defaultPrevented || !(event.key === "Tab" || event.keyCode === 9)) return;
    var scope = callbackActivePopup || root;
    var nodes = scope.querySelectorAll('a[href], button, input, select, textarea, [tabindex]');
    var items = [];
    for (var i = 0; i < nodes.length; i += 1) {
      var node = nodes[i];
      if (node.disabled || node.hidden || node.tabIndex < 0 || node.closest('[hidden], [inert], [aria-hidden="true"]') || !node.getClientRects().length) continue;
      var visibility = window.getComputedStyle(node).visibility;
      if (visibility === "hidden" || visibility === "collapse") continue;
      items.push(node);
    }
    if (!items.length) { event.preventDefault(); (callbackActivePopup || closeButton).focus(); return; }
    var active = document.activeElement;
    if (event.shiftKey && (active === items[0] || !scope.contains(active))) {
      event.preventDefault(); items[items.length - 1].focus();
    } else if (!event.shiftKey && (active === items[items.length - 1] || !scope.contains(active))) {
      event.preventDefault(); items[0].focus();
    }
  }

  function close(restoreFocus) {
    if (!root || !opened) return;
    opened = false;
    if (callbackPanel) callbackPanel.inert = false;
    callbackActivePopup = null;
    if (root.open && typeof root.close === "function") root.close();
    root.hidden = true;
    root.style.display = "none";
    if (document.body.style.overflow === "hidden") document.body.style.overflow = previousOverflow;
    if (restoreFocus !== false && lastFocus && typeof lastFocus.focus === "function") {
      var trigger = lastFocus;
      function focusTrigger() {
        if (!trigger.isConnected) return;
        try { trigger.focus({ preventScroll: true }); } catch (error) { trigger.focus(); }
      }
      focusTrigger();
      window.requestAnimationFrame(function () {
        // WebKit can clear the restoration while it finishes closing a native dialog.
        if (!opened && document.activeElement === document.body) focusTrigger();
      });
    }
  }


  function isolateCallbackFieldIds(body) {
    var vendorId = /^b24-form-(?:field|error|hint)-[0-9]+$/;
    var attributes = ["for", "aria-labelledby", "aria-describedby", "aria-errormessage", "aria-controls"];
    var selectors = attributes.map(function (name) { return "[" + name + "]"; }).join(",");

    function callbackId(id) { return vendorId.test(id) ? "avgl-callback-208-" + id : id; }

    function update() {
      body.querySelectorAll("[id]").forEach(function (element) {
        var id = callbackId(element.id);
        if (id !== element.id) element.id = id;
      });
      body.querySelectorAll(selectors).forEach(function (element) {
        attributes.forEach(function (attribute) {
          var before = element.getAttribute(attribute);
          if (!before) return;
          var after = before.replace(/\S+/g, callbackId);
          if (before !== after) element.setAttribute(attribute, after);
        });
      });
    }

    update();
    var observer = new window.MutationObserver(update);
    observer.observe(body, {childList: true, subtree: true, attributes: true,
      attributeFilter: ["id"].concat(attributes)});
  }

  function ensure() {
    if (root) return root;
    if (!document.body) return null;
    root = document.createElement("dialog");
    root.id = "avCallback72Modal";
    root.setAttribute("data-av-callback-version", version);
    root.setAttribute("aria-labelledby", "avCallback72Title");
    root.setAttribute("aria-modal", "true");
    root.hidden = true;
    root.style.cssText = "display:none;position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;z-index:2147483647;background:rgba(0,0,0,.5);align-items:center;justify-content:center;padding:16px;box-sizing:border-box";
    var dialog = document.createElement("div");
    callbackPanel = dialog;
    dialog.style.cssText = "position:relative;background:#fff;color:#202020;border-radius:12px;width:100%;max-width:520px;max-height:calc(100vh - 32px);overflow:auto;box-shadow:0 16px 60px rgba(0,0,0,.25);padding:20px;box-sizing:border-box";
    var title = document.createElement("h2");
    title.id = "avCallback72Title";
    title.textContent = english ? "Request a callback" : "Заказать обратный звонок";
    title.style.cssText = "font:600 22px/1.3 Arial,sans-serif;margin:0 44px 16px 0";
    closeButton = document.createElement("button");
    closeButton.id = "avCallback72Close";
    closeButton.type = "button";
    closeButton.textContent = "×";
    closeButton.setAttribute("aria-label", english ? "Close the callback form" : "Закрыть форму обратного звонка");
    closeButton.style.cssText = "position:absolute;right:8px;top:8px;min-width:44px;min-height:44px;border:0;background:transparent;color:#333;font-size:30px;cursor:pointer";
    closeButton.addEventListener("click", close);
    status = document.createElement("p");
    status.id = "avCallback72Status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.textContent = english ? "Loading the callback form…" : "Загружаем форму обратного звонка…";
    var body = document.createElement("div");
    body.id = "avCallback72Body";
    isolateCallbackFieldIds(body);
    dialog.appendChild(title);
    dialog.appendChild(closeButton);
    if (english) {
      var note = document.createElement("p");
      note.id = "avCallback72Language";
      note.style.margin = "0 0 16px";
      note.appendChild(document.createTextNode("The callback form is in Russian. "));
      var contactLink = document.createElement("a");
      contactLink.href = "/eng/45/83/#FeedBackFormEng";
      contactLink.textContent = "Contact us in English";
      contactLink.style.textDecoration = "underline";
      contactLink.addEventListener("click", function (event) {
        if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) close(false);
      });
      note.appendChild(contactLink);
      dialog.appendChild(note);
      root.setAttribute("aria-describedby", note.id);
      body.lang = "ru";
    }
    dialog.appendChild(status);
    dialog.appendChild(body);
    root.appendChild(dialog);
    callbackPortalHost = document.createElement("div");
    callbackPortalHost.id = "avCallback72PortalHost";
    if (english) callbackPortalHost.lang = "ru";
    callbackPortalHost.style.display = "contents";
    root.appendChild(callbackPortalHost);
    root.addEventListener("keydown", keepCallbackFocus);
    root.addEventListener("focusin", rememberCallbackFocus);
    root.addEventListener("click", function (event) { if (event.target === root) close(); });
    root.addEventListener("cancel", function (event) { event.preventDefault(); close(); });
    document.body.appendChild(root);
    document.addEventListener("keydown", function (event) {
      if (!opened || !(event.key === "Escape" || event.keyCode === 27)) return;
      event.preventDefault();
      close();
    });
    window.addEventListener("b24:form:init", function (event) {
      var form = event && event.detail && event.detail.object;
      if (!form || !form.identification || String(form.identification.id) !== "208") return;
      if (!connectVendorPortal(form)) {
        failed = true;
        status.hidden = false;
        status.textContent = english ? "The consent dialog could not be opened. Close the form and reload the page to try again." : "Не удалось подготовить окно согласия. Закройте форму и обновите страницу перед новой попыткой.";
        return;
      }
      ready = true;
      failed = false;
      status.hidden = true;
    });
    script = document.createElement("script");
    script.id = "avCallback72NativeLoader";
    script.setAttribute("data-b24-form", "inline/208/otwoff");
    script.setAttribute("data-skip-moving", "true");
    script.async = true;
    script.src = "https://cdn-ru.bitrix24.by/b16464310/crm/form/loader_208.js";
    script.onerror = function () {
      failed = true;
      if (ready) return;
      status.hidden = false;
      status.textContent = english ? "The form could not be loaded. Close the dialog and reload the page to try again." : "Не удалось загрузить форму. Закройте окно и обновите страницу перед новой попыткой.";
    };
    body.appendChild(script);
    window.setTimeout(function () {
      if (ready || failed) return;
      status.textContent = english ? "The form is taking longer than usual to load. You can close the dialog and try again later." : "Форма загружается дольше обычного. Можно закрыть окно и повторить позднее.";
    }, 15000);
    return root;
  }

  function open(button) {
    if (!ensure()) return false;
    if (opened) return true;
    previousOverflow = document.body.style.overflow;
    lastFocus = button || document.activeElement;
    opened = true;
    root.hidden = false;
    root.style.display = "flex";
    if (typeof root.showModal === "function") {
      // Pointer clicks need not focus buttons before native dialog focus capture.
      if (button && document.activeElement !== button) {
        try { button.focus({ preventScroll: true }); } catch (error) { button.focus(); }
      }
      root.showModal();
    } else {
      root.setAttribute("role", "dialog");
    }
    document.body.style.overflow = "hidden";
    closeButton.focus();
    syncVendorPopup();
    return true;
  }

  function bind(config, mayOpen, requestSettings, markRequested) {
    var selector = config && config.buttonSelector;
    if (!selector || !document.querySelector) return false;
    var button = document.querySelector(selector);
    function handleClick(event, target) {
      event.preventDefault();
      if (!mayOpen()) {
        requestSettings({ focusCategory: config.category, source: "bitrix_button" });
        return;
      }
      if (open(target) && typeof markRequested === "function") markRequested();
    }
    if (button) {
      if (button.__avConsentBound) return true;
      button.__avConsentBound = true;
      button.addEventListener("click", function (event) { handleClick(event, button); });
      return true;
    }
    var delegatedKey = "__avConsentDelegated_" + config.serviceKey;
    if (document[delegatedKey]) return true;
    document[delegatedKey] = true;
    document.addEventListener("click", function (event) {
      var target = event.target;
      while (target && target !== document) {
        var matcher = target.matches || target.msMatchesSelector || target.webkitMatchesSelector;
        if (matcher && matcher.call(target, selector)) { handleClick(event, target); return; }
        target = target.parentNode;
      }
    });
    return true;
  }

  return { ensure: ensure, bind: bind };
}

  var callback72 = createAvangardCallback72(window, document);

  function bindBitrixButton(config) {
    if (config && config.serviceKey === "bitrix-footer-callback-form") {
      return callback72.bind(config, function () {
        return !config.category || currentState[config.category] || config.allowExplicitAction;
      }, requestOpenSettings, function () {
        var service = services["bitrix-footer-callback-form"];
        if (service) service.loaded = true;
      });
    }
    var selector = config && config.buttonSelector;
    var serviceKey = config && config.serviceKey;
    var button = selector && document.querySelector ? document.querySelector(selector) : null;
    var delegatedKey = "__avConsentDelegated_" + serviceKey;

    function matchesSelector(node, cssSelector) {
      var matcher = node && (node.matches || node.msMatchesSelector || node.webkitMatchesSelector);
      return !!matcher && matcher.call(node, cssSelector);
    }

    function closestMatch(node, cssSelector) {
      while (node && node !== document) {
        if (matchesSelector(node, cssSelector)) return node;
        node = node.parentNode;
      }
      return null;
    }

    function handleClick(event) {
      var service = services[serviceKey];
      var popupSelectors = (config && config.popupSelectors) || [];
      var opened = false;
      var i;
      var node;

      event.preventDefault();

      if (!(config && config.category) || currentState[config.category] || config.allowExplicitAction) {
        if (service && !service.loaded) {
          if (typeof service.load === "function") {
            service.load(window.AvConsentManager);
            service.loaded = true;
          } else if (service.url) {
            loadScriptOnce(service);
          }
        }

        for (i = 0; i < popupSelectors.length; i += 1) {
          node = document.querySelector(popupSelectors[i]);
          if (node && typeof node.click === "function") {
            try {
              node.click();
              opened = true;
              break;
            } catch (error) {}
          }
        }

        if (!opened && popupSelectors.length) {
          window.setTimeout(function () {
            var delayedNode;
            for (var j = 0; j < popupSelectors.length; j += 1) {
              delayedNode = document.querySelector(popupSelectors[j]);
              if (delayedNode && typeof delayedNode.click === "function") {
                try {
                  delayedNode.click();
                  break;
                } catch (error) {}
              }
            }
          }, 450);
        }

        return;
      }

      requestOpenSettings({
        focusCategory: config.category,
        source: "bitrix_button"
      });
    }

    if (!selector || !serviceKey) return false;

    if (button) {
      if (button.__avConsentBound) return true;
      button.__avConsentBound = true;
      button.addEventListener("click", handleClick);
      return true;
    }

    if (!document[delegatedKey]) {
      document[delegatedKey] = true;
      document.addEventListener("click", function (event) {
        if (!closestMatch(event.target, selector)) return;
        handleClick(event);
      });
    }

    return true;
  }

  window.gtag("consent", "default", buildGoogleConsentPayload(currentState, true));

  var storedState = readStoredState();
  if (storedState) {
    currentState = cloneState(storedState);
    window.gtag("consent", "update", buildGoogleConsentPayload(currentState, false));
  }

  window.AvConsentManager = {
    getState: function () {
      return cloneState(currentState);
    },
    hasStoredDecision: function () {
      return hasStoredDecision;
    },
    save: function (state) {
      applyState(state, true);
      return cloneState(currentState);
    },
    acceptAll: function () {
      return this.save({
        analytics: true,
        functional: true,
        marketing: true
      });
    },
    rejectAll: function () {
      return this.save({
        analytics: false,
        functional: false,
        marketing: false
      });
    },
    registerService: registerService,
    loadScriptOnce: function (key, url, attrs) {
      loadScriptOnce({
        key: key,
        url: url,
        attrs: attrs || null,
        cacheMinutes: 0
      });
    },
    ensureCallback72: function () { return callback72.ensure(); },
    bindBitrixButton: bindBitrixButton,
    onOpenSettings: function (callback) {
      if (typeof callback !== "function") return;
      openSettingsCallbacks.push(callback);
    },
    openSettings: function (context) {
      requestOpenSettings(context || {});
    }
  };

  evaluateServices();
})();
