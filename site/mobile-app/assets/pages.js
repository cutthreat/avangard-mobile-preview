(() => {
  'use strict';

  for (const image of document.querySelectorAll('main img, #content-wrap img')) {
    if (!/^https?:\/\//.test(image.src) || image.src.startsWith(location.origin + '/')) continue;

    function showMediaFallback() {
      if (image.classList.contains('av-media-failed')) return;
      const fallback = document.createElement('span');
      fallback.className = 'av-media-fallback';
      fallback.textContent = image.alt.trim() || 'Изображение недоступно';
      if (!image.alt && image.closest('.page-forum-speakers')) {
        fallback.setAttribute('aria-hidden', 'true');
      }
      const width = Number(image.getAttribute('width'));
      const height = Number(image.getAttribute('height'));
      if (width > 0 && height > 0) {
        fallback.style.setProperty('--av-media-width', width + 'px');
        fallback.style.setProperty('--av-media-ratio', width + ' / ' + height);
      }
      image.classList.add('av-media-failed');
      (image.closest('picture') || image).after(fallback);
    }

    image.addEventListener('error', showMediaFallback);
    if (image.complete && !image.naturalWidth) showMediaFallback();
  }

  const active = [...document.querySelectorAll('.av-destination')].find(link => link.pathname === location.pathname);
  if (active) active.setAttribute('aria-current', 'page');

  const copyRequisites = document.querySelector('[data-copy-requisites]');
  if (copyRequisites) {
    const source = document.getElementById('company-requisites');
    const status = document.querySelector('.page-copy-status');
    const manual = document.querySelector('.page-copy-manual');
    copyRequisites.hidden = false;
    copyRequisites.addEventListener('click', async () => {
      manual.hidden = true;
      status.textContent = '';
      const value = [...source.children].filter(block => block.innerText.trim()).map(block =>
        block.innerText.trim().replace(/[\t\u00a0]+/g, ' ').replace(/\n{2,}/g, '\n')
      ).join('\n\n');
      try {
        await navigator.clipboard.writeText(value);
        status.textContent = 'Реквизиты скопированы';
      } catch {
        manual.value = value;
        manual.hidden = false;
        manual.focus();
        manual.select();
        status.textContent = 'Скопируйте выделенный текст';
      }
    });
  }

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

  const dealerDirectory = document.querySelector('[data-dealer-directory]');
  if (dealerDirectory) {
    const input = dealerDirectory.querySelector('[data-dealer-search]');
    const count = dealerDirectory.querySelector('[data-dealer-count]');
    const noResults = dealerDirectory.querySelector('[data-dealer-empty]');
    const normalize = value => value.toLocaleLowerCase('ru').replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    const rows = [...dealerDirectory.querySelectorAll('[data-dealer-search-text]')].map(row =>
      [row, normalize(row.dataset.dealerSearchText)]
    );
    function filterDealers() {
      const tokens = normalize(input.value).split(' ').filter(Boolean);
      let visible = 0;
      for (const [row, searchText] of rows) {
        row.hidden = !tokens.every(token => searchText.includes(token));
        if (!row.hidden) visible++;
      }
      count.textContent = tokens.length ? `Найдено: ${visible} из ${rows.length}` : `Дилеров: ${rows.length}`;
      noResults.hidden = visible !== 0;
    }
    dealerDirectory.querySelector('[data-dealer-search-wrap]').hidden = false;
    input.addEventListener('input', filterDealers);
    window.addEventListener('pageshow', filterDealers);
    filterDealers();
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
  const list = document.querySelector('.page-model-cards');
  if (models && list) {
    const status = document.querySelector('.page-model-count');
    const pagination = document.querySelector('.page-model-pagination');
    const cards = [...list.querySelectorAll('.page-model-card')];
    const title = card => card.querySelector('h2').textContent.trim();
    const order = new Intl.Collator('ru',{numeric:true,sensitivity:'base'});
    const pageSize = 12;

    function renderModels(copyControls) {
      const params = new URLSearchParams(location.search);
      if (copyControls) {
        models.reset();
        for (const field of models.elements) {
          if (!field.name) continue;
          if (field.type === 'checkbox') {
            field.checked = params.getAll(field.name).includes(field.value);
          } else if (params.has(field.name)) {
            field.value = params.get(field.name);
          }
        }
        if (models.querySelector('input[type=checkbox]:checked')) models.querySelector('details').open = true;
      }
      const query = (params.get('search') || '').trim().toLocaleLowerCase('ru');
      const facets = ['body','power','family'].map(name => [name,params.getAll(name + '[]')]);
      const matching = cards.filter(card => {
        if (query && !title(card).toLocaleLowerCase('ru').includes(query)) return false;
        return facets.every(([name,values]) => {
          if (!values.length) return true;
          const value = card.getAttribute('data-model-' + name);
          if (name === 'family') return values.includes(value);
          const cardValues = value.split(' ');
          return values.some(item => cardValues.includes(item))
            || (name === 'power' && params.has('includeUnknown') && cardValues.includes('unknown'));
        });
      });
      const sort = params.get('sort');
      if (sort === 'az' || sort === 'za') {
        matching.sort((a,b) => order.compare(title(a),title(b)) * (sort === 'za' ? -1 : 1));
      }
      const pages = Math.ceil(matching.length / pageSize);
      const page = Math.max(1, Math.min(pages, Number.parseInt(params.get('page'),10) || 1));
      const visible = new Set(matching.slice((page-1)*pageSize,page*pageSize));
      for (const card of cards) card.hidden = !visible.has(card);
      list.prepend(...visible);
      status.textContent = matching.length ? `Найдено моделей: ${matching.length}` : 'Модели по этим условиям не найдены.';
      pagination.replaceChildren();
      for (let index=1; index<=pages && pages>1; index++) {
        const current = index === page;
        const link = document.createElement(current ? 'span' : 'a');
        link.textContent = index;
        if (current) link.setAttribute('aria-current','page');
        else {
          const target = new URL(location.href);
          target.searchParams.set('page',index);
          link.href = target.href;
          link.setAttribute('aria-label','Страница ' + index);
        }
        pagination.append(link);
      }
      pagination.hidden = pages<2;
    }
    models.addEventListener('submit', event => {
      event.preventDefault();
      const target = new URL(location.href);
      target.search = '';
      for (const [key, value] of new FormData(models)) {
        if (value.trim()) target.searchParams.append(key, value.trim());
      }
      history.pushState(null,'',target);
      renderModels(false);
    });
    window.addEventListener('popstate',() => renderModels(true));
    renderModels(true);
  }

  const query = new URLSearchParams(location.hash.slice(1));
  const catalogReturn = query.get('catalogReturn');
  const crumb = document.querySelector('.route-crumb a');
  if (catalogReturn && crumb && catalogReturn.startsWith('/home/')) {
    const target = new URL(catalogReturn.slice(1), document.baseURI);
    if (target.origin === location.origin && target.pathname === crumb.pathname) crumb.href = target.href;
  }

  // Gallery pages use a shared base URL. Keep fragment links on the current document
  // even when the address includes a preview version or calculator parameters.
  if (location.search) {
    for (const link of document.querySelectorAll('a[href*="#"]')) {
      const target = new URL(link.href);
      if (target.origin !== location.origin || target.pathname !== location.pathname || target.search || !target.hash) continue;
      target.search = location.search;
      link.href = target.href;
    }
  }

  const siteIndex = document.querySelector('[data-page="sitemap"] .route-content');
  if (siteIndex) {
    siteIndex.querySelector('[data-site-status]').textContent = 'Загружаем поиск…';
    import('./site-search.js?v=2').then(({bindSiteSearch}) => bindSiteSearch(siteIndex)).catch(() => {
      siteIndex.querySelector('[data-site-status]').textContent = 'Поиск не загрузился. Обновите страницу.';
    });
  }
})();
