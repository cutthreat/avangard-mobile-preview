(() => {
  'use strict';
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  if (window.parent !== window) {
    window.addEventListener('click',event => {
      const link = event.target.closest?.('a[href]');
      if (!link || event.defaultPrevented || event.button !== 0 || !/^https?:$/.test(link.protocol) || link.origin === location.origin) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      window.open(link.href,'_blank','noopener');
    },true);
  }
  const trigger = one('.navbar-toggle[data-target="#navbar-main"]');
  const menu = one('#navbar-main');
  function toggleMenu(open) {
    menu.style.display = open ? 'block' : 'none';
    menu.classList.toggle('in', open);
    trigger.classList.toggle('collapsed', !open);
    trigger.setAttribute('aria-expanded', String(open));
    trigger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }
  trigger.addEventListener('click', () => toggleMenu(trigger.getAttribute('aria-expanded') !== 'true'));

  const dropdowns = [
    ['#topbar-search-toggle', '#topbar-search-item'],
    ['#topbar-phone-toggle', '#topbar-phone-dropdown'],
  ];
  for (const [button, panel] of dropdowns) {
    const control = one(button);
    const group = one(panel);
    control.addEventListener('click', () => {
      const opened = group.classList.toggle('is-open');
      control.setAttribute('aria-expanded', String(opened));
      if (opened && button === '#topbar-search-toggle') one('#ajaxSearch_input').focus();
    });
    document.addEventListener('click', event => {
      if (!group.contains(event.target)) {
        group.classList.remove('is-open');
        control.setAttribute('aria-expanded','false');
      }
    });
    group.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        group.classList.remove('is-open');
        control.setAttribute('aria-expanded','false');
        control.focus();
      }
    });
  }
  one('#ajaxSearch_form').target = '_blank';
  for (const section of all('.leftmenu1 > a')) {
    const text = section.nextElementSibling;
    section.setAttribute('aria-expanded', String(getComputedStyle(text).display !== 'none'));
    section.addEventListener('click', event => {
      event.preventDefault();
      const show = section.getAttribute('aria-expanded') !== 'true';
      text.style.display = show ? 'block' : 'none';
      section.setAttribute('aria-expanded', String(show));
    });
  }

  const manage = one('#avConsentManageButton');
  const banner = one('#avConsentBanner');
  const settings = one('#avConsentModal');
  const categories = all('#avConsentModal input[type="checkbox"]:not([disabled])');
  function hidePreferences() {
    settings.classList.remove('av-consent-modal--open');
    settings.style.display = 'none';
    settings.setAttribute('aria-hidden', 'true');
    banner.style.display = 'none';
    manage.focus({preventScroll:true});
  }
  function showPreferences() {
    settings.style.display = 'flex';
    settings.classList.add('av-consent-modal--open');
    settings.setAttribute('aria-hidden', 'false');
    one('#avConsentClose').focus();
  }
  [manage,one('#avConsentOpenSettings')].forEach(button => button.addEventListener('click', showPreferences));
  [one('#avConsentSave'),one('#avConsentClose')].forEach(button => button.addEventListener('click', hidePreferences));
  for (const button of [one('#avConsentRejectAll'),one('#avConsentModalRejectAll'),one('#avConsentAcceptAll'),one('#avConsentModalAcceptAll')]) {
    button.addEventListener('click', () => {
      categories.forEach(input => input.checked = button.id.includes('AcceptAll'));
      hidePreferences();
    });
  }
  settings.addEventListener('keydown', e => { if (e.key === 'Escape') hidePreferences(); });

  const originalCallback = one('.al-footer-callback-btn');
  const feedback = document.createElement('a');
  feedback.className = originalCallback.className;
  feedback.href = new URL('#FeedBackForm',one('a.top_link[href*="/company/contacts/"]').href);
  feedback.textContent = 'Форма обратной связи';
  originalCallback.replaceWith(feedback);

  const launcher = feedback.cloneNode();
  launcher.className = 'feedback-launcher';
  launcher.setAttribute('aria-label',feedback.textContent);
  launcher.innerHTML = '<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></svg>';
  document.body.append(launcher);

  const top = one('#gotop');
  top.setAttribute('aria-label','Наверх');
  function updateBackToTop() {
    const visible = window.scrollY > window.innerHeight;
    top.style.display = visible ? 'block' : 'none';
    top.style.opacity = visible ? '1' : '0';
  }
  window.addEventListener('scroll', updateBackToTop,{passive:true});
  top.addEventListener('click', e => { e.preventDefault(); window.scrollTo(0,0); });

  // The presentation can jump the viewport to an existing element, like scrolling the page.
  const locations = {
    home: 'header', material: '#content-wrap', important: '.warning',
    news: '.news', offers: '.spec', catalog: '.scroll', 'catalog-list': '.scroll', footer: 'footer',
  };
  function showSection(name) {
    if (window.avangardMobilePresentation?.prepare(name)) return;
    if (name === 'menu') {
      window.scrollTo(0,0);
      toggleMenu(true);
      return;
    }
    const section = locations[name];
    if (!section) return;
    toggleMenu(false);
    if (name === 'home') window.scrollTo(0,0);
    else one(section).scrollIntoView({block:'start'});
  }
  window.addEventListener('message', event => {
    if (window.parent !== window && event.source === window.parent && event.data?.type === 'avangard-view') showSection(event.data.section);
  });
})();
