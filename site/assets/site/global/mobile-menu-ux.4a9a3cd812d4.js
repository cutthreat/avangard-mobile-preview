(function () {
  if (window.__avMobileMenuUxExternalInit) return;
  window.__avMobileMenuUxExternalInit = true;

  function qsa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function closest(el, selector) {
    while (el && el.nodeType === 1) {
      if (el.matches(selector)) return el;
      el = el.parentElement;
    }
    return null;
  }

  function directChildByClass(parent, className) {
    if (!parent) return null;
    for (var i = 0; i < parent.children.length; i++) {
      if (parent.children[i].classList.contains(className)) return parent.children[i];
    }
    return null;
  }

  function directHead(item) {
    return directChildByClass(item, "top-mob-head");
  }

  function isEnglish() {
    return document.documentElement.lang.toLowerCase().indexOf("en") === 0;
  }

  function ensureToggle(item) {
    var head = directHead(item);
    if (!head) return null;

    var existing = directToggle(item);
    if (existing) return existing;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mob-submenu-toggle";
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Показать подпункты");

    var caret = document.createElement("span");
    caret.className = "mob-caret";
    caret.setAttribute("aria-hidden", "true");
    btn.appendChild(caret);
    head.appendChild(btn);

    return btn;
  }

  function directSubmenu(item) {
    var sub = directChildByClass(item, "sub-menu");
    if (sub) return sub;
    if (!item) return null;
    for (var i = 0; i < item.children.length; i++) {
      var child = item.children[i];
      if (child.tagName === "UL") return child;
    }
    return null;
  }

  function directToggle(item) {
    var head = directHead(item);
    if (!head) return null;
    for (var i = 0; i < head.children.length; i++) {
      var el = head.children[i];
      if (el.classList.contains("mob-submenu-toggle")) return el;
      if (el.classList.contains("menu-toggle")) return el;
      if (el.tagName === "BUTTON") return el;
    }
    return null;
  }

  function setSubmenuOpen(submenu, open) {
    if (!submenu) return;
    submenu.hidden = !open;
    submenu.classList.toggle("visible", open);
    submenu.style.display = open ? "block" : "none";
  }

  function setToggleState(item, toggle, open) {
    if (!toggle) return;
    var head = directHead(item);
    var link = head && head.querySelector("a");
    var label = link ? link.textContent.replace(/\s+/g, " ").trim() : "";
    var verb = isEnglish() ? (open ? "Hide submenu" : "Show submenu")
                           : (open ? "Скрыть подпункты" : "Показать подпункты");
    toggle.setAttribute("aria-label", label ? verb + ": " + label : verb);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function setItemOpen(item, open) {
    var submenu = directSubmenu(item);
    if (!submenu) return;
    item.classList.toggle("is-open", open);
    setSubmenuOpen(submenu, open);
    setToggleState(item, directToggle(item), open);
  }

  function closeSiblingAccordions(item) {
    var parent = item && item.parentElement;
    if (!parent) return;

    for (var i = 0; i < parent.children.length; i++) {
      var sib = parent.children[i];
      if (sib === item || !sib.classList.contains("top-mob")) continue;
      setItemOpen(sib, false);
    }
  }

  function toggleItem(item) {
    if (!item || !directSubmenu(item)) return;
    var toggle = directToggle(item);
    var willOpen = !(toggle && toggle.getAttribute("aria-expanded") === "true");

    closeSiblingAccordions(item);
    setItemOpen(item, willOpen);
  }

  function normalizeItems() {
    qsa(".wrapper-mobile .top-mob, .wrapper-mobile .mob-menu-custom > li").forEach(function (item, idx) {
      if (!item.classList.contains("top-mob")) item.classList.add("top-mob");
      var submenu = directSubmenu(item);
      var hasChildren = !!(submenu && submenu.children && submenu.children.length);
      var toggle = hasChildren ? ensureToggle(item) : directToggle(item);

      if (!hasChildren) {
        item.classList.add("no-children");
        if (toggle) toggle.setAttribute("aria-hidden", "true");
        return;
      }

      if (!submenu.id) submenu.id = "mob-submenu-" + idx;
      setSubmenuOpen(submenu, false);
      setToggleState(item, toggle, false);
      toggle.setAttribute("aria-controls", submenu.id);
    });
  }

  function removeDuplicateHotBlock() {
    qsa(".wrapper-mobile .mob-menu-cta, .wrapper-mobile .mob-hot-grid, .wrapper-mobile .add-btn-mobile").forEach(function (el) {
      if (el && el.parentElement) el.parentElement.removeChild(el);
    });
  }

  function normalizeHotButtonsOrder() {
    var english = isEnglish();
    var items = [
      { href: "https://avangard.by/home/lessees/first_deal/", text: "ЛИЗИНГ ЗА 1 BYN",
        en: "LEASING FOR 1 BYN", cls: "mob-hot-first-deal" },
      { href: "/home/lessees/leasing_objects/", text: "ПРЕДМЕТЫ ЛИЗИНГА", en: "ASSETS FOR LEASING" },
      { href: "/home/fizlitsa/zhilaya-nedvizhimost/", text: "КВАРТИРА / ДОМ В ЛИЗИНГ",
        en: "APARTMENT / HOUSE LEASING" },
      { href: "/home/investors/", text: "ИНВЕСТОРАМ", en: "FOR INVESTORS" },
      { href: "/home/aboutleasing/important_info/required_documents/", text: "ДОКУМЕНТЫ ДЛЯ ЛИЗИНГА",
        en: "LEASING DOCUMENTS" },
      { href: "https://msi.avangardleasing.by/", text: "КРЕДИТНЫЙ ОТЧЕТ (ОНЛАЙН)", en: "CREDIT REPORT (ONLINE)" }
    ];

    qsa(".add-btn-mobile ul").forEach(function (list) {
      if (closest(list, ".wrapper-mobile")) return;
      while (list.firstChild) list.removeChild(list.firstChild);

      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = item.href;
        a.textContent = english ? item.en : item.text;
        if (english && a.pathname.startsWith("/home/")) a.hreflang = "ru";
        if (item.cls) a.className = item.cls;
        if (item.href.indexOf("http") === 0) {
          a.target = "_blank";
          a.rel = "noopener";
        }
        li.appendChild(a);
        list.appendChild(li);
      }
    });
  }

  function onCaptureClick(e) {
    var directLink = closest(
      e.target,
      ".wrapper-mobile .mob-primary-link, .wrapper-mobile .top_link, .wrapper-mobile .top-mob-head > a"
    );

    if (directLink) {
      var href = directLink.getAttribute("href");
      if (!href || href === "#") return;
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      window.location.assign(href);
      return;
    }

    var explicitToggle = closest(
      e.target,
      ".wrapper-mobile .mob-submenu-toggle, .wrapper-mobile .menu-toggle, .wrapper-mobile .top-mob-head button"
    );
    if (explicitToggle) {
      var explicitItem = closest(explicitToggle, ".top-mob");
      var explicitSub = directSubmenu(explicitItem);
      if (!explicitItem || !explicitSub || explicitItem.classList.contains("no-children")) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      toggleItem(explicitItem);
      return;
    }

    var headToggleZone = closest(e.target, ".wrapper-mobile .top-mob-head");
    if (headToggleZone && !closest(e.target, "a")) {
      var zoneItem = closest(headToggleZone, ".top-mob");
      var zoneSub = directSubmenu(zoneItem);
      if (!zoneItem || !zoneSub || zoneItem.classList.contains("no-children")) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      toggleItem(zoneItem);
      return;
    }

    var fallbackItem = closest(e.target, ".wrapper-mobile .top-mob");
    if (!fallbackItem) return;

    if (closest(e.target, ".wrapper-mobile .sub-menu a")) return;
    if (fallbackItem.classList.contains("no-children")) return;
    if (!directSubmenu(fallbackItem)) return;

    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    toggleItem(fallbackItem);
  }

  function bindMenuButtonMirror() {
    qsa(".navbar-toggle[data-target]").forEach(function (trigger) {
      if (trigger.dataset.mmMirrorBound === "1") return;
      var selector = trigger.getAttribute("data-target");
      var panel = selector && document.querySelector(selector);
      if (!panel) return;
      trigger.dataset.mmMirrorBound = "1";
      if (panel.id) trigger.setAttribute("aria-controls", panel.id);

      function dismissOnEscape(event) {
        if (event.key !== "Escape" || event.defaultPrevented ||
            trigger.getAttribute("aria-expanded") !== "true") return;

        var openItem = closest(event.target, ".top-mob.is-open");
        var toggle = openItem && panel.contains(openItem) && directToggle(openItem);
        if (toggle) {
          setItemOpen(openItem, false);
          toggle.focus();
        } else {
          qsa(".top-mob.is-open", panel).forEach(function (item) {
            setItemOpen(item, false);
          });
          trigger.click();
          trigger.focus();
        }
        event.preventDefault();
        event.stopPropagation();
      }

      function sync() {
        var visible = trigger.getClientRects().length > 0;
        var opened = visible && !panel.hidden && getComputedStyle(panel).display !== "none" &&
          (panel.classList.contains("in") || panel.classList.contains("is-open") || panel.offsetHeight > 0);
        trigger.setAttribute("aria-expanded", opened ? "true" : "false");
        trigger.setAttribute("aria-label", isEnglish() ? (opened ? "Close menu" : "Open menu")
                                                        : (opened ? "Закрыть меню" : "Открыть меню"));
        document.body.classList.toggle("mobile-menu-open", opened);
        qsa(".flex-wrapper-mobile, .add-btn-mobile, .phone-mobile").forEach(function (el) {
          el.classList.toggle("is-shifted", opened);
        });
      }

      new MutationObserver(sync).observe(panel, {attributes: true, attributeFilter: ["class", "style", "hidden"]});
      window.addEventListener("resize", sync);
      trigger.addEventListener("keydown", dismissOnEscape);
      panel.addEventListener("keydown", dismissOnEscape);
      trigger.addEventListener("click", function () {
        setTimeout(function () {
          normalizeHotButtonsOrder();
          removeDuplicateHotBlock();
          sync();
        }, 20);
      });
      sync();
    });
  }


  function addContentShortcut() {
    var targets = qsa("#content-wrap");
    if (targets.length !== 1 || document.getElementById("avgl-content-skip")) return;

    var target = targets[0];
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");

    var link = document.createElement("a");
    link.id = "avgl-content-skip";
    link.tabIndex = 0;
    link.className = "sr-only sr-only-focusable btn btn-default";
    link.textContent = isEnglish() ? "Skip to main content" : "К содержанию";
    Object.assign(link.style, {position: "fixed", top: "12px", left: "12px", zIndex: "1040",
      padding: "10px 14px", color: "#fff", backgroundColor: "#9a321b"});

    function setSamePageHref() {
      // The legacy document has a root <base>; build a URL from the actual route.
      var here = new URL(window.location.href);
      here.hash = target.id;
      link.href = here.href;
    }
    setSamePageHref();
    link.addEventListener("focus", setSamePageHref);
    document.body.insertBefore(link, document.body.firstChild);
  }

  function init() {
    addContentShortcut();
    document.documentElement.classList.add("mobile-menu-ux-loaded");
    qsa(".wrapper-mobile .top_link").forEach(function (a) {
      a.classList.add("mob-primary-link");
    });

    removeDuplicateHotBlock();
    normalizeHotButtonsOrder();
    normalizeItems();
    document.body.classList.remove("mobile-menu-open");
    qsa(".flex-wrapper-mobile, .add-btn-mobile, .phone-mobile").forEach(function (el) {
      el.classList.remove("is-shifted");
    });
    document.addEventListener("click", onCaptureClick, true);
    bindMenuButtonMirror();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
