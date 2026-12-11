(() => {
  'use strict';

  const script = document.currentScript;
  const assetBase = new URL('.', script.src);
  const previewRoot = new URL(document.baseURI).pathname;
  const appPath = path => path?.startsWith(previewRoot) ? '/' + path.slice(previewRoot.length) : path;
  const native = script.hasAttribute('data-av-modx-mobile');
  const mobile = matchMedia(script.dataset.avModxMobile || (native
    ? 'screen and (min-width: 320px) and (max-width: 430px)'
    : '(max-width: 767px)'));
  const source = document.querySelector('header.al-header');
  const originalMenu = source?.querySelector('#navbar-main');
  const tree = originalMenu?.querySelector('nav');
  const footer = document.querySelector('footer.al-footer-ref');
  if (!tree || !footer) return;
  const sourceLinks = [...source.querySelectorAll('a[href]')];
  function nativeLink(path) {
    return sourceLinks.find(link => link.origin === location.origin && appPath(link.pathname) === path);
  }
  const shortcuts = native ? [
    nativeLink('/home/lessees/first_deal/'),
    nativeLink('/home/lessees/leasing_objects/'),
    nativeLink('/home/fizlitsa/zhilaya-nedvizhimost/'),
    nativeLink('/home/investors/'),
    nativeLink('/home/aboutleasing/important_info/required_documents/'),
    sourceLinks.find(link => link.hostname === 'msi.avangardleasing.by'),
  ] : [...source.querySelectorAll('.add-btn-mobile a')];
  const calculatorPath = '/home/lessees/ca/';
  const calculatorLink = native
    ? nativeLink(calculatorPath) || [...document.querySelectorAll('.warning2 a')].find(link => appPath(link.pathname) === calculatorPath)
    : document.querySelector('.warning2:not(.only-mobile) a, [data-mobile-calculator]');
  const catalog = document.getElementById('mycarousel');
  const menuList = tree.querySelector('.mob-menu-custom');
  const slogan = source.querySelector('.slogan p');
  const brandSource = source.querySelector('.al-header-logo-wrap a');
  const brandImage = brandSource?.querySelector('img');
  const phones = [...source.querySelectorAll('.phone-mobile a')];
  const footerFeedback = footer.querySelector('.al-footer-callback-btn');
  const footerContact = footer.querySelector('.alfr-contacts');
  const footerEnd = footer.querySelector('.alfr-bottom');
  const footerHeading = footerContact?.querySelector('h3');
  const socialLinks = footerContact?.querySelector('.alfr-social');
  const footerCallback = footerFeedback?.closest('.alfr-callback');
  if (!menuList || !slogan || !brandImage || phones.length < 4 || !calculatorLink
      || ![shortcuts[1], shortcuts[3], shortcuts[4]].every(Boolean)
      || !footerHeading || !socialLinks || !footerCallback || !footerEnd) return;
  const iconPaths = {
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    phone: '<path d="m7 3 3 5-2.7 2.1a14 14 0 0 0 6.6 6.6L16 14l5 3-1.2 3.2c-.3.8-1.2 1.2-2.1 1C10.2 19.8 4.2 13.8 2.8 6.3c-.2-.9.2-1.8 1-2.1L7 3Z"/>',
    landline: '<path d="M3 9V7.5C3 5.6 6.3 4 12 4s9 1.6 9 3.5V9h-4l-1.3-2H8.3L7 9H3Z"/><path d="M7.6 11h8.8l2.4 4.2V20H5.2v-4.8l2.4-4.2Z"/><circle cx="12" cy="15.5" r="1.7"/>',
    catalog: '<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
    calculator: '<rect x="5" y="2.5" width="14" height="19" rx="2.3"/><path d="M8.5 7.5h7M8.5 12h1M14.5 12h1M8.5 16.5h1M14.5 16.5h1"/>',
    investor: '<path d="M3 20h18M5 16v-4M11 16V9M17 16v-5M4 9l6-5 4 2 6-4"/>',
    document: '<path d="M6 2.5h8l4.5 4.7V21H6zM14 2.5v5h4.5M9 12h6M9 16h6"/>',
    report: '<path d="M5 3h14v18H5zM8.5 16v-2M12 16v-5M15.5 16V8"/>',
    next: '<path d="m9 5 7 7-7 7"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    mail: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
    map: '<path d="M19 10c0 5-7 10-7 10s-7-5-7-10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  };
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('focusable','false');
    svg.classList.add('av-icon');
    svg.innerHTML = iconPaths[name];
    return svg;
  }
  function el(tag, className, label) {
    const node = document.createElement(tag);
    node.className = className;
    if (label) node.textContent = label;
    return node;
  }
  function button(label, glyph, className, showText = true) {
    const node = el('button',className);
    node.type = 'button';
    node.setAttribute('aria-label',label);
    node.append(icon(glyph));
    if (showText) node.append(el('span','av-btn-text',label));
    return node;
  }
  function linkFrom(original, className) {
    const link = el('a',className);
    link.href = original.href;
    return link;
  }
  function serviceLink(original,label,glyph,caption) {
    const link = linkFrom(original,'av-service-link');
    const copy = el('span','av-service-copy');
    copy.append(el('strong','',label));
    if (caption) copy.append(el('small','',caption));
    link.append(icon(glyph),copy,icon('next'));
    return link;
  }
  function homeNews(news) {
    const section = el('section','av-home-section av-home-news');
    const heading = el('div','av-section-heading');
    heading.append(el('h2','','Новости'));
    const archive = news.querySelector('.allnews');
    if (archive) {
      const allNews = linkFrom(archive,'av-section-link');
      allNews.textContent = 'Все новости';
      heading.append(allNews);
    }
    const list = el('ul','av-news-list');
    const dateFormat = new Intl.DateTimeFormat('ru',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
    for (const original of news.querySelectorAll(':scope > a:not(.allnews)')) {
      const sourceDate = original.previousElementSibling?.textContent.trim();
      const parts = sourceDate?.match(/^(\d{2})\/(\d{2})\/(\d{2}|\d{4})$/);
      const link = linkFrom(original,'av-news-link');
      if (parts) {
        const [,day,month,year] = parts;
        const isoYear = year.length === 2 ? '20' + year : year;
        const isoDate = [isoYear,month,day].join('-');
        const calendarDate = new Date(isoDate);
        if (!Number.isNaN(calendarDate.getTime())) {
          const date = el('time','',dateFormat.format(calendarDate).replace(/\s*г\.$/,''));
          date.dateTime = isoDate;
          link.append(date);
        }
      }
      link.append(el('span','',original.textContent.trim().replace(/"([^"]+)"/g,'«$1»')));
      const item = el('li','');
      item.append(link);
      list.append(item);
    }
    section.append(heading,list);
    return section;
  }
  function offerTerms(text) {
    const terms = el('span','av-offer-terms');
    const amount = text.match(/^(.*?)(\d[\d.,\u00a0 ]*?)\s+BYN(?=\s|$)(.*)$/u);
    if (!amount) {
      terms.textContent = text;
      return terms;
    }
    const rate = el('span','',amount[2] + '\u00a0');
    const currency = el('img','av-offer-currency');
    currency.src = new URL('theme/belarusian-ruble.svg', assetBase).href;
    currency.alt = 'белорусского рубля';
    rate.append(currency,amount[3]);
    terms.append(amount[1],rate);
    return terms;
  }
  function disclosure(className, label) {
    const details = el('details',className+' av-disclosure');
    const summary = el('summary','');
    summary.append(el('span','',label),icon('next'));
    details.append(summary);
    return details;
  }

  // The shortcuts point to the same destinations as the original navigation.
  const top = el('div','av-phone-top');
  const brand = linkFrom(brandSource,'av-wordmark');
  if (native) brand.href = document.baseURI;
  else brand.href = location.pathname.startsWith('/mobile/') ? new URL('mobile/home/',assetBase).href : assetBase.href;
  brand.setAttribute('aria-label',brandImage.alt || 'Авангард Лизинг');
  const logo = brandImage.cloneNode(false);
  logo.removeAttribute('style');
  if (native) {
    logo.src = new URL('theme/logo-header.webp', assetBase).href;
    logo.removeAttribute('srcset');
    logo.removeAttribute('sizes');
  }
  logo.alt = '';
  const brandText = el('span','av-brand-text');
  brandText.append(el('strong','','АВАНГАРД ЛИЗИНГ'),el('small','',slogan.lastChild.textContent.trim().replace(/^[-–—]\s*/,'')));
  brand.append(logo,brandText);
  const contactsButton = button('Телефоны и почта','phone','av-open-contacts',false);
  const menuButton = button('Меню','menu','av-open-menu',false);
  [contactsButton,menuButton].forEach(control => {
    control.setAttribute('aria-haspopup','dialog');
    control.setAttribute('aria-controls','av-mobile-sheet');
    control.setAttribute('aria-expanded','false');
  });
  top.append(brand,contactsButton,menuButton);
  source.before(top);

  const bottom = el('nav','av-phone-bottom');
  bottom.setAttribute('aria-label','Быстрый переход');
  const destinations = [
    ['Каталог','catalog',shortcuts[1],'Каталог предметов лизинга'],
    ['Расчёт','calculator',calculatorLink,'Расчёт лизинговых платежей'],
    ['Инвесторам','investor',shortcuts[3],'Инвесторам'],
    ['Документы','document',shortcuts[4],'Документы для лизинга'],
  ];
  for (const [label,glyph,original,name] of destinations) {
    const link = linkFrom(original,'av-destination');
    if (glyph === 'calculator' && appPath(link.pathname).replace(/^\/mobile(?=\/)/,'') === calculatorPath && !link.hash) {
      link.hash = 'calculator-section';
    }
    link.setAttribute('aria-label',name);
    link.append(icon(glyph),el('span','',label));
    bottom.append(link);
  }
  document.body.append(bottom);

  // Use the original menu tree so any parent links and their children stay together.
  const originalMenuId = menuList.getAttribute('id');
  if (!native) menuList.id ||= 'av-menu-items';
  const menuItems = [...menuList.querySelectorAll(':scope > .top-mob')].map(row => {
    const link = row.querySelector(':scope > .top-mob-head > a');
    const group = appPath(link?.pathname)?.match(/^(?:\/mobile)?\/home\/([^/]+)(?:\/|$)/)?.[1];
    return {row,group};
  });
  const audiences = [
    ['Все',null],
    ['Юр лицам',['lessees','aboutleasing','company']],
    ['Физ лицам',['fizlitsa','aboutleasing','company']],
    ['Инвесторам',['investors','company']],
  ];
  const menuFilters = el('div','av-menu-filters');
  menuFilters.setAttribute('role','group');
  menuFilters.setAttribute('aria-label','Фильтр меню по аудитории');
  const filterButtons = audiences.map(([label],index) => {
    const filter = el('button','av-menu-filter',label);
    filter.type = 'button';
    filter.setAttribute('aria-controls',originalMenuId || 'av-menu-items');
    filter.addEventListener('click',() => setMenuFilter(index));
    menuFilters.append(filter);
    return filter;
  });
  const sheet = el('dialog','av-sheet');
  sheet.id = 'av-mobile-sheet';
  sheet.setAttribute('aria-labelledby','av-sheet-title');
  const sheetHeader = el('div','av-sheet-head');
  const sheetTitle = el('h2','');
  sheetTitle.id = 'av-sheet-title';
  const close = button('Закрыть','close','av-sheet-close',false);
  const searchButton = button('Поиск по сайту','search','av-sheet-search',false);
  searchButton.setAttribute('aria-controls','av-sheet-site-search');
  searchButton.hidden = true;
  const searchBack = button('Назад в меню','arrow','av-sheet-back',false);
  searchBack.hidden = true;
  sheetHeader.append(searchBack,sheetTitle,searchButton,close);
  const sheetContent = el('div','av-sheet-content');
  const menuContent = el('div','av-sheet-menu');
  const menuSlogan = el('p','av-menu-slogan',slogan.textContent.replace(/\s*-\s*/, ' — '));
  const siteSearch = el('section','av-site-search-pane');
  siteSearch.id = 'av-sheet-site-search';
  siteSearch.setAttribute('aria-label','Поиск по сайту');
  siteSearch.hidden = true;
  const searchForm = el('form','av-site-search-field');
  searchForm.setAttribute('role','search');
  const nativeSearch = native ? document.getElementById('ajaxSearch_form') : null;
  const nativeSearchPanel = nativeSearch?.closest('#topbar-search-panel');
  const nativeSearchInput = nativeSearch?.querySelector('input[name="search"]');
  const nativeSearchRow = nativeSearchInput?.closest('fieldset');
  const nativeSearchEntry = nativeSearchInput?.closest('label');
  const nativeSearchSubmit = nativeSearch?.querySelector('input[type="submit"]');
  const nativeSearchAction = nativeSearchSubmit?.closest('label');
  const nativeSearchIcon = icon('search');
  const searchRemote = Boolean(nativeSearchPanel && nativeSearchInput);
  const nativeSearchAttributes = searchRemote ? [
    [nativeSearchInput,'placeholder'],
    [nativeSearchInput,'enterkeyhint'],
    [nativeSearchSubmit,'aria-label'],
    [nativeSearch,'role'],
  ].filter(([node]) => node).map(([node,name]) => [node,name,node.getAttribute(name)]) : [];
  const searchMarker = document.createComment('Original site search placement');
  if (searchRemote) nativeSearchPanel.before(searchMarker);
  if (native && !searchRemote) searchButton.remove();
  searchForm.addEventListener('submit',event => event.preventDefault());
  const searchField = el('input','');
  searchField.type = 'search';
  searchField.placeholder = 'Например, лизинг жилья';
  searchField.autocomplete = 'off';
  searchField.enterKeyHint = 'search';
  searchField.setAttribute('aria-label','Запрос по сайту');
  searchField.setAttribute('aria-controls','av-site-search-results');
  searchField.dataset.siteSearch = '';
  const searchRun = button('Найти','search','av-site-search-run',false);
  searchRun.type = 'submit';
  searchForm.append(searchField,searchRun);
  const searchStatus = el('p','av-site-search-status');
  searchStatus.dataset.siteStatus = '';
  searchStatus.setAttribute('aria-live','polite');
  const searchResults = el('ul','av-site-search-results');
  searchResults.id = 'av-site-search-results';
  searchResults.dataset.siteResults = '';
  const searchMore = el('button','av-site-search-more','Показать ещё');
  searchMore.type = 'button';
  searchMore.dataset.siteMore = '';
  searchMore.hidden = true;
  siteSearch.append(searchForm,searchStatus,searchResults,searchMore);
  sheet.append(sheetHeader,sheetContent);
  document.body.append(sheet);

  function setMenuFilter(index) {
    const groups = audiences[index][1];
    filterButtons.forEach((filter,i) => filter.setAttribute('aria-pressed',String(i === index)));
    for (const {row,group} of menuItems) {
      row.toggleAttribute('data-av-menu-filtered',groups !== null && !groups.includes(group));
    }
    sheetContent.scrollTop = 0;
  }

  let searchInitialization;
  let menuScroll = 0;
  function setSearchMode(active) {
    menuContent.hidden = active;
    siteSearch.hidden = !active;
    searchButton.hidden = active;
    searchBack.hidden = !active;
    sheetTitle.textContent = active ? 'Поиск по сайту' : 'Меню';
  }

  function openSearch() {
    menuScroll = sheetContent.scrollTop;
    setSearchMode(true);
    sheetContent.scrollTop = 0;
    if (searchRemote) {
      siteSearch.replaceChildren(nativeSearchPanel);
      if (nativeSearchRow && nativeSearchAction) {
        nativeSearchRow.classList.add('av-site-search-field');
        nativeSearchEntry?.classList.add('av-native-search-entry');
        nativeSearchAction.classList.add('av-site-search-run','av-native-search-action');
        nativeSearch.setAttribute('role','search');
        nativeSearchAction.append(nativeSearchIcon);
        nativeSearchSubmit.setAttribute('aria-label','Найти');
      }
      nativeSearchInput.placeholder = searchField.placeholder;
      nativeSearchInput.enterKeyHint = 'search';
      nativeSearchInput.focus({preventScroll:true});
      return;
    }
    searchField.focus({preventScroll:true});
    if (!searchInitialization) searchStatus.textContent = 'Загружаем поиск…';
    searchInitialization ??= import(new URL('mobile-app/assets/site-search.js?v=2',assetBase).href)
      .then(({bindSiteSearch}) => bindSiteSearch(siteSearch,{showPaths:false}))
      .catch(() => {
        searchInitialization = undefined;
        searchStatus.textContent = 'Поиск не загрузился. Попробуйте открыть его ещё раз.';
      });
  }

  function restoreNativeSearch() {
    if (!searchRemote || !siteSearch.contains(nativeSearchPanel)) return;
    nativeSearchIcon.remove();
    nativeSearchRow?.classList.remove('av-site-search-field');
    nativeSearchEntry?.classList.remove('av-native-search-entry');
    nativeSearchAction?.classList.remove('av-site-search-run','av-native-search-action');
    for (const [node,name,value] of nativeSearchAttributes) {
      if (value === null) node.removeAttribute(name);
      else node.setAttribute(name,value);
    }
    searchMarker.after(nativeSearchPanel);
  }

  function backToMenu() {
    restoreNativeSearch();
    setSearchMode(false);
    sheetContent.scrollTop = menuScroll;
    searchButton.focus({preventScroll:true});
  }

  const contacts = el('div','av-contact-list');
  const [a1Phone, mtsPhone, email, landlinePhone] = phones;
  const contactMethods = [
    {original:a1Phone,label:'A1',asset:'theme/operator-a1.svg'},
    {original:mtsPhone,label:'МТС',asset:'theme/operator-mts.png'},
    {original:landlinePhone,label:'Городской телефон',glyph:'landline'},
    {original:email,label:'Электронная почта',glyph:'mail'},
  ];
  function contactRow({original,label,asset,glyph}, className) {
    const link = linkFrom(original,className);
    const value = original.textContent.trim().replace(/\s+/g,' ').replace('+ 375','+375');
    link.setAttribute('aria-label',label+', '+value);
    const mark = el('span','av-contact-mark');
    mark.setAttribute('aria-hidden','true');
    if (asset) {
      const image = el('img','');
      image.src = new URL(asset, assetBase);
      image.alt = '';
      image.width = image.height = 24;
      image.loading = 'lazy';
      mark.append(image);
    } else {
      mark.append(icon(glyph));
    }
    link.append(mark,el('span','av-contact-value',value));
    return link;
  }
  contacts.append(...contactMethods.map(method => contactRow(method,'av-contact-row')));
  const contactSource = tree.querySelector('.top_link[href*="/company/contacts/"]');
  const contactPage = contactSource ? linkFrom(contactSource,'av-all-contacts') : null;
  contactPage?.append('Все контакты',icon('arrow'));
  if (footerFeedback instanceof HTMLButtonElement) {
    const feedback = button(footerFeedback.textContent.trim(),'document','av-service-link av-contact-feedback');
    feedback.addEventListener('click', () => { closeSheet(); footerFeedback.click(); });
    contacts.append(feedback);
  } else {
    const feedback = serviceLink(footerFeedback,footerFeedback.textContent,'document');
    feedback.classList.add('av-contact-feedback');
    contacts.append(feedback);
  }
  if (contactPage) contacts.append(contactPage);
  let lastControl;
  function resetTree() {
    const expanded = tree.querySelector('.mob-submenu-toggle[aria-expanded="true"]');
    if (expanded) expanded.click();
  }

  const footerGroups = [...footer.querySelectorAll('nav.alfr-col')].map(nav => {
    const heading = nav.querySelector('h3');
    const links = [...nav.querySelectorAll(':scope > a')];
    const details = disclosure('av-footer-details',nav.getAttribute('aria-label'));
    return {heading,links,details};
  });
  const backToTop = document.getElementById('gotop');
  const backToTopMarker = document.createComment('Original back-to-top placement');
  backToTop?.before(backToTopMarker);
  const footerLabels = [
    [socialLinks.querySelector('span'),'В соцсетях'],
    [footer.querySelector('.alfr-address h2'),'Адрес'],
    [footer.querySelector('.alfr-route h2'),'Построить маршрут'],
  ].filter(([node]) => node).map(([node,label]) => ({node,label,original:node.textContent}));
  const contactMarker = document.createComment('Original footer contact placement');
  footerContact.before(contactMarker);
  const callbackMarker = document.createComment('Original footer callback placement');
  footerCallback.before(callbackMarker);
  const footerContactList = el('div','av-footer-contacts');
  footerContactList.append(...contactMethods.map(method => contactRow(method,'av-footer-contact')));
  const originalContactRows = footerContact.querySelectorAll(':scope > p');
  const originalFooterHeading = footerHeading.textContent;
  footerHeading.after(footerContactList);
  function adaptFooter() {
    const callback = footerCallback;
    originalContactRows.forEach(row => row.classList.toggle('av-original-contact',mobile.matches));
    if (mobile.matches) {
      footerContact.parentElement.prepend(footerContact);
      socialLinks.before(callback);
      if (backToTop) footerEnd.append(backToTop);
      footerHeading.textContent = footerContact.getAttribute('aria-label');
    } else {
      contactMarker.after(footerContact);
      callbackMarker.after(callback);
      if (backToTop) backToTopMarker.after(backToTop);
      footerHeading.textContent = originalFooterHeading;
    }
    for (const {node,label,original} of footerLabels) node.textContent = mobile.matches ? label : original;
    for (const {heading,links,details} of footerGroups) {
      if (mobile.matches && !details.isConnected) {
        heading.after(details);
        details.append(...links);
        details.open = false;
      } else if (!mobile.matches && details.isConnected) {
        details.replaceWith(...links);
      }
    }
  }
  function closeSheet() {
    if (!sheet.open) return;
    sheet.close();
    restoreNativeSearch();
    if (sheet.contains(tree)) {
      resetTree();
      setMenuFilter(0);
      searchField.value = '';
      searchField.dispatchEvent(new Event('input'));
      originalMenu.append(tree);
      if (native && !originalMenuId) menuList.removeAttribute('id');
      if (native) for (const {row} of menuItems) row.removeAttribute('data-av-menu-filtered');
    }
    document.documentElement.classList.remove('av-sheet-open');
    sheetContent.replaceChildren();
    lastControl.setAttribute('aria-expanded','false');
    if (lastControl.getClientRects().length) lastControl.focus({preventScroll:true});
  }
  function openSheet(kind) {
    if (!mobile.matches) return;
    closeSheet();
    const isMenu = kind === 'menu';
    sheet.dataset.view = kind;
    sheetTitle.textContent = isMenu ? 'Меню' : 'Связаться с нами';
    lastControl = isMenu ? menuButton : contactsButton;
    lastControl.setAttribute('aria-expanded','true');
    if (isMenu) {
      menuList.id ||= 'av-menu-items';
      setMenuFilter(0);
      setSearchMode(false);
      menuContent.append(menuFilters,tree,menuSlogan);
      sheetContent.append(menuContent,siteSearch);
    } else {
      searchButton.hidden = true;
      searchBack.hidden = true;
      sheetContent.append(contacts);
    }
    sheetContent.scrollTop = 0;
    document.documentElement.classList.add('av-sheet-open');
    sheet.showModal();
    close.focus({preventScroll:true});
  }
  contactsButton.onclick = () => openSheet('contacts');
  menuButton.onclick = () => openSheet('menu');
  close.onclick = closeSheet;
  searchButton.onclick = openSearch;
  searchBack.onclick = backToMenu;
  sheet.addEventListener('cancel',event => {
    event.preventDefault();
    if (sheet.dataset.view === 'menu' && !siteSearch.hidden) backToMenu();
    else closeSheet();
  });
  sheet.addEventListener('click',event => {
    if (event.target !== sheet) return;
    const box = sheet.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX >= box.right || event.clientY < box.top || event.clientY >= box.bottom) closeSheet();
  });

  function startLayout(adaptPage = () => {}) {
    const root = document.documentElement;
    if (window.parent !== window) root.classList.add('av-framed-preview');
    const textMeasure = el('span','av-text-measure');
    textMeasure.setAttribute('aria-hidden','true');
    document.body.append(textMeasure);
    root.classList.add('av-mobile-ready');
    if (native) root.classList.add('av-modx-ready');
    function measureBars() {
      if (mobile.matches) {
        root.classList.toggle('av-large-type',root.clientWidth / textMeasure.getBoundingClientRect().width < 15);
        root.style.setProperty('--av-top-height',top.offsetHeight+'px');
        root.style.setProperty('--av-bottom-height',bottom.offsetHeight+'px');
      }
    }
    function adjustLayout() {
      if (native) {
        for (const element of [top,bottom,footerContactList,textMeasure]) {
          element.style.display = mobile.matches ? '' : 'none';
        }
        root.classList.toggle('av-mobile-ready', mobile.matches);
        if (!mobile.matches) {
          root.classList.remove('av-large-type');
          root.style.removeProperty('--av-top-height');
          root.style.removeProperty('--av-bottom-height');
        }
      }
      adaptPage();
      adaptFooter();
      measureBars();
    }
    const sizing = new ResizeObserver(measureBars);
    for (const element of [top,bottom,textMeasure]) sizing.observe(element);
    adjustLayout();
    mobile.addEventListener('change',() => {
      closeSheet();
      adjustLayout();
    });
    window.addEventListener('pagehide',closeSheet);
  }

  if (native) {
    // The live homepage enhancement leaves the original content available for editors and visitors.
    startLayout(nativeHomepage() || nativeContacts());
    return;
  }
  function nativeContacts() {
    const section = document.querySelector('#content-wrap .center_c');
    const title = section?.querySelector(':scope > h1');
    const offices = section?.querySelector(':scope > .contact');
    const form = section?.querySelector('#FeedBackForm');
    if (!title || !offices || !form) return;

    const originalLinks = [...offices.querySelectorAll('a[href^="tel:"],a[href^="mailto:"]')];
    const pageMethods = contactMethods.map(method => ({
      ...method,
      original: originalLinks.find(link => link.href === method.original.href),
    }));
    if (pageMethods.some(method => !method.original)) return;
    const rows = new Set(pageMethods.map(method => method.original.closest('tr')));
    if (rows.has(null)) return;

    const tableRows = [...offices.querySelectorAll('table tr')];
    const cellFor = label => tableRows.find(row => label.test(row.cells[0]?.textContent.trim() ?? ''))?.cells[1];
    const address = cellFor(/адрес/i)?.textContent.trim();
    const hours = cellFor(/время работы/i)?.innerText.trim().split(/\s*\n\s*/).filter(Boolean);
    const fax = cellFor(/факс/i)?.textContent.trim();
    const coordinates = tableRows.map(row => row.textContent.match(/широта\s*([\d.]+)\s*долгота\s*([\d.]+)/i)).find(Boolean);
    const office = el('section','av-office-card');
    if (address && hours?.length) {
      const officeTitle = el('h2','','Офис в Минске');
      const addressRow = el('div','av-office-line');
      addressRow.append(icon('map'), el('p','av-office-address',address));
      const hoursRow = el('div','av-office-line');
      const schedule = el('div','av-office-hours');
      schedule.append(...hours.map(line => el('span','',line)));
      hoursRow.append(icon('clock'), schedule);
      const directions = el('a','av-contact-page-write','Построить маршрут');
      const map = new URL('https://yandex.by/maps/');
      if (coordinates) map.searchParams.set('rtext', '~' + coordinates[1] + ',' + coordinates[2]);
      else map.searchParams.set('text',address);
      directions.href = map.href;
      directions.target = '_blank';
      directions.rel = 'noopener';
      office.append(officeTitle, addressRow, hoursRow, directions);
      if (fax || coordinates) {
        const extra = el('details','av-office-extra');
        extra.append(el('summary','','Дополнительные сведения'));
        if (fax) extra.append(el('p','','Факс: ' + fax));
        if (coordinates) extra.append(el('p','','Координаты: ' + coordinates[1] + ', ' + coordinates[2]));
        office.append(extra);
      }
    }

    const list = el('div','av-contact-page-quick');
    list.append(...pageMethods.map(method => contactRow(method,'av-contact-row')));
    const write = el('a','av-contact-page-write','Написать нам');
    const formUrl = new URL(location.href);
    formUrl.hash = form.id;
    write.href = formUrl.href;
    list.append(write);
    return () => {
      section.closest('#mainContainer').classList.toggle('av-native-contacts',mobile.matches);
      for (const row of rows) row.classList.toggle('av-contact-page-duplicate',mobile.matches);
      offices.classList.toggle('av-contact-page-duplicate', mobile.matches && office.hasChildNodes());
      if (mobile.matches) {
        title.after(list);
        if (office.hasChildNodes()) offices.before(office);
      } else {
        list.remove();
        office.remove();
      }
    };
  }
  function studioPhoto(image, key) {
    const base = new URL('images/property-studio/' + key, assetBase).href;
    image.src = base + '-small.webp';
    image.srcset = base + '-small.webp 560w, ' + base + '.webp 1000w';
    image.sizes = '(max-width: 767px) 48vw, 280px';
  }
  function nativeHomepage() {
    const config = document.getElementById('av-mobile-home-config');
    const main = document.getElementById('mainContainer');
    const originalLayout = main?.querySelector(':scope > .row');
    const originalOffer = main?.querySelector('.spec-first-deal');
    const heading = config?.dataset.heading;
    if (!catalog || !heading || !originalLayout || !originalOffer || !shortcuts[0]) return;
    const studioCategories = {
      car:'car', truck:'truck', commercial_car:'van', special_vehicle:'special', technique:'construction',
      real_estate:'buildings', real_commercial_estate:'commercial-estate', industrial_equipment:'factory',
      office_equipment:'office', sklad_equipment:'racks', energy_equipment:'energy', 'zhilaya-nedvizhimost':'home',
      leasing_for_bussines:'housing-business', 'lizing-dlya-businesa':'business', '290':'hvac',
    };
    const studioOffers = {
      '/home/lessees/first_deal/':'first-deal-page-screen',
      '/home/lessees/deals/':'all-inclusive',
      '/home/lessees/pos/':'terminal',
    };
    const home = el('main','av-mobile-home');
    home.id = 'av-mobile-content';
    home.tabIndex = -1;
    function updateSkipLink() {
      const skipLink = document.getElementById('avgl-content-skip');
      if (!skipLink) return;
      const url = new URL(location.href);
      url.hash = mobile.matches ? home.id : 'content-wrap';
      skipLink.href = url.href;
    }
    // The existing shortcut may be created at DOM ready and updates its own href on focus.
    document.addEventListener('DOMContentLoaded',updateSkipLink,{once:true});
    document.addEventListener('focusin',event => {
      if (event.target.id === 'avgl-content-skip') updateSkipLink();
    });
    const intro = el('section','av-home-intro');
    home.append(intro);
    const originalTitle = main.querySelector('#content-wrap h1');
    const mobileTitle = el('h1','',heading);
    intro.append(mobileTitle);
    const subtitle = config.dataset.subtitle;
    if (subtitle) intro.append(el('p','',subtitle));
    const image = originalOffer.querySelector('img');
    if (image) {
      const promo = linkFrom(shortcuts[0],'av-home-offer');
      const media = el('span','av-offer-media');
      const photo = image.cloneNode(false);
      for (const attr of ['id','style','width','height']) photo.removeAttribute(attr);
      if (config.dataset.offerImage) {
        photo.src = config.dataset.offerImage;
        photo.removeAttribute('srcset');
        photo.removeAttribute('data-src');
      }
      photo.sizes = '(max-width: 767px) 94vw, 0px';
      media.append(photo);
      const copy = el('span','av-offer-copy');
      copy.append(el('strong','',originalOffer.getAttribute('title') || image.alt || shortcuts[0].textContent.trim()));
      const terms = config.dataset.offerTerms;
      if (terms) copy.append(offerTerms(terms));
      const audience = config.dataset.offerAudience;
      if (audience) copy.append(el('span','av-offer-audience',audience));
      promo.append(media,copy);
      intro.append(promo);
    }
    function imageLink(original, image, title, studio, featured = false) {
      const link = linkFrom(original, featured ? 'av-featured-product' : 'av-offer-link');
      const photo = image.cloneNode(false);
      for (const attr of ['id','style','width','height']) photo.removeAttribute(attr);
      photo.alt = '';
      photo.loading = 'lazy';
      if (studio) studioPhoto(photo, studio);
      photo.sizes = featured ? '(max-width: 767px) 46vw, 0px' : '(max-width: 767px) 104px, 0px';
      const label = el('span','',title);
      const next = icon('next');
      if (featured) {
        const caption = el('span','av-featured-caption');
        caption.append(label,next);
        link.append(photo,caption);
      } else {
        link.append(photo,label,next);
      }
      return link;
    }

    const products = el('section','av-home-section av-home-products');
    const featured = el('div','av-featured-products');
    const categories = disclosure('av-catalog-more','Все категории лизинга');
    const categoryList = el('ul','av-offers-list');
    for (const link of catalog.querySelectorAll('a[href]')) {
      const photo = link.querySelector('img');
      const label = link.textContent.trim() || photo?.alt;
      if (!photo || !label) continue;
      const category = appPath(link.pathname).split('/').filter(Boolean).at(-1);
      const studio = Object.hasOwn(studioCategories,category) ? studioCategories[category] : undefined;
      const item = el('li','');
      item.append(imageLink(link,photo,label,studio));
      categoryList.append(item);
      if (category === 'car') {
        featured.append(imageLink(link,photo,'Легковые автомобили',studio,true));
      } else if (category === 'zhilaya-nedvizhimost' && shortcuts[2]) {
        featured.prepend(imageLink(shortcuts[2],photo,'Квартира или дом',studio,true));
      }
    }
    categories.append(categoryList,serviceLink(shortcuts[1],'Открыть каталог','catalog'));
    products.append(el('h2','','Предметы лизинга'),featured,categories);
    home.append(products);

    const services = el('section','av-home-section av-home-services');
    const serviceLinks = el('div','av-service-links');
    const calculate = serviceLink(calculatorLink,'Рассчитать платёж','calculator','Мультивалютный калькулятор');
    calculate.hash = 'calculator-section';
    serviceLinks.append(
      calculate,
      serviceLink(shortcuts[4],'Документы для лизинга','document'),
    );
    if (shortcuts[5]) serviceLinks.append(serviceLink(shortcuts[5],'Кредитный отчёт онлайн','report'));
    const important = disclosure('av-warnings-more','Условия и справка');
    for (const link of main.querySelectorAll('.warning > div:not(.warning2) a[href]')) {
      if (shortcuts.some(shortcut => shortcut?.href === link.href) || link.href === calculatorLink.href) continue;
      important.append(serviceLink(link,link.textContent.trim(),'document'));
    }
    services.append(el('h2','','Расчёт и документы'),serviceLinks);
    if (important.childElementCount > 1) services.append(important);
    home.append(services);

    const investorLinks = [
      [nativeLink('/home/investors/bonds/'),'Облигации','investor'],
      [nativeLink('/home/investors/avangard_financials/'),'Финансовая информация','report'],
    ];
    const investors = el('section','av-home-section av-home-investors');
    const investorHeader = el('div','av-section-heading');
    const allInvestments = linkFrom(shortcuts[3],'av-section-link');
    allInvestments.textContent = 'Весь раздел';
    investorHeader.append(el('h2','','Инвесторам'),allInvestments);
    const investorList = el('div','av-service-links');
    for (const [link,label,glyph] of investorLinks) {
      if (link) investorList.append(serviceLink(link,label,glyph));
    }
    investors.append(investorHeader,investorList);
    home.append(investors);

    const offers = el('section','av-home-section av-home-offers');
    const offerList = el('ul','av-offers-list');
    const offerLabels = {
      '/home/lessees/deals/':'Лизинг «Всё включено»',
      '/home/lessees/pos/':'POS-терминалы в лизинг',
    };
    for (const link of main.querySelectorAll('.spec > a[href]')) {
      const photo = link.querySelector('img');
      const label = offerLabels[appPath(link.pathname)] || link.textContent.trim() || link.title || photo?.alt;
      if (link === originalOffer || !photo || !label) continue;
      const item = el('li','');
      item.append(imageLink(link,photo,label,studioOffers[appPath(link.pathname)]));
      offerList.append(item);
    }
    if (offerList.childElementCount) {
      offers.append(el('h2','','Спецпредложения'),offerList);
      home.append(offers);
    }
    const guide = disclosure('av-native-home-guide','О компании и лизинге');
    const titleMarker = document.createComment('Original homepage heading');
    const article = main.querySelector('#content-wrap .center_c');
    const articleMarker = document.createComment('Original homepage article');
    const news = main.querySelector('.news');
    if (news) home.append(homeNews(news));
    const faq = nativeLink('/home/aboutleasing/faq/') || main.querySelector('.question a[href]');
    article?.before(articleMarker);
    if (faq) guide.append(serviceLink(faq,'Вопросы и ответы о лизинге','document'));
    if (article || faq) home.append(guide);
    originalTitle?.before(titleMarker);
    return () => {
      if (mobile.matches && !home.isConnected) {
        main.prepend(home);
        originalLayout.classList.add('av-native-home-source');
        updateSkipLink();
        if (article) guide.append(article);
        // Keep the editorial title as a heading within the retained article.
        if (originalTitle) {
          const articleTitle = el('h2','av-native-home-article-title');
          articleTitle.append(...originalTitle.childNodes);
          originalTitle.replaceWith(articleTitle);
        }
      } else if (!mobile.matches && home.isConnected) {
        originalLayout.classList.remove('av-native-home-source');
        updateSkipLink();
        if (article) articleMarker.after(article);
        const articleTitle = article?.querySelector('.av-native-home-article-title');
        if (articleTitle && originalTitle) {
          originalTitle.append(...articleTitle.childNodes);
          articleTitle.remove();
          titleMarker.after(originalTitle);
        }
        home.remove();
      }
    };
  }

  if (!catalog) {
    startLayout();
    return;
  }

  const main = document.getElementById('mainContainer');
  const news = main.querySelector('.news');
  const offers = main.querySelector('.spec');
  const home = el('main','av-mobile-home');
  home.setAttribute('aria-labelledby','av-home-title');
  const intro = el('section','av-home-intro');
  const title = el('h1','','Лизинг для бизнеса и частных лиц');
  title.id = 'av-home-title';
  const promo = linkFrom(shortcuts[0],'av-home-offer');
  const promoText = el('span','av-offer-copy');
  const offerAudience = el('span','av-offer-audience','Для юрлиц и ИП');
  const offerName = el('strong','','Давайте познакомимся!');
  promoText.append(offerName,offerTerms('Лизинг за 1,20 BYN в месяц'),offerAudience);
  const promoImage = offers.querySelector('.spec-first-deal img').cloneNode();
  const promoAsset = 'images/property-studio/first-deal-page-screen';
  promoImage.src = new URL(promoAsset + '.webp',assetBase).href;
  promoImage.srcset = new URL(promoAsset + '-small.webp',assetBase).href + ' 560w, ' + promoImage.src + ' 1000w';
  promoImage.loading = 'eager';
  promoImage.sizes = '(max-width: 767px) 94vw, 0px';
  const promoMedia = el('span','av-offer-media');
  promoMedia.append(promoImage);
  promo.append(promoMedia,promoText);
  intro.append(title,el('p','','Транспорт, недвижимость и оборудование'),promo);

  function product(original, image, name) {
    const link = linkFrom(original,'av-featured-product');
    const photo = image.cloneNode();
    photo.alt = '';
    photo.sizes = '(max-width: 767px) 46vw, 0px';
    const caption = el('span','av-featured-caption');
    caption.append(el('span','',name),icon('next'));
    link.append(photo,caption);
    return link;
  }
  const housingImage = catalog.querySelector('img[src$="/home.webp"]');
  const carLink = catalog.querySelector('a[href$="/leasing_objects/car/"]');
  const products = el('section','av-home-section av-home-products');
  const featured = el('div','av-featured-products');
  featured.append(
    product(shortcuts[2],housingImage,'Квартира или дом'),
    product(carLink,carLink.querySelector('img'),'Легковые автомобили'),
  );
  const allProducts = disclosure('av-catalog-more','Все категории лизинга');
  const categoryList = el('div','av-category-list');
  const catalogIndex = linkFrom(shortcuts[1],'av-catalog-index');
  catalogIndex.append(el('span','','Открыть каталог'),icon('next'));
  allProducts.append(categoryList,catalogIndex);
  products.append(el('h2','','Предметы лизинга'),featured,allProducts);

  const services = el('section','av-home-section av-home-services');
  const clientLinks = el('div','av-service-links');
  clientLinks.append(
    serviceLink(calculatorLink,'Рассчитать платёж','calculator','Мультивалютный калькулятор'),
    serviceLink(shortcuts[4],'Документы для лизинга','document','Перечень для обращения за лизингом'),
    serviceLink(shortcuts[5],'Кредитный отчёт онлайн','report'),
  );
  const important = disclosure('av-warnings-more','Условия и справка');
  services.append(el('h2','','Расчёт и документы'),clientLinks,important);

  const investors = el('section','av-home-section av-home-investors');
  const investorTitle = el('div','av-section-heading');
  const investorHome = linkFrom(shortcuts[3],'av-section-link');
  investorHome.textContent = 'Весь раздел';
  investorTitle.append(el('h2','','Инвесторам'),investorHome);
  const investorLinks = el('div','av-service-links');
  investorLinks.append(
    serviceLink(tree.querySelector('a[href$="/investors/bonds/"]'),'Облигации','investor'),
    serviceLink(tree.querySelector('a[href$="/investors/avangard_financials/"]'),'Финансовая информация','report'),
  );
  investors.append(investorTitle,investorLinks);

  const newsSection = homeNews(news);

  const offersSection = el('section','av-home-section av-home-offers');
  const offersList = el('ul','av-offers-list');
  const offerTitles = [offerName.textContent,'Лизинг «Всё включено» в Минске','POS-терминалы в лизинг'];
  [...offers.querySelectorAll(':scope > a')].forEach((original,index) => {
    const link = linkFrom(original,'av-offer-link');
    const image = original.querySelector('img').cloneNode(false);
    image.sizes = '(max-width: 767px) 104px, 0px';
    link.append(image,el('span','',offerTitles[index]),icon('next'));
    const item = el('li','');
    item.append(link);
    offersList.append(item);
  });
  offersSection.append(el('h2','','Спецпредложения'),offersList);
  const guide = el('section','av-home-section av-home-guide');
  const guideTitle = el('h2','','О компании и лизинге');
  guideTitle.id = 'av-guide-title';
  guide.setAttribute('aria-labelledby',guideTitle.id);
  guide.append(guideTitle);

  const guideTopics = [];
  function addGuideTopic(label) {
    const topic = disclosure('av-guide-topic',label);
    const content = el('div','av-guide-copy');
    topic.append(content);
    guideTopics.push(topic);
    guide.append(topic);
    return content;
  }

  const labels = ['Что можно взять в лизинг','Лизинг автомобилей','Инвестиции и облигации'];
  const guideSource = main.querySelector('#content-wrap .center_c');
  const guideMoves = [];
  let guideContent = addGuideTopic('О компании');
  for (const node of guideSource.children) {
    if (node.matches('h1,h2,h3,h4,h5,h6')) {
      guideContent = addGuideTopic(labels[guideTopics.length-1] ?? node.textContent.trim());
      const headingLinks = [...node.querySelectorAll('a')];
      if (headingLinks.length) {
        const reference = el('p','av-guide-reference');
        guideContent.append(reference);
        for (const link of headingLinks) guideMoves.push([link,reference]);
      }
    } else {
      guideMoves.push([node,guideContent]);
    }
  }
  home.append(intro,products,services,investors,newsSection,offersSection,guide);

  // Keep the original nodes and their links when switching between device widths.
  const mountedBlocks = [
    [catalog,categoryList],[main.querySelector('.warning'),important],...guideMoves,
  ].map(([node,wrapper]) => {
    const marker = document.createComment('Mobile homepage placement');
    node.before(marker);
    return {node,wrapper,marker};
  });
  const track = catalog.querySelector(':scope > ul');
  track.id = 'av-catalog-track';
  function adaptHome() {
    if (mobile.matches && !home.isConnected) {
      for (const {node,wrapper} of mountedBlocks) wrapper.append(node);
      catalog.classList.add('av-list-view');
      main.prepend(home);
      document.documentElement.classList.add('av-home-ready');
    } else if (!mobile.matches && home.isConnected) {
      for (const {node,marker} of mountedBlocks) marker.after(node);
      catalog.classList.remove('av-list-view');
      home.remove();
      document.documentElement.classList.remove('av-home-ready');
    }
  }
  startLayout(adaptHome);
  const sections = {
    catalog:products,'catalog-list':allProducts,important:services,investors,
    news:newsSection,offers:offersSection,material:guide,'material-open':guide,footer,
    'footer-contacts':footerContact,social:socialLinks,
  };
  window.avangardMobilePresentation = {
    prepare(name) {
      if (!mobile.matches) return false;
      closeSheet();
      for (const topic of guideTopics) topic.open = false;
      if (name === 'material-open') guideTopics[0].open = true;
      allProducts.open = name === 'catalog-list';
      if (name === 'menu' || name === 'contacts') {
        openSheet(name);
        return true;
      }
      const section = sections[name];
      if (!section) return false;
      section.scrollIntoView({block:'start'});
      return true;
    },
  };
})();
