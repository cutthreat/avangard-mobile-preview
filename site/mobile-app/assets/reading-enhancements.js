(() => {
  'use strict';

  const mobile = matchMedia('(min-width: 320px) and (max-width: 430px)');
  const assetRoot = new URL('../../', document.currentScript.src);
  const cleanups = [];
  let posDetailsOpen = false;

  function linkPhones(container) {
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      if (node.parentElement.closest('a, button')) continue;
      const pattern = /\+375(?:[\s()-]*\d){9}/g;
      const matches = [...node.data.matchAll(pattern)];
      if (!matches.length) continue;
      const parts = document.createDocumentFragment();
      let start = 0;
      for (const match of matches) {
        parts.append(document.createTextNode(node.data.slice(start, match.index)));
        const link = document.createElement('a');
        link.href = 'tel:+' + match[0].replace(/\D/g, '');
        link.textContent = match[0];
        parts.append(link);
        start = match.index + match[0].length;
      }
      parts.append(document.createTextNode(node.data.slice(start)));
      node.replaceWith(parts);
    }
  }

  function prepareBondContact() {
    if (!location.pathname.includes('/home/investors/bonds/issue')) return;
    const content = document.querySelector('.route-content > .page-copy');
    const headings = [...(content?.children || [])].slice(0, 3);
    if (headings.length !== 3 || headings.some(node => node.tagName !== 'H2') ||
        !/консультаци[юя].*покупк[еуы].*облигаци/i.test(headings[0].textContent) ||
        !/\+375/.test(headings[1].textContent)) return;
    const panel = document.createElement('section');
    panel.className = 'av-reading-bond-contact';
    panel.setAttribute('aria-label', 'Консультация по покупке облигаций');
    content.classList.add('av-reading-bond-page');
    for (const heading of headings) {
      const line = document.createElement('p');
      line.append(...heading.cloneNode(true).childNodes);
      linkPhones(line);
      panel.append(line);
      heading.classList.add('av-reading-bond-original');
    }
    headings[0].before(panel);
    cleanups.push(() => {
      panel.remove();
      content.classList.remove('av-reading-bond-page');
      headings.forEach(heading => heading.classList.remove('av-reading-bond-original'));
    });
  }

  function hideEmptyTableParagraphs() {
    if (!location.pathname.includes('/home/investors/bonds/issue')) return;
    const hidden = [];
    for (const paragraph of document.querySelectorAll('.table-frame td > p')) {
      if (!paragraph.textContent.trim() && !paragraph.querySelector('img, svg, video, iframe, input, button, a')) {
        paragraph.classList.add('av-reading-empty');
        hidden.push(paragraph);
      }
    }
    cleanups.push(() => hidden.forEach(paragraph => paragraph.classList.remove('av-reading-empty')));
  }

  function compactOfferDetails() {
    if (!location.pathname.endsWith('/home/lessees/deals/')) return;
    const image = document.querySelector('.page-model img');
    if (image) {
      const old = ['src', 'srcset', 'sizes'].map(name => [name, image.getAttribute(name)]);
      image.src = new URL('images/property-studio/car.webp', assetRoot).href;
      image.srcset = new URL('images/property-studio/car-small.webp', assetRoot).href + ' 560w, ' +
        new URL('images/property-studio/car.webp', assetRoot).href + ' 1000w';
      image.sizes = '(max-width: 430px) 90vw, 728px';
      cleanups.push(() => old.forEach(([name, value]) => {
        if (value === null) image.removeAttribute(name); else image.setAttribute(name, value);
      }));
    }
    for (const details of document.querySelectorAll('.page-model-details[open]')) {
      const summary = details.querySelector(':scope > summary');
      if (!summary) continue;
      let userChanged = false;
      const markChanged = () => { userChanged = true; };
      summary.addEventListener('click', markChanged);
      details.open = false;
      cleanups.push(() => {
        summary.removeEventListener('click', markChanged);
        if (!userChanged) details.open = true;
      });
    }
  }

  function preparePosPage() {
    if (!location.pathname.endsWith('/home/lessees/pos/')) return;
    const content = document.querySelector('.route-content');
    const heading = content?.querySelector(':scope > h1');
    const article = content?.querySelector(':scope > article.page-reading');
    if (!heading || !article || heading.textContent.trim() !== 'ТЕРМИНАЛЫ / КАССЫ') return;
    const originalTitle = heading.textContent;
    heading.textContent = 'POS-терминалы и кассы';
    const intro = document.createElement('div');
    intro.className = 'av-pos-intro';
    const description = document.createElement('p');
    description.textContent = 'POS-терминалы и кассовое оборудование для приёма платежей.';
    const action = document.createElement('a');
    action.className = 'route-button route-button--primary';
    action.href = new URL('home/lessees/ca/#calculator-section', assetRoot).href;
    action.textContent = 'Рассчитать платёж';
    intro.append(description, action);
    const details = document.createElement('details');
    details.className = 'route-details av-pos-details';
    details.dataset.mobileReading = '';
    const summary = document.createElement('summary');
    summary.textContent = 'Условия и поставщики';
    details.open = posDetailsOpen;
    article.before(intro, details);
    details.append(summary, article);
    try {
      const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target && article.contains(target)) details.open = true;
    } catch { /* Ignore malformed fragment identifiers. */ }
    cleanups.push(() => {
      posDetailsOpen = details.open;
      details.replaceWith(article);
      intro.remove();
      heading.textContent = originalTitle;
    });
  }

  function prepareNewsTables(article) {
    const title = document.querySelector('.route-title')?.textContent || '';
    if (!/облигац|токен/i.test(title)) return;
    for (const frame of article.querySelectorAll('.table-frame')) {
      const table = frame.querySelector('table');
      if (!table || table.rows.length < 5 || frame.closest('details') || frame.querySelector('form, input, select, textarea')) continue;
      const disclosure = document.createElement('details');
      disclosure.className = 'route-details av-reading-table';
      disclosure.dataset.mobileReading = '';
      const summary = document.createElement('summary');
      const caption = table.querySelector(':scope > caption')?.textContent.replace(/\s+/g, ' ').trim();
      summary.textContent = caption
        ? (caption.length > 80 ? caption.slice(0, 77).replace(/\s+\S*$/, '') + '…' : caption)
        : 'Данные по выпускам';
      const content = document.createElement('div');
      content.className = 'route-copy';
      const hint = frame.previousElementSibling?.classList.contains('page-scroll-hint') ? frame.previousElementSibling : null;
      (hint || frame).before(disclosure);
      if (hint) content.append(hint);
      content.append(frame);
      disclosure.append(summary, content);
      try {
        const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (target && frame.contains(target)) disclosure.open = true;
      } catch { /* Ignore malformed fragment identifiers. */ }
      cleanups.push(() => disclosure.replaceWith(...content.childNodes));
    }
  }

  function prepareNewsMetadata(article) {
    const heading = article.firstElementChild;
    if (heading?.tagName !== 'H2') return;
    const text = heading.textContent.replace(/\s+/g, ' ').trim();
    const date = /^(?:(?:минск|москва|беларусь)\s*[,–—-]\s*)?\d{1,2}\s+(?:января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)\s+(?:19|20)\d{2}(?:\s*г(?:ода|\.)?)?(?:\s*[,–—-]\s*(?:www\.)?[\w.-]+)?\s*$/iu;
    if (!date.test(text)) return;
    heading.classList.add('av-reading-source-meta');
    cleanups.push(() => heading.classList.remove('av-reading-source-meta'));
  }

  function prepareVideoContents(article) {
    for (const paragraph of article.querySelectorAll('p')) {
      const text = paragraph.textContent.replace(/\s+/g, ' ').trim();
      if (!/^внутри\s+видео\s*:/iu.test(text) || paragraph.closest('details') ||
          paragraph.querySelectorAll('a[href]').length < 8 || paragraph.querySelectorAll('br').length < 8) continue;
      const details = document.createElement('details');
      details.className = 'route-details av-reading-video';
      details.dataset.mobileReading = '';
      const summary = document.createElement('summary');
      summary.textContent = 'Содержание видео';
      paragraph.before(details);
      details.append(summary, paragraph);
      try {
        const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (target && paragraph.contains(target)) details.open = true;
      } catch { /* Ignore malformed fragment identifiers. */ }
      cleanups.push(() => details.replaceWith(paragraph));
    }
  }

  // Some older interviews use a table solely to position text and photographs.
  // Restrict this treatment to genuine question-and-answer layouts, never data tables.
  function prepareInterviewTables(article) {
    for (const table of article.querySelectorAll('.table-frame > table')) {
      const rows = [...table.rows];
      if (rows.length < 2 || table.querySelector('th, caption, form, input, textarea, select, table') ||
          table.textContent.trim().length < 1200 || table.querySelectorAll('p').length < 4) continue;
      // This specific magazine spread pairs running text with photo credits
      // in a second cell. Its section headings and photographs distinguish it
      // from the financial tables in other news items.
      const magazine = location.pathname.endsWith('/home/company/news/kak_sohranit_privychnyj_uroven-zhizni_na_pensii/') &&
        table.querySelectorAll('h4').length >= 5 && !!table.querySelector('img');
      if (!magazine && rows.some(row => [...row.cells].filter(cell => cell.textContent.trim().length >= 80).length > 1)) continue;
      const questions = magazine ? [...table.querySelectorAll('h4')].filter(node => labelOf(node).length >= 4) :
        [...table.querySelectorAll('strong,b')].filter(node => {
        const text = node.textContent.replace(/\s+/g, ' ').trim();
        return !node.parentElement.closest('strong,b') && text.length >= 15 && text.length <= 300 && text.endsWith('?');
      });
      if (questions.length < 3) continue;

      table.classList.add('av-reading-interview');
      const hidden = [...table.querySelectorAll('td')].filter(cell =>
        !cell.textContent.trim() && !cell.querySelector('a, img, picture, video, iframe, svg, [id]'));
      hidden.forEach(cell => cell.classList.add('av-reading-interview-empty'));
      const semanticNodes = [table.closest('.table-frame'), table, ...table.querySelectorAll('thead,tbody,tfoot,tr,th,td')];
      const roles = semanticNodes.map(node => [node, node.getAttribute('role')]);
      const present = () => {
        if (!mobile.matches || !table.classList.contains('av-reading-interview')) return;
        semanticNodes.forEach(node => node.setAttribute('role', 'presentation'));
      };
      present();
      // The general table script also adds roles; reapply after deferred scripts run.
      if (document.readyState !== 'complete') document.addEventListener('DOMContentLoaded', present, {once: true});

      const details = document.createElement('details');
      details.className = 'route-details page-reading-index av-reading-contents';
      const summary = document.createElement('summary');
      summary.textContent = magazine ? 'Содержание статьи' : 'Вопросы интервью';
      const nav = document.createElement('nav');
      nav.setAttribute('aria-label', summary.textContent);
      const list = document.createElement('ul');
      const generated = [];
      questions.forEach((question, index) => {
        question.classList.add('av-reading-interview-question');
        if (!question.id) {
          let id = 'av-interview-question-' + (index + 1);
          while (document.getElementById(id)) id += '-a';
          question.id = id;
          generated.push([question, id]);
        }
        const link = document.createElement('a');
        const target = new URL(location.href);
        target.hash = question.id;
        link.href = target.href;
        link.textContent = question.textContent.replace(/\s+/g, ' ').trim();
        const item = document.createElement('li');
        item.append(link);
        list.append(item);
      });
      nav.append(list);
      details.append(summary, nav);
      const frame = table.closest('.table-frame');
      const hint = frame.previousElementSibling?.classList.contains('page-scroll-hint') ? frame.previousElementSibling : null;
      (hint || frame).before(details);
      cleanups.push(() => {
        details.remove();
        table.classList.remove('av-reading-interview');
        hidden.forEach(cell => cell.classList.remove('av-reading-interview-empty'));
        questions.forEach(question => question.classList.remove('av-reading-interview-question'));
        roles.forEach(([node, role]) => role === null ? node.removeAttribute('role') : node.setAttribute('role', role));
        generated.forEach(([node, id]) => { if (node.id === id) node.removeAttribute('id'); });
      });
    }
  }

  function labelOf(node) {
    return node.textContent.replace(/\s+/g, ' ').trim();
  }

  function prepareArticleContents(article) {
    if (article.textContent.trim().length < 1800 || article.querySelector('.page-reading-index')) return;
    const bond = location.pathname.includes('/home/investors/bonds/issue');
    const suitable = heading => {
      const text = labelOf(heading);
      if (bond) return text.length >= 7 && text.length <= 150 && !heading.classList.contains('av-reading-bond-original');
      return text.length >= 10 && text.length <= 150 && !heading.classList.contains('av-reading-source-meta') && !heading.closest('table, nav, details');
    };
    let headings = [...article.querySelectorAll(bond ? 'h2' : 'h2,h3')].filter(suitable);
    if (!bond && headings.length < 2) headings = [...article.querySelectorAll('h2,h3,h4')].filter(suitable);
    let title = bond ? 'Разделы выпуска' : 'Содержание';
    const pointLabels = new Map();
    if (location.pathname.endsWith('/home/aboutleasing/250/ukaz-465/')) {
      for (const item of article.querySelectorAll(':scope > p')) {
        const number = /^(\d+(?:\.\d+)?)\.\s+/u.exec(labelOf(item))?.[1];
        if (number) pointLabels.set(item, (number.includes('.') ? 'Подпункт ' : 'Пункт ') + number);
      }
      if (pointLabels.size >= 3) {
        headings = [...pointLabels.keys()];
        title = 'Пункты указа';
      }
    }
    if (!bond && headings.length < 2) {
      const blocks = [...article.children].filter(node => node.matches('p, div') && !node.querySelector('a, li, table, details'));
      const questions = blocks.filter(node => /^[–—-]\s*[^?]{8,220}\?$/u.test(labelOf(node)) ||
        (node.nextElementSibling?.tagName === 'HR' && /^[–—-]\s*.{8,220}$/u.test(labelOf(node))));
      const upper = blocks.filter(node => {
        const text = labelOf(node);
        return text.length >= 12 && text.length <= 110 && /[А-ЯЁ]{3}/u.test(text) && text === text.toUpperCase();
      });
      if (questions.length >= 3) {
        headings = questions;
        title = 'Вопросы интервью';
      } else if (upper.length >= 3) {
        headings = upper;
      }
    }
    // Older articles sometimes use standalone bold text instead of section headings.
    if (!bond && headings.length < 2 && article.textContent.trim().length >= 4000) {
      headings = [...article.querySelectorAll('strong,b')].filter(node => {
        const text = node.textContent.replace(/\s+/g, ' ').trim();
        const block = node.closest('p,div,section');
        return !node.parentElement.closest('strong,b') && !node.closest('table,nav,details,a') &&
          text.length >= 10 && text.length <= 160 && (text.length <= 85 || text.endsWith('?')) &&
          !(text.length > 45 && /\s[–—]\s/u.test(text) && !text.endsWith('?')) &&
          block && block.textContent.replace(/\s+/g, ' ').trim() === text;
      });
      if (headings.length < 3) return;
    }
    if (headings.length < 2) return;
    const details = document.createElement('details');
    details.className = 'route-details page-reading-index av-reading-contents';
    details.dataset.mobileReading = '';
    const summary = document.createElement('summary');
    summary.textContent = title;
    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', title === 'Содержание' ? 'Содержание статьи' : title);
    const list = document.createElement('ul');
    const generated = [];
    const promoted = [];
    headings.forEach((heading, index) => {
      heading.classList.add('av-reading-jump');
      if (!pointLabels.has(heading) && !/^H[1-6]$/.test(heading.tagName) && !heading.hasAttribute('role') && !heading.hasAttribute('aria-level')) {
        heading.setAttribute('role', 'heading');
        heading.setAttribute('aria-level', '2');
        promoted.push(heading);
      }
      if (!heading.id) {
        let id = 'av-reading-section-' + (index + 1);
        while (document.getElementById(id)) id += '-a';
        heading.id = id;
        generated.push([heading, id]);
      }
      const link = document.createElement('a');
      const target = new URL(location.href);
      target.hash = heading.id;
      link.href = target.href;
      link.textContent = pointLabels.get(heading) || labelOf(heading);
      const item = document.createElement('li');
      item.append(link);
      list.append(item);
    });
    nav.append(list);
    details.append(summary, nav);
    // A contents control must precede its first destination, including a section
    // which starts at the first paragraph of a policy or a table of terms.
    const first = article.firstElementChild;
    if (!bond && first && !headings.some(heading => first.contains(heading)) && labelOf(first).length < 550) {
      first.after(details);
    } else {
      article.prepend(details);
    }
    cleanups.push(() => {
      details.remove();
      headings.forEach(heading => heading.classList.remove('av-reading-jump'));
      promoted.forEach(heading => {
        heading.removeAttribute('role');
        heading.removeAttribute('aria-level');
      });
      generated.forEach(([heading, id]) => { if (heading.id === id) heading.removeAttribute('id'); });
    });
  }

  function prepareClientDirectory(article) {
    if (!location.pathname.endsWith('/home/company/clients/')) return;
    const list = article.querySelector(':scope > ul');
    if (!list || list.children.length < 12 || [...list.children].some(item => item.tagName !== 'LI')) return;
    const remainder = [...list.children].slice(5);
    const details = document.createElement('details');
    details.className = 'route-details av-reading-directory';
    const summary = document.createElement('summary');
    const caption = () => { summary.textContent = details.open ? 'Свернуть список' : 'Ещё клиентов: ' + remainder.length; };
    caption();
    details.addEventListener('toggle', caption);
    const rest = document.createElement('ul');
    rest.append(...remainder);
    details.append(summary, rest);
    list.after(details);
    const target = document.getElementById(location.hash.slice(1));
    if (target && rest.contains(target)) details.open = true;
    cleanups.push(() => {
      list.append(...rest.children);
      details.remove();
    });
  }

  function prepareEditorialParagraphs(article) {
    // Break dense archive prose at whole sentences. Keep quotations, links,
    // definitions, figures in tables and other rich markup in their original nodes.
    if (!globalThis.Intl?.Segmenter || !/\/home\/(?:company\/news|aboutleasing\/important_info)\//.test(location.pathname)) return;
    let segmenter;
    for (const paragraph of article.querySelectorAll('p')) {
      if (paragraph.textContent.length < 720 || paragraph.closest('table, details, li, blockquote') ||
          paragraph.hasAttributes() || paragraph.children.length || paragraph.childNodes.length !== 1) continue;
      segmenter ||= new Intl.Segmenter('ru', { granularity: 'sentence' });
      const chunks = [];
      let chunk = '';
      for (const {segment} of segmenter.segment(paragraph.textContent)) {
        if (chunk.length >= 260 && chunk.length + segment.length > 480) {
          chunks.push(chunk);
          chunk = '';
        }
        chunk += segment;
      }
      if (chunk) chunks.push(chunk);
      if (chunks.length < 2) continue;
      const parts = chunks.map(text => {
        const part = document.createElement('p');
        part.textContent = text;
        return part;
      });
      paragraph.replaceWith(...parts);
      cleanups.push(() => {
        parts[0].replaceWith(paragraph);
        parts.slice(1).forEach(part => part.remove());
      });
    }
  }

  function prepareArchiveContinuation(article) {
    if (!/\/home\/(?:company\/news|aboutleasing\/important_info)\//.test(location.pathname) ||
        article.textContent.trim().length < 4000 || article.querySelector(
          'details, .page-reading-index, table, form, input, button, iframe, video, .route-button'
        ) || /предупреждение о рисках|будьте внимательны|могут привести к полной потере/iu.test(article.textContent)) return;
    // Older CMS entries can wrap the entire story in one or two unstyled divs.
    // Choose the prose container only if it owns the bulk of the article.
    const size = labelOf(article).length;
    const body = [article, ...article.querySelectorAll('div:not([class])')].find(node =>
      node.children.length >= 5 && node.querySelectorAll(':scope > p').length >= 3 && labelOf(node).length >= .65 * size);
    if (!body) return;
    const blocks = [...body.children];
    let length = 0;
    const end = blocks.findIndex(block => {
      length += labelOf(block).length;
      return length >= 380;
    });
    if (end < 0 || end >= blocks.length - 3 || length > 1100) return;
    const details = document.createElement('details');
    details.className = 'route-details av-reading-continuation';
    const summary = document.createElement('summary');
    const caption = () => { summary.textContent = details.open ? 'Свернуть полный текст' : 'Читать статью полностью'; };
    caption();
    details.append(summary);
    while (blocks[end].nextSibling) details.append(blocks[end].nextSibling);
    body.append(details);
    details.addEventListener('toggle', caption);
    const revealFragment = () => {
      let id;
      try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
      const target = id && document.getElementById(id);
      if (target && details.contains(target)) {
        details.open = true;
        target.scrollIntoView();
      }
    };
    revealFragment();
    window.addEventListener('hashchange', revealFragment);
    cleanups.push(() => {
      window.removeEventListener('hashchange', revealFragment);
      summary.remove();
      details.replaceWith(...details.childNodes);
    });
  }

  function refresh() {
    while (cleanups.length) cleanups.pop()();
    if (!mobile.matches) return;
    prepareBondContact();
    hideEmptyTableParagraphs();
    compactOfferDetails();
    preparePosPage();
    for (const article of document.querySelectorAll('article.page-reading, body[data-page="issue"] .route-content > .page-copy')) {
      if (location.pathname.includes('/home/company/news/')) {
        prepareNewsMetadata(article);
        prepareNewsTables(article);
        prepareVideoContents(article);
        prepareInterviewTables(article);
      }
      prepareClientDirectory(article);
      prepareEditorialParagraphs(article);
      prepareArticleContents(article);
      prepareArchiveContinuation(article);
    }
  }

  mobile.addEventListener('change', refresh);
  refresh();
})();
