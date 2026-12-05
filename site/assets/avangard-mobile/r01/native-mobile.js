(() => {
  'use strict';

  if (!document.documentElement.classList.contains('av-modx-ready')) return;
  const content = document.getElementById('content-wrap');
  if (!content) return;
  const assets = new URL('.',document.currentScript.src);

  function prepareFormFields() {
    for (const paragraph of content.querySelectorAll('.feedback > p')) {
      if (!paragraph.textContent.trim() && !paragraph.querySelector('img, video, iframe')) {
        paragraph.classList.add('av-native-empty-copy');
      }
    }
    const examples = {
      fbName: ['Александр','given-name'],
      calcLeadName: ['Александр','given-name'],
      lfScheduleName: ['Александр','given-name'],
      fbCompany: ['ООО «Пример»','organization'],
      fbEmail: ['name@example.by','email'],
      fbPhone: ['+375 (29) 123-45-67','tel'],
      fbText: ['Например, хочу узнать условия лизинга автомобиля'],
    };
    const names = [];
    for (const [id,[placeholder,autocomplete]] of Object.entries(examples)) {
      const field = content.querySelector('#' + id);
      if (!field) continue;
      field.placeholder = placeholder;
      if (autocomplete) field.autocomplete = autocomplete;
      if (autocomplete === 'given-name') names.push(field);
    }
    if (!names.length) return;
    import(new URL('name-suggestions.js?v=56',assets).href).then(({bindNameSuggestions}) => {
      for (const field of names) {
        field.parentElement.classList.add('page-name-field');
        bindNameSuggestions(field);
      }
    }).catch(() => {
      // The original fields remain usable if the suggestion list fails to load.
    });
  }

  function compactCalculator() {
    const section = content.querySelector('#leasing-fl-page #calculator-section:has(#leasing-types)');
    if (!section) return;
    const price = section.querySelector('#priceInput')?.closest('.lf-slider-head');
    const term = section.querySelector('#lfLongTermToggle')?.closest('label');
    const currency = section.querySelector('#lfCurrencyWrap');
    const parameters = section.querySelector('.lf-calc-columns');
    const type = section.querySelector('.lf-lease-type-panel');
    const scenarios = section.querySelector('#lfCalcScenarioWrap');
    const vat = section.querySelector('#lfVatLegalNote');
    if (!price || !term || !currency || !parameters || !type || !scenarios || !vat) return;

    const extra = document.createElement('details');
    extra.className = 'av-calc-extra';
    const extraTitle = document.createElement('summary');
    extraTitle.textContent = 'Тип лизинга и другие параметры';
    extra.append(extraTitle);

    const currencies = document.createElement('select');
    currencies.className = 'av-calc-currencies';
    currencies.setAttribute('aria-label','Валюта');
    const radios = [...currency.querySelectorAll('input[type="radio"]')];
    for (const radio of radios) currencies.add(new Option(radio.value,radio.value));
    function reflectCurrency() {
      radios.forEach((radio, index) => {
        currencies.options[index].hidden = radio.disabled;
        if (radio.checked) currencies.value = radio.value;
      });
    }
    currency.addEventListener('change', reflectCurrency);
    currencies.addEventListener('change', () => radios.find(radio => radio.value === currencies.value)?.click());
    const change = new MutationObserver(reflectCurrency);
    change.observe(currency, {attributes:true, attributeFilter:['class','disabled'], subtree:true});

    const entries = [type,scenarios,term,vat].map(node => {
      const marker = document.createComment('Original calculator position');
      node.before(marker);
      return {node, marker};
    });
    const mobile = matchMedia('(max-width: 767px)');
    function update() {
      if (mobile.matches) {
        parameters.before(extra);
        price.append(currencies);
        for (const {node} of entries) extra.append(node);
        reflectCurrency();
        section.classList.add('av-calc-compact');
      } else {
        for (const {node, marker} of entries) marker.after(node);
        currencies.remove();
        extra.remove();
        section.classList.remove('av-calc-compact');
      }
    }
    update();
    if (mobile.matches && location.hash === '#calculator-section') {
      requestAnimationFrame(() => requestAnimationFrame(() => section.scrollIntoView({block:'start'})));
    }
    mobile.addEventListener('change', update);
  }

  const newsPath = '/home/company/news/';
  const sitePath = '/' + location.pathname.slice(new URL(document.baseURI).pathname.length);
  const inNews = sitePath.startsWith(newsPath);
  const article = inNews && content.matches('.content-news')
    ? content.querySelector(':scope > .center_c') : null;

  function prepareNews() {
    const archive = sitePath === newsPath && content.querySelector('.mnews');
    const heading = (archive ? content : article)?.querySelector('h1');
    if (!heading) return;
    content.classList.add(archive ? 'av-news-archive' : 'av-news-article');
    if (archive) return;

    const back = document.createElement('a');
    back.href = new URL(newsPath.slice(1), document.baseURI).href;
    back.className = 'av-news-back';
    back.textContent = 'Все новости';

    const firstBlock = [...article.children].find(node =>
      node !== heading && !node.matches('a.iframe, style, script') && node.textContent.trim());
    const datePattern = /^(?:\d{1,2}\s+(?:января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)\s+\d{4}|\d{1,2}[./]\d{1,2}[./]\d{2,4})(?:\s*г\.?)?$/iu;
    const date = firstBlock?.matches('p, time, .news-date, [itemprop="datePublished"]')
      && datePattern.test(firstBlock.textContent.replace(/\s+/g,' ').trim()) ? firstBlock : null;
    const position = document.createComment('News date position');
    date?.before(position);
    const print = article.querySelector(':scope > a.iframe');
    const printPosition = document.createComment('News print position');
    print?.before(printPosition);

    const coverSources = {
      'cupon-bonds-avangard.by.jpg':'bonds',
      '748bb155fbf4c436ea78.jpg':'bonds',
      'cupon-tokens-avangard.by.jpg':'tokens',
      '39bf68b3a825e77a1d0d.jpg':'tokens',
    };
    const covers = [...article.querySelectorAll('img[src]')].flatMap(original => {
      const source = new URL(original.src).pathname.split('/').at(-1);
      const variant = Object.hasOwn(coverSources,source) ? coverSources[source] : '';
      if (!variant) return [];
      const next = document.createElement('img');
      next.src = new URL('images/editorial/' + variant + '.svg',assets).href;
      next.className = 'av-editorial-cover';
      next.alt = '';
      next.width = 1000;
      next.height = 500;
      return [[original,next]];
    });
    const tables = [...article.querySelectorAll('table.table-with-arrows')].filter(table => {
      const header = newsTableHeader(table);
      return header || (table.tHead?.rows.length && table.rows[0].cells.length >= 5);
    }).map(table => {
      const marker = document.createComment('News table position');
      table.before(marker);
      const panel = document.createElement('details');
      panel.className = 'av-news-data';
      const summary = document.createElement('summary');
      summary.textContent = 'Данные по выпускам';
      panel.append(summary);
      return {table, marker, panel};
    });

    const headings = tables.length ? [] : [...article.querySelectorAll('h2')]
      .filter(node => !node.closest('table') && node.textContent.trim());
    const headingById = new Map(headings.filter(node => node.id).map(node => [node.id, node]));
    const sourceToc = [...article.querySelectorAll('nav, [class$="-summary"], [class*="-summary "]')]
      .map(container => ({
        container,
        entries: [...container.querySelectorAll('a[href*="#"]')].map(link => {
          const url = new URL(link.href);
          if (url.origin !== location.origin || url.pathname !== location.pathname) return null;
          const node = headingById.get(url.hash.slice(1));
          return node && [node, link.textContent.trim()];
        }).filter(Boolean),
      }))
      .find(candidate => candidate.entries.length >= 2);
    const tocEntries = sourceToc?.entries ?? (headings.length >= 4
      ? headings.map(node => [node, node.textContent.trim()]) : []);
    const contents = document.createElement('details');
    contents.className = 'av-news-contents';
    if (tocEntries.length) {
      const summary = document.createElement('summary');
      summary.textContent = 'Содержание';
      const nav = document.createElement('nav');
      nav.setAttribute('aria-label', 'Содержание статьи');
      const list = document.createElement('ul');
      tocEntries.forEach(([node, title], index) => {
        let id = node.id || `av-news-section-${index + 1}`;
        while (document.getElementById(id) && document.getElementById(id) !== node) id += '-section';
        node.id = id;
        const link = document.createElement('a');
        const destination = new URL(location.href);
        destination.hash = id;
        link.href = destination.href;
        link.textContent = title;
        const item = document.createElement('li');
        item.append(link);
        list.append(item);
      });
      nav.append(list);
      contents.append(summary, nav);
    }

    const mobile = matchMedia('(max-width: 767px)');
    function update() {
      if (mobile.matches) {
        for (const [original,next] of covers) original.replaceWith(next);
        heading.before(back);
        if (date) {
          date.classList.add('av-news-date');
          heading.before(date);
        }
        if (tocEntries.length) {
          const target = sourceToc?.container ?? headings[0];
          target.before(contents);
          sourceToc?.container.classList.add('av-news-desktop-contents');
        }
        if (print) article.append(print);
        for (const {table, marker, panel} of tables) {
          marker.after(panel);
          panel.append(table);
        }
      } else {
        for (const [original,next] of covers) next.replaceWith(original);
        back.remove();
        contents.remove();
        sourceToc?.container.classList.remove('av-news-desktop-contents');
        if (print) printPosition.after(print);
        if (date) {
          date.classList.remove('av-news-date');
          position.after(date);
        }
        for (const {table, marker, panel} of tables) {
          marker.after(table);
          panel.remove();
        }
      }
    }
    update();
    mobile.addEventListener('change', update);
  }

  function newsTableHeader(table) {
    if (!article || !table.matches('table.z-table.table-with-arrows')) return null;
    return Array.from(table.rows).find(row => row.cells.length >= 5
      && row.nextElementSibling?.cells.length === row.cells.length
      && Array.from(row.cells).every(cell => cell.colSpan === 1 && cell.querySelector('strong,b'))) ?? null;
  }

  function mapColumns(rows, visit) {
    const slots = rows.map(() => []);
    rows.forEach((row, index) => {
      let start = 0;
      for (const cell of row.cells) {
        const width = cell.colSpan;
        while (slots[index].slice(start, start + width).some(Boolean)) start++;
        const end = start + width;
        const height = Math.min(cell.rowSpan || rows.length - index, rows.length - index);
        for (let y = index; y < index + height; y++) {
          for (let x = start; x < end; x++) slots[y][x] = true;
        }
        visit(cell, start, end);
        start = end;
      }
    });
  }

  function addLabels(table) {
    const hasTableHead = Boolean(table.tHead?.rows.length);
    const legacyHeading = !hasTableHead && (table.matches('.avgl-bonds-labelled') ? table.rows[0] : newsTableHeader(table));
    if (!hasTableHead && !legacyHeading) return;
    const headings = [];
    const headRows = hasTableHead ? [...table.tHead.rows] : [legacyHeading];
    mapColumns(headRows, (cell, start, end) => {
      const label = cell.innerText.replace(/\s+/g, ' ').trim();
      if (label) headings.push({start, end, label});
    });
    if (headings.reduce((count, item) => Math.max(count, item.end), 0) < 5) return;
    table.dataset.avNativeRecords = '';
    if (legacyHeading) legacyHeading.dataset.avRecordHeader = '';
    if (!table.hasAttribute('role')) table.setAttribute('role', 'table');
    for (const group of [table.tHead, ...table.tBodies, table.tFoot].filter(Boolean)) {
      if (!group.hasAttribute('role')) group.setAttribute('role', 'rowgroup');
      for (const row of group.rows) {
        if (!row.hasAttribute('role')) row.setAttribute('role', 'row');
        for (const cell of row.cells) {
          if (!cell.hasAttribute('role')) {
            const role = headRows.includes(row) ? 'columnheader'
              : cell.tagName === 'TH' ? 'rowheader' : 'cell';
            cell.setAttribute('role', role);
          }
        }
      }
    }
    for (const body of [...table.tBodies, table.tFoot].filter(Boolean)) {
      mapColumns([...body.rows], (cell, start, end) => {
        if (cell.colSpan > 1 || headRows.includes(cell.parentElement)) return;
        const parts = headings.filter(item => item.start < end && item.end > start);
        cell.dataset.avColumn = [...new Set(parts.map(item => item.label))].join(' / ');
      });
    }
  }

  function updateTables() {
    for (const table of content.querySelectorAll('table')) addLabels(table);
    for (const table of document.querySelectorAll('.lf-schedule-modal table')) {
      if (!content.contains(table)) addLabels(table);
    }
  }

  let queued = false;
  const observer = new MutationObserver(records => {
    const changesTable = records.some(({target, addedNodes}) =>
      target.nodeType === Node.ELEMENT_NODE && (target.closest('table') ||
        [...addedNodes].some(node => node.nodeType === Node.ELEMENT_NODE &&
          (node.matches('table') || node.querySelector('table')))));
    if (queued || !changesTable) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      updateTables();
    });
  });
  compactCalculator();
  prepareFormFields();
  updateTables();
  prepareNews();
  observer.observe(content, {childList:true, subtree:true, characterData:true});
  for (const modal of document.querySelectorAll('.lf-schedule-modal')) {
    if (!content.contains(modal)) observer.observe(modal, {childList:true, subtree:true, characterData:true});
  }
})();
