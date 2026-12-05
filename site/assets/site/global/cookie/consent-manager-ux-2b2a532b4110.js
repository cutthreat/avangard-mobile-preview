(function () {
  if (window.__avConsentUiInit) return;
  window.__avConsentUiInit = true;

  function onReady(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
      return;
    }
    callback();
  }

  onReady(function () {
    var manager = window.AvConsentManager;
    var root = document.getElementById("avConsentBanner");
    var modal = document.getElementById("avConsentModal");
    var acceptAllBtn = document.getElementById("avConsentAcceptAll");
    var rejectAllBtn = document.getElementById("avConsentRejectAll");
    var openSettingsBtn = document.getElementById("avConsentOpenSettings");
    var modalAcceptAllBtn = document.getElementById("avConsentModalAcceptAll");
    var modalRejectAllBtn = document.getElementById("avConsentModalRejectAll");
    var modalSaveBtn = document.getElementById("avConsentSave");
    var modalCloseBtn = document.getElementById("avConsentClose");
    var manageBtn = document.getElementById("avConsentManageButton");
    var analyticsToggle = document.getElementById("avConsentAnalytics");
    var functionalToggle = document.getElementById("avConsentFunctional");
    var marketingToggle = document.getElementById("avConsentMarketing");
    var functionalRow = document.getElementById("avConsentFunctionalRow");
    var marketingRow = document.getElementById("avConsentMarketingRow");
    var settingsOpen = false;
    var settingsTrigger = null;
    var modalTitle = document.getElementById("avConsentModalTitle");
    var manageIdleTimer = null;
    var manageHideTimer = null;
    var manageActiveTimer = null;
    var manageAttentionMs = 3500;
    var manageIdleBeforeHideMs = 9000;
    var manageHiddenSessionKey = "avangard_cookie_manage_hidden_session";
    var manageInteracting = false;

    if (!manager || !root || !modal) return;

    function isManageHiddenForSession() {
      try {
        return window.sessionStorage && window.sessionStorage.getItem(manageHiddenSessionKey) === "1";
      } catch (error) {
        return false;
      }
    }

    function setManageHiddenForSession() {
      try {
        if (window.sessionStorage) window.sessionStorage.setItem(manageHiddenSessionKey, "1");
      } catch (error) {}
    }

    function clearManageHiddenForSession() {
      try {
        if (window.sessionStorage) window.sessionStorage.removeItem(manageHiddenSessionKey);
      } catch (error) {}
    }

    function hideManageButton(rememberForSession) {
      if (!manageBtn) return;

      window.clearTimeout(manageIdleTimer);
      window.clearTimeout(manageHideTimer);
      window.clearTimeout(manageActiveTimer);
      if (rememberForSession) setManageHiddenForSession();
      manageBtn.classList.remove("av-consent-manage--visible");
      manageBtn.classList.remove("av-consent-manage--idle");
      manageBtn.classList.remove("av-consent-manage--active");
      manageBtn.classList.toggle("av-consent-manage--session-hidden", !!rememberForSession);
    }

    function scheduleManageIdleAndHide(duration) {
      window.clearTimeout(manageIdleTimer);
      window.clearTimeout(manageHideTimer);

      manageIdleTimer = window.setTimeout(function () {
        if (!manageBtn.classList.contains("av-consent-manage--visible") || manageInteracting) return;
        manageBtn.classList.add("av-consent-manage--idle");

        manageHideTimer = window.setTimeout(function () {
          if (manageBtn.classList.contains("av-consent-manage--visible") && !manageInteracting) {
            hideManageButton(true);
          }
        }, manageIdleBeforeHideMs);
      }, duration || manageAttentionMs);
    }

    function spotlightManageButton(duration) {
      if (!manageBtn) return;

      window.clearTimeout(manageIdleTimer);
      window.clearTimeout(manageHideTimer);
      window.clearTimeout(manageActiveTimer);
      manageBtn.classList.remove("av-consent-manage--idle");
      manageBtn.classList.remove("av-consent-manage--session-hidden");
      manageBtn.classList.add("av-consent-manage--active");

      manageActiveTimer = window.setTimeout(function () {
        manageBtn.classList.remove("av-consent-manage--active");
      }, 900);

      scheduleManageIdleAndHide(duration || manageAttentionMs);
    }

    function showManageButton() {
      if (!manageBtn) return;
      if (isManageHiddenForSession()) {
        hideManageButton(false);
        manageBtn.classList.add("av-consent-manage--session-hidden");
        return;
      }
      var wasVisible = manageBtn.classList.contains("av-consent-manage--visible");
      manageBtn.classList.add("av-consent-manage--visible");
      if (!wasVisible || !manageBtn.classList.contains("av-consent-manage--idle")) {
        spotlightManageButton(manageAttentionMs);
      }
    }

    function syncSelection() {
      var state = manager.getState();
      analyticsToggle.checked = !!state.analytics;
      functionalToggle.checked = !!state.functional;
      marketingToggle.checked = !!state.marketing;
    }

    function render() {
      syncSelection();
      if (manager.hasStoredDecision()) {
        root.classList.remove("av-consent--visible");
        document.body.classList.remove("av-consent-open");
        showManageButton();
        return;
      }

      root.classList.add("av-consent--visible");
      document.body.classList.add("av-consent-open");
      hideManageButton(false);
    }

    function openSettings(context) {
      var focusCategory = context && context.focusCategory;
      if (!settingsOpen) {
        syncSelection();
        settingsTrigger = (context && context.trigger) || document.activeElement;
      }

      settingsOpen = true;
      modal.setAttribute("aria-hidden", "false");
      modal.classList.add("av-consent-modal--visible");
      document.body.classList.add("av-consent-open");

      functionalRow.classList.remove("av-consent__focus");
      marketingRow.classList.remove("av-consent__focus");

      if (focusCategory === "functional") {
        functionalRow.classList.add("av-consent__focus");
      } else if (focusCategory === "marketing") {
        marketingRow.classList.add("av-consent__focus");
      }
      var initialFocus = focusCategory === "functional" ? functionalToggle :
        focusCategory === "marketing" ? marketingToggle : modalTitle;
      if (initialFocus) initialFocus.focus();
    }

    function closeSettings() {
      settingsOpen = false;
      modal.classList.remove("av-consent-modal--visible");
      if (settingsTrigger) {
        var returnTo = settingsTrigger.getClientRects().length && settingsTrigger !== document.body
          ? settingsTrigger : manager.hasStoredDecision() ? manageBtn : openSettingsBtn;
        settingsTrigger = null;
        if (returnTo && returnTo.getClientRects().length) returnTo.focus();
      }
      modal.setAttribute("aria-hidden", "true");
      if (!manager.hasStoredDecision() || root.classList.contains("av-consent--visible")) {
        document.body.classList.add("av-consent-open");
        return;
      }
      document.body.classList.remove("av-consent-open");
    }

    function saveCurrentSelection() {
      clearManageHiddenForSession();
      manager.save({
        analytics: !!analyticsToggle.checked,
        functional: !!functionalToggle.checked,
        marketing: !!marketingToggle.checked
      });
      closeSettings();
    }

    acceptAllBtn.addEventListener("click", function () {
      clearManageHiddenForSession();
      manager.acceptAll();
      closeSettings();
    });

    rejectAllBtn.addEventListener("click", function () {
      clearManageHiddenForSession();
      manager.rejectAll();
      closeSettings();
    });

    openSettingsBtn.addEventListener("click", function () {
      openSettings({ trigger: openSettingsBtn });
    });

    modalAcceptAllBtn.addEventListener("click", function () {
      clearManageHiddenForSession();
      manager.acceptAll();
      closeSettings();
    });

    modalRejectAllBtn.addEventListener("click", function () {
      clearManageHiddenForSession();
      manager.rejectAll();
      closeSettings();
    });

    modalSaveBtn.addEventListener("click", saveCurrentSelection);
    modalCloseBtn.addEventListener("click", closeSettings);
    manageBtn.addEventListener("click", function () {
      clearManageHiddenForSession();
      spotlightManageButton(1600);
      openSettings({ trigger: manageBtn });
    });

    manageBtn.addEventListener("mouseenter", function () {
      manageInteracting = true;
      spotlightManageButton(1600);
    });

    manageBtn.addEventListener("mouseleave", function () {
      manageInteracting = false;
      spotlightManageButton(1200);
    });

    manageBtn.addEventListener("focus", function () {
      manageInteracting = true;
      spotlightManageButton(1600);
    });

    manageBtn.addEventListener("blur", function () {
      manageInteracting = false;
      spotlightManageButton(1200);
    });

    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        closeSettings();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (!settingsOpen) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeSettings();
        return;
      }
      if (event.key !== "Tab") return;
      var controls = Array.prototype.filter.call(
        modal.querySelectorAll("a[href], button:not([disabled]), input:not([disabled])"),
        function (control) { return control.tabIndex >= 0 && control.getClientRects().length; }
      );
      if (controls.length === 0) return;
      var active = document.activeElement;
      var first = controls[0];
      var last = controls[controls.length - 1];
      if (event.shiftKey && (active === first || active === modalTitle || !modal.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !modal.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    });

    function getYandexMetricaIds() {
      var ids = window.LF_YM_IDS || window.LF_METRICA_IDS || [];
      if (typeof ids === "string" || typeof ids === "number") return [ids];
      return Object.prototype.toString.call(ids) === "[object Array]" ? ids : [];
    }

    function initYandexMetricaCounter(ids) {
      if (typeof window.ym !== "function" || !ids || !ids.length) return false;
      window.__avYandexMetricaInit = window.__avYandexMetricaInit || {};

      for (var i = 0; i < ids.length; i += 1) {
        var id = ids[i];
        if (!id || window.__avYandexMetricaInit[id]) continue;

        try {
          window.ym(id, "init", {
            clickmap: true,
            trackLinks: true,
            accurateTrackBounce: true,
            webvisor: true
          });
          window.__avYandexMetricaInit[id] = true;
        } catch (error) {}
      }

      return true;
    }

    function ensureYandexMetricaLoaded() {
      var ids = getYandexMetricaIds();
      var existingScript;
      var script;

      if (!ids.length) return;
      if (initYandexMetricaCounter(ids)) return;

      existingScript = document.querySelector('script[data-av-consent-service="yandex-metrica-tag"]');
      if (existingScript) return;

      script = document.createElement("script");
      script.async = true;
      script.src = "https://mc.yandex.ru/metrika/tag.js";
      script.setAttribute("data-av-consent-service", "yandex-metrica-tag");
      script.onload = function () {
        initYandexMetricaCounter(ids);
      };

      (document.head || document.body || document.documentElement).appendChild(script);
    }

    manager.onOpenSettings(function (context) {
      openSettings(context || {});
    });

    manager.registerService({
      key: "yandex-metrica",
      category: "analytics",
      load: function () {
        ensureYandexMetricaLoaded();
      }
    });

    manager.registerService({
      key: "bitrix-openline-widget",
      category: "functional",
      url: "https://cdn-ru.bitrix24.ru/b16464310/crm/site_button/loader_2_rmwa2c.js",
      cacheMinutes: 1
    });

    manager.registerService({
      key: "bitrix-call-tracker",
      category: "marketing",
      url: "https://cdn-ru.bitrix24.ru/b27871342/crm/tag/call.tracker.js",
      cacheMinutes: 1
    });

    manager.registerService({
      key: "bitrix-footer-callback-form",
      category: "functional",
      load: function (consent) {
        if (!consent || typeof consent.ensureCallback72 !== "function") return;
        consent.ensureCallback72();
      }
    });

    manager.bindBitrixButton({
      buttonSelector: ".al-footer-callback-btn",
      serviceKey: "bitrix-footer-callback-form",
      category: "functional",
      allowExplicitAction: true,
      popupSelectors: [
        ".b24-widget-button-crmform",
        "[data-b24-crm-button-widget='crmform']",
        ".b24-form-click-btn-44",
        ".b24-web-form-popup-btn-72"
      ]
    });

    window.addEventListener("av:consent-changed", render);
    render();
  });
})();
