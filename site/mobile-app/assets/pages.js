(() => {
  'use strict';

  const active = [...document.querySelectorAll('.av-destination')].find(link => link.pathname === location.pathname);
  if (active) active.setAttribute('aria-current', 'page');

  function openReadingAnchor() {
    if (!location.hash) return;
    let id;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    const target = document.getElementById(id);
    if (!target?.closest('[data-mobile-reading]')) return;
    let changed = false;
    for (let panel = target.closest('details'); panel; panel = panel.parentElement.closest('details')) {
      if (!panel.open) {
        panel.open = true;
        changed = true;
      }
    }
    if (changed) requestAnimationFrame(() => target.scrollIntoView());
  }
  window.addEventListener('hashchange', openReadingAnchor);
  openReadingAnchor();

  const top = document.getElementById('gotop');
  if (top) {
    const refresh = () => { top.style.display = window.scrollY > innerHeight ? 'block' : 'none'; };
    window.addEventListener('scroll', refresh, {passive: true});
    refresh();
  }

  for (const set of document.querySelectorAll('[data-tabs]')) {
    const list = set.querySelector(':scope > [role=tablist]');
    const focusable = [...list.querySelectorAll('[role=tab]')];
    function activate(button, focus = false) {
      for (const tab of focusable) {
        const selected = button === tab;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
      }
      if (focus) button.focus();
    }
    for (const tab of focusable) {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', event => {
        const index = focusable.indexOf(tab);
        const offset = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1}[event.key];
        if (offset) {
          event.preventDefault();
          activate(focusable[(index + offset + focusable.length) % focusable.length], true);
        } else if (event.key === 'Home' || event.key === 'End') {
          event.preventDefault();
          activate(focusable[event.key === 'Home' ? 0 : focusable.length - 1], true);
        }
      });
    }
    function revealAnchor() {
      const anchor = focusable.find(tab => '#' + tab.getAttribute('aria-controls') === location.hash);
      if (anchor) activate(anchor);
    }
    window.addEventListener('hashchange', revealAnchor);
    revealAnchor();
  }

  const issue = document.querySelector('[data-issue-search]');
  if (issue) {
    const results = [...document.querySelectorAll('.page-bond-screen [role=tabpanel]')];
    issue.addEventListener('input', () => {
      const value = issue.value.replace(/[№\s]/g, '');
      for (const group of results) {
        let visible = 0;
        for (const row of group.querySelectorAll('[data-issue]')) {
          row.hidden = !row.dataset.issue.startsWith(value);
          if (!row.hidden) visible += 1;
        }
        group.querySelector('[data-issue-empty]').hidden = visible > 0;
      }
    });
  }

  const observer = new ResizeObserver(entries => {
    for (const {target} of entries) {
      const hint = target.previousElementSibling;
      const overflow = target.scrollWidth > target.clientWidth + 1;
      hint.hidden = !overflow;
      target.tabIndex = overflow ? 0 : -1;
    }
  });
  for (const scroller of document.querySelectorAll('.page-table-scroll')) {
    const hint = document.createElement('p');
    hint.className = 'page-scroll-hint';
    hint.textContent = 'Прокрутите таблицу по горизонтали';
    hint.hidden = true;
    scroller.before(hint);
    observer.observe(scroller);
  }

  const models = document.querySelector('[data-model-controls]');
  if (models) {
    models.addEventListener('submit', event => {
      event.preventDefault();
      const target = new URL(models.action, location.href);
      for (const [key, value] of new FormData(models)) {
        if (value.trim()) target.searchParams.append(key, value.trim());
      }
      location.assign(target.href);
    });
  }

  const query = new URLSearchParams(location.hash.slice(1));
  const catalogReturn = query.get('catalogReturn');
  const crumb = document.querySelector('.route-crumb a');
  if (catalogReturn && crumb && catalogReturn.startsWith('/home/')) {
    const target = new URL(catalogReturn.slice(1), document.baseURI);
    if (target.origin === location.origin && target.pathname === crumb.pathname) crumb.href = target.href;
  }

  const siteIndex = document.querySelector('[data-page="sitemap"] .route-content');
  if (siteIndex) {
    siteIndex.querySelector('[data-site-status]').textContent = 'Загружаем поиск…';
    import('./site-search.js?v=2').then(({bindSiteSearch}) => bindSiteSearch(siteIndex)).catch(() => {
      siteIndex.querySelector('[data-site-status]').textContent = 'Поиск не загрузился. Обновите страницу.';
    });
  }
})();
