(() => {
  'use strict';
  const frame = document.querySelector('iframe');
  const select = document.querySelector('[data-screen]');
  const direct = document.querySelector('[data-open]');
  const shortcuts = [...document.querySelectorAll('[data-shortcut]')];
  const aliases = new Map(shortcuts.map(a => [a.hash.slice(1),a.dataset.shortcut]));
  let appliedHash = location.hash;
  let pendingUrl = null;

  function previewLocation() {
    const url = frame.contentDocument?.URL;
    return url?.startsWith(location.origin + '/mobile/') ? new URL(url) : null;
  }

  function render(loc) {
    const path = loc.pathname.slice('/mobile'.length);
    const selection = path === '/index.php' ? path + loc.search : path;
    const route = path + loc.hash;
    for (const anchor of shortcuts) {
      if (anchor.dataset.shortcut === route) anchor.setAttribute('aria-current','page');
      else anchor.removeAttribute('aria-current');
    }
    if (selection && ![...select.options].some(option => option.value === selection)) {
      const title = frame.contentDocument?.querySelector('h1')?.textContent?.trim() || selection;
      select.add(new Option(title,selection));
    }
    select.value = selection;
    const title = select.selectedOptions[0]?.textContent || 'Страница';
    frame.title = 'Мобильный макет «' + title + '»';
    direct.href = loc.href;
  }

  function show(path) {
    const dest = new URL('/mobile' + path,location.href);
    pendingUrl = dest.href;
    if (previewLocation()?.href === pendingUrl) syncRoute();
    else frame.src = pendingUrl;
  }

  function byHash() {
    appliedHash = location.hash;
    const key = appliedHash.slice(1);
    const page = aliases.get(key) || (key.startsWith('/') && !key.startsWith('//') ? key : null);
    if (page) show(page);
  }

  function syncRoute() {
    if (location.hash !== appliedHash) {
      byHash();
      return;
    }
    const loc = previewLocation();
    if (!loc || (pendingUrl && loc.href !== pendingUrl)) return;
    pendingUrl = null;
    render(loc);
    const path = loc.pathname.slice('/mobile'.length);
    const route = path + loc.hash;
    const alias = !loc.search && [...aliases].find(([,target]) => target === route)?.[0];
    history.replaceState(null,'','#' + (alias || path + loc.search + loc.hash));
    appliedHash = location.hash;
  }

  frame.addEventListener('load', () => {
    if (!previewLocation()) return;
    frame.contentWindow.addEventListener('hashchange',syncRoute);
    syncRoute();
  });
  select.addEventListener('change', () => show(select.value));
  for (const button of document.querySelectorAll('[data-width]')) {
    button.addEventListener('click', () => {
      document.querySelector('.device').style.setProperty('--phone-width',button.dataset.width+'px');
      for (const peer of document.querySelectorAll('[data-width]')) peer.setAttribute('aria-pressed',String(peer === button));
    });
  }
  window.addEventListener('hashchange',byHash);
  byHash();
})();
