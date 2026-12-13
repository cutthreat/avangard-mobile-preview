(() => {
  'use strict';

  if (!document.documentElement.classList.contains('av-modx-ready')) return;
  const content = document.getElementById('content-wrap') || document.getElementById('landingContainer');
  if (!content) return;
  const script = document.currentScript;
  const assets = new URL('.',script.src);
  const mobile = matchMedia(script.dataset.avModxMobile || 'screen and (min-width: 320px) and (max-width: 430px)');

  function restoreAttribute(node, name, value) {
    if (value === null) node.removeAttribute(name);
    else node.setAttribute(name, value);
  }

  let activeFields = null;
  let usedCalculation = false;
  async function fillCalculation(form) {
    if (!form || usedCalculation) return;
    const query = new URLSearchParams(location.search);
    const kind = query.get('calculation');
    if (!['mini','general','housing','first'].includes(kind)) return;
    const field = form.querySelector('#fbText');
    const topic = form.querySelector('select[name="val"]');
    if (!field || field.value) return;
    const {parametersFromQuery, calculatorLimits, money} = await import(new URL('lease.js?v=30', assets).href);
    const data = parametersFromQuery(query);
    const {currency, audience, mode, term, price, advance, buyoutPercent} = data;
    if (!mobile.matches || usedCalculation || field.value || !currency || !audience || !mode) return;
    const limits = calculatorLimits(kind, currency, term > 60);
    const fields = {price, term, advance};
    if (buyoutPercent !== undefined || kind === 'mini') fields.buyout = buyoutPercent;
    for (const [name, value] of Object.entries(fields)) {
      const [min, max] = limits[name];
      if (!Number.isInteger(value) || value < min || value > max) return;
    }
    usedCalculation = true;
    if (topic && topic.selectedIndex === 0 &&
        [...topic.options].some(option => option.value === 'Консультация')) {
      topic.value = 'Консультация';
      topic.dispatchEvent(new Event('change', {bubbles:true}));
    }
    const lines = ['Расчёт лизинга ' + (audience === 'legal' ? 'для юрлица или ИП' : 'для физлица'),
      'Стоимость имущества: ' + money(price, currency), 'Аванс: ' + advance + '%', 'Срок: ' + term + ' мес.'];
    if (buyoutPercent !== undefined) lines.push('Выкуп: ' + buyoutPercent + '%');
    lines.push(mode === 'diff' ? 'Убывающие платежи' : 'Равные платежи');
    field.value = lines.join('\n');
    field.classList.add('av-calculation-message');
    field.dispatchEvent(new Event('input', {bubbles:true}));
  }
  function showSelectedAttachments(restore) {
    for (const field of content.querySelectorAll('.lf-file-field > input[type="file"]:not([capture])')) {
      const box = field.parentElement;
      const form = field.closest('form');
      if (!form) continue;
      const status = document.createElement('p');
      status.className = 'av-attachment-selection';
      status.setAttribute('role', 'status');
      box.append(status);
      function update() {
        const attachment = field.files[0] ?? box.querySelector('input[type="file"][capture]')?.files[0];
        status.textContent = attachment ? 'Выбран файл «' + attachment.name + '»' : '';
      }
      const onReset = () => queueMicrotask(update);
      form.addEventListener('change', update);
      form.addEventListener('reset', onReset);
      update();
      restore.push(() => {
        form.removeEventListener('change', update);
        form.removeEventListener('reset', onReset);
        status.remove();
      });
    }
  }
  function prepareFormFields() {
    if (!mobile.matches) {
      activeFields?.forEach(restore => restore());
      activeFields = null;
      return;
    }
    if (activeFields) return;
    const restore = [];
    activeFields = restore;
    fillCalculation(content.querySelector('#FeedBackForm')).catch(() => {});
    showSelectedAttachments(restore);
    for (const paragraph of content.querySelectorAll('.feedback > p')) {
      if (!paragraph.textContent.trim() && !paragraph.querySelector('img, video, iframe')) {
        paragraph.classList.add('av-native-empty-copy');
        restore.push(() => paragraph.classList.remove('av-native-empty-copy'));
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
      calcLeadPhone: ['+375 (29) 123-45-67','tel'],
      calcLeadEmail: ['name@example.by','email'],
      calcLeadComment: ['Например, хочу уточнить условия выкупа'],
    };
    const names = [];
    for (const [id,[placeholder,autocomplete]] of Object.entries(examples)) {
      const field = content.querySelector('#' + id);
      if (!field) continue;
      const original = ['placeholder','autocomplete'].map(name => [name,field.getAttribute(name)]);
      restore.push(() => original.forEach(([name,value]) => restoreAttribute(field,name,value)));
      field.placeholder = placeholder;
      if (autocomplete) field.autocomplete = autocomplete;
      if (autocomplete === 'given-name') names.push(field);
    }
    for (const [id,label] of [['fbResetBtn','Очистить'],['fbSubmit','Отправить']]) {
      const button = content.querySelector('#' + id);
      if (!button) continue;
      const original = button.value;
      button.value = label;
      restore.push(() => { button.value = original; });
    }
    if (!names.length) return;
    import(new URL('name-suggestions.js?v=58',assets).href).then(({bindNameSuggestions}) => {
      if (activeFields !== restore) return;
      for (const field of names) {
        const wrapper = field.parentElement;
        const hadClass = wrapper.classList.contains('page-name-field');
        wrapper.classList.add('page-name-field');
        const removeSuggestions = bindNameSuggestions(field);
        restore.push(() => {
          removeSuggestions();
          if (!hadClass) wrapper.classList.remove('page-name-field');
        });
      }
    }).catch(() => {
      // The original fields remain usable if the suggestion list fails to load.
    });
  }

  function compactCalculator() {
    const section = content.querySelector('#leasing-fl-page #calculator-section:has(#leasing-types), #leasing-fl-page[data-lf-page="zhilaya"] #calculator-section');
    if (!section) return;
    const price = section.querySelector('#priceInput')?.closest('.lf-slider-head');
    const term = section.querySelector('#lfLongTermToggle')?.closest('label');
    const currency = section.querySelector('#lfCurrencyWrap');
    const parameters = section.querySelector('.lf-calc-columns');
    const type = section.querySelector('.lf-lease-type-panel');
    const scenarios = section.querySelector('#lfCalcScenarioWrap');
    const vat = section.querySelector('#lfVatLegalNote');
    if (!price || !currency || !parameters) return;
    const adaptResults = compactCalculatorResults(section);

    const extra = document.createElement('details');
    extra.className = 'av-calc-extra';
    const extraTitle = document.createElement('summary');
    extraTitle.textContent = 'Тип лизинга и другие параметры';
    extra.append(extraTitle);

    const currencies = document.createElement('select');
    currencies.className = 'av-calc-currencies';
    currencies.setAttribute('aria-label','Валюта');
    const radios = [...currency.querySelectorAll('input[type="radio"]')];
    for (const radio of radios) {
      const definition = currencySigns[radio.value];
      const option = new Option(definition?.sign ?? radio.value,radio.value);
      if (definition) option.setAttribute('aria-label',definition.name);
      currencies.add(option);
    }
    function reflectCurrency() {
      radios.forEach((radio, index) => {
        currencies.options[index].hidden = radio.disabled;
        currencies.options[index].disabled = radio.disabled;
        if (radio.checked) currencies.value = radio.value;
      });
    }
    currency.addEventListener('change', reflectCurrency);
    currencies.addEventListener('change', () => radios.find(radio => radio.value === currencies.value)?.click());
    const change = new MutationObserver(reflectCurrency);
    change.observe(currency, {attributes:true, attributeFilter:['class','disabled'], subtree:true});

    const entries = [type,scenarios,term,vat].filter(Boolean).map(node => {
      const marker = document.createComment('Original calculator position');
      node.before(marker);
      return {node, marker};
    });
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
      adaptResults();
    }
    update();
    if (mobile.matches && location.hash === '#calculator-section') {
      requestAnimationFrame(() => requestAnimationFrame(() => section.scrollIntoView({block:'start'})));
    }
    mobile.addEventListener('change', update);
  }

  const currencySigns = {
    BYN: {sign:'Бр', name:'Белорусский рубль'},
    USD: {sign:'$', name:'Доллар США'},
    EUR: {sign:'€', name:'Евро'},
    RUB: {sign:'₽', name:'Российский рубль'},
  };

  function useCalculatorCurrencySigns(calculator) {
    if (!calculator) return;
    const selector = [
      '.lf-calc-result-val', '.lf-result-kv b', '.lf-calc-results-grid b[id]',
      '.lf-calc-totals b[id]', '.lf-calc-totals small[id]', '.lf-schedule-title', '.lf-calc-scenario-meta',
      '.av-schedule-records', '.av-schedule-totals', '.calc-currency-badge',
      '#aps-currency', '#vss-currency',
      '#miniCalcPanel [id*="Result"]', '#miniCalcPanel [id*="Payment"]',
    ].join(',');
    const changedOptions = new Map();
    const codePattern = /\b(?:BYN|USD|EUR|RUB)\b/g;
    function formatAmounts() {
      for (const box of calculator.querySelectorAll(selector)) {
        const walker = document.createTreeWalker(box,NodeFilter.SHOW_TEXT);
        const textNodes = [];
        while (walker.nextNode()) textNodes.push(walker.currentNode);
        for (const node of textNodes) {
          if (node.parentElement.closest('[data-av-currency-sign]')) continue;
          const matches = [...node.data.matchAll(codePattern)];
          if (!matches.length) continue;
          const fragment = document.createDocumentFragment();
          let start = 0;
          for (const {0:code,index} of matches) {
            fragment.append(node.data.slice(start,index));
            const mark = document.createElement('span');
            mark.dataset.avCurrencySign = code;
            mark.setAttribute('role','img');
            mark.setAttribute('aria-label',currencySigns[code].name);
            mark.textContent = currencySigns[code].sign;
            fragment.append(mark);
            start = index + code.length;
          }
          fragment.append(node.data.slice(start));
          node.replaceWith(fragment);
        }
      }
    }
    const observer = new MutationObserver(() => {
      observer.disconnect();
      formatAmounts();
      observer.observe(calculator,{childList:true,characterData:true,subtree:true});
    });
    function update() {
      observer.disconnect();
      if (mobile.matches) {
        for (const option of calculator.querySelectorAll('#miniCalcPanel select#val option')) {
          const code = option.textContent.trim().toUpperCase();
          if (!Object.hasOwn(currencySigns,code)) continue;
          changedOptions.set(option,[option.textContent,option.getAttribute('aria-label')]);
          option.textContent = currencySigns[code].sign;
          option.setAttribute('aria-label',currencySigns[code].name);
        }
        formatAmounts();
        observer.observe(calculator,{childList:true,characterData:true,subtree:true});
      } else {
        for (const mark of calculator.querySelectorAll('[data-av-currency-sign]')) {
          mark.replaceWith(mark.dataset.avCurrencySign);
        }
        for (const [option,[label,ariaLabel]] of changedOptions) {
          option.textContent = label;
          restoreAttribute(option,'aria-label',ariaLabel);
        }
        changedOptions.clear();
      }
    }
    update();
    mobile.addEventListener('change', update);
  }

  function compactCalculatorResults(section) {
    const modes = section.querySelector('.lf-calc-mode-switch');
    const results = section.querySelector('.lf-calc-results-grid');
    const totals = section.querySelector('.lf-calc-totals');
    const form = section.querySelector('#calcLeadForm');
    if (!modes || !results || !totals || !form) return () => {};

    const panel = document.createElement('section');
    panel.className = 'av-ca-results';
    const heading = document.createElement('h3');
    heading.id = 'av-ca-results-title';
    heading.textContent = 'Предварительный расчёт';
    panel.setAttribute('aria-labelledby',heading.id);
    const formHeading = document.createElement('h3');
    formHeading.className = 'av-ca-form-title';
    formHeading.textContent = 'Заявка по расчёту';

    const positions = [modes,results,totals].map(node => {
      const marker = document.createComment('Original calculator results position');
      node.before(marker);
      return {node, marker};
    });
    const modeRole = modes.getAttribute('role');
    const labels = [
      [modes.querySelector('[data-payment-mode="annuity"]'),'Равные платежи'],
      [modes.querySelector('[data-payment-mode="diff"]'),'Убывающие платежи'],
      ...[...results.querySelectorAll('.lf-schedule-btn')].map(button => [button,'График платежей']),
    ].filter(([node]) => node).map(([node,label]) => ({node,label,original:node.textContent}));
    const cards = [...results.querySelectorAll('.lf-calc-result-card')].map(node => ({
      node, attributes: ['role','tabindex','aria-pressed'].map(name => [name,node.getAttribute(name)]),
    }));

    return () => {
      if (mobile.matches && !panel.isConnected) {
        positions[1].marker.after(panel);
        panel.append(heading,modes,results,totals);
        form.prepend(formHeading);
        modes.setAttribute('role','group');
        for (const {node,label} of labels) node.textContent = label;
        for (const {node,attributes} of cards) {
          for (const [name] of attributes) node.removeAttribute(name);
        }
      } else if (!mobile.matches && panel.isConnected) {
        for (const {node,marker} of positions) marker.after(node);
        for (const {node,original} of labels) node.textContent = original;
        for (const {node,attributes} of cards) {
          for (const [name,value] of attributes) restoreAttribute(node,name,value);
        }
        restoreAttribute(modes,'role',modeRole);
        panel.remove();
        formHeading.remove();
      }
    };
  }

  const newsPath = '/home/company/news/';
  const baseElement = document.querySelector('base[href]');
  const baseUrl = baseElement ? new URL(baseElement.getAttribute('href'), location.href) : new URL('/', location.origin);
  const siteBasePath = baseUrl.origin === location.origin && location.pathname.startsWith(baseUrl.pathname)
    ? baseUrl.pathname : '/';
  const sitePath = siteBasePath === '/' ? location.pathname : '/' + location.pathname.slice(siteBasePath.length);
  const inNews = sitePath.startsWith(newsPath);
  const article = inNews && content.matches('.content-news')
    ? content.querySelector(':scope > .center_c') : null;

  function prepareCatalogTypes() {
    const categories = new Set(['industrial_equipment','sklad_equipment','special_vehicle','technique']);
    const prefix = '/home/lessees/leasing_objects/';
    const category = sitePath.startsWith(prefix) ? sitePath.slice(prefix.length).replace(/\/$/, '') : '';
    if (!categories.has(category)) return;
    const section = content.querySelector('#leasing-types');
    const heading = section?.querySelector(':scope > h2');
    const cards = section?.querySelector(':scope > .cards-wrap');
    if (!heading || !cards) return;

    const panel = document.createElement('details');
    panel.className = 'av-catalog-mobile';
    const summary = document.createElement('summary');
    summary.textContent = heading.textContent.trim();
    const list = document.createElement('ul');
    list.className = 'page-directory-links';
    const destinations = new Set();
    for (const card of cards.querySelectorAll('article.lf-card')) {
      const original = card.querySelector('.lf-card-image-wrap a[href]');
      const title = card.querySelector('h3')?.textContent.trim();
      const description = card.querySelector('.lf-card-content p')?.textContent.trim();
      if (!original || !title || original.origin !== location.origin || destinations.has(original.pathname)) continue;
      destinations.add(original.pathname);
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = original.href;
      link.textContent = title;
      item.append(link);
      if (description && description !== title) {
        const note = document.createElement('p');
        note.textContent = description;
        item.append(note);
      }
      list.append(item);
    }
    if (!destinations.size) return;
    panel.append(summary, list);
    const duplicates = [...section.querySelectorAll('.lf-quick-links a[href]')]
      .filter(node => destinations.has(node.pathname));
    function update() {
      section.classList.toggle('av-catalog-ready', mobile.matches);
      for (const link of duplicates) link.classList.toggle('av-duplicate-catalog', mobile.matches);
      if (mobile.matches) heading.before(panel);
      else panel.remove();
    }
    update();
    mobile.addEventListener('change', update);

    const faq = content.querySelector('#faq-section .lf-faq-list');
    const items = [...(faq?.querySelectorAll(':scope > .lf-faq-item:not(.lf-faq-item-ask)') ?? [])];
    if (items.length <= 4) return;
    const rest = items.slice(4);
    const more = document.createElement('details');
    more.className = 'av-catalog-mobile av-catalog-more';
    const label = document.createElement('summary');
    const count = rest.length;
    const noun = count % 100 >= 11 && count % 100 <= 14
      ? 'вопросов' : {1:'вопрос',2:'вопроса',3:'вопроса',4:'вопроса'}[count % 10] || 'вопросов';
    label.textContent = 'Ещё ' + count + ' ' + noun;
    more.append(label);
    const originals = rest.map(node => {
      const placeholder = document.createComment('FAQ position');
      node.before(placeholder);
      return [node,placeholder];
    });
    function updateFaq() {
      if (mobile.matches) {
        originals[0][1].after(more);
        more.append(...rest);
      } else {
        for (const [node,placeholder] of originals) placeholder.after(node);
        more.remove();
      }
    }
    updateFaq();
    mobile.addEventListener('change', updateFaq);
  }

  function prepareProductLanding() {
    const hero = content.querySelector('#hero-landing .lpv3-hero__content');
    const title = hero?.querySelector('h1');
    const lead = hero?.querySelector('.lpv3-hero__subtitle');
    if (!title || !lead) return;
    const actions = document.createElement('nav');
    actions.className = 'av-product-actions';
    actions.setAttribute('aria-label','Оформление лизинга');
    const paths = [
      ['Рассчитать платёж','home/lessees/ca/#calculator-section'],
      ['Документы','home/aboutleasing/important_info/required_documents/'],
      ['Обсудить лизинг','home/company/contacts/#FeedBackForm'],
    ];
    for (const [label,target] of paths) {
      const link = document.createElement('a');
      link.href = siteBasePath + target;
      link.textContent = label;
      actions.append(link);
    }
    function update() {
      content.classList.toggle('av-native-product',mobile.matches);
      if (mobile.matches) lead.after(actions);
      else actions.remove();
    }
    update();
    mobile.addEventListener('change',update);
  }

  function prepareCarLanding() {
    if (sitePath !== '/home/lessees/leasing_objects/car/') return;
    const original = content.querySelector(':scope > .center_c');
    if (!original) return;
    const page = document.createElement('div');
    page.className = 'av-car-page';
    page.innerHTML = [
      '<a class="av-news-back" href="home/lessees/leasing_objects/">Предметы лизинга</a>',
      '<h1>Лизинг легковых автомобилей</h1>',
      '<p>Новые авто и с пробегом для частных лиц, ИП и компаний.</p>',
      '<img class="av-car-photo" width="640" height="420" alt="Красный легковой автомобиль">',
      '<a class="av-product-button av-product-button-primary" href="home/lessees/ca/#calculator-section">Рассчитать платёж</a>',
      '<section><h2>Где выбрать автомобиль</h2><div class="av-product-links">',
      '<a href="home/company/partners_dealers/auto_dealers/">Автодилеры <small>Дилеры и марки автомобилей</small></a>',
      '<a href="home/lizing-dlya-chastnyh-lits-i-biznesa/legkovye-avtomobili-v-lizing/">Программы автолизинга <small>Для личных задач и бизнеса</small></a>',
      '</div></section>',
      '<section><h2>Как оформить лизинг</h2><ol class="av-car-steps">',
      '<li><strong>Выберите машину</strong><p>Определитесь с моделью и продавцом.</p></li>',
      '<li><strong>Рассчитайте платёж</strong><p>Укажите стоимость, аванс и срок. По заявке специалист уточнит параметры сделки.</p></li>',
      '<li><strong>Подпишите договор</strong><p>Внесите аванс, после чего автомобиль передадут вам в пользование.</p></li>',
      '</ol></section>',
      '<section><h2>Условия и документы</h2><div class="av-product-links">',
      '<a href="home/lessees/lease_standards/">Условия сделки</a>',
      '<a href="home/aboutleasing/important_info/required_documents/">Необходимые документы</a>',
      '</div></section>',
      '<details class="av-product-disclosure"><summary>Вопросы об автолизинге</summary>',
      '<h3>Можно ли взять авто с пробегом?</h3><p>Да. Можно оформить и новый автомобиль, и автомобиль с пробегом.</p>',
      '<h3>Когда автомобиль перейдёт в собственность?</h3><p>После выполнения условий договора и выкупа автомобиля.</p></details>',
      '<section class="av-car-consult"><h2>Уже выбрали автомобиль?</h2><p>Укажите модель и стоимость в комментарии. Специалист уточнит условия сделки и список документов.</p>',
      '<a class="av-product-button av-product-button-primary" href="home/company/contacts/#FeedBackForm">Обсудить лизинг</a></section>',
    ].join('');
    page.querySelector('img').src = new URL('images/property-studio/car-small.webp',assets).href;
    for (const link of page.querySelectorAll('a')) link.href = siteBasePath + link.getAttribute('href');
    function update() {
      content.classList.toggle('av-car-mobile', mobile.matches);
      if (mobile.matches) original.before(page);
      else page.remove();
    }
    update();
    mobile.addEventListener('change',update);
  }

  function prepareHousingLanding() {
    const landing = content.querySelector('#leasing-fl-page[data-lf-page="zhilaya"]');
    const hero = landing?.querySelector('.lf-hero-main');
    const title = hero?.querySelector('h2');
    if (!title) return;
    const cover = document.createElement('img');
    cover.className = 'av-housing-cover';
    cover.src = new URL('images/property-studio/home-small.webp',assets).href;
    cover.alt = 'Жилой дом';
    cover.width = 640;
    cover.height = 420;
    const actions = hero.querySelector('.lf-actions');
    if (actions) {
      actions.addEventListener('click',event => {
        if (!mobile.matches) return;
        const link = event.target.closest('a[href*="#"]');
        const hash = link && new URL(link.href).hash;
        const target = hash && document.getElementById(hash.slice(1));
        if (!target) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (location.hash !== hash) history.pushState(null,'',hash);
        target.scrollIntoView({block:'start'});
      },true);
    }
    const expandable = [...landing.querySelectorAll('.lf-intro-section,.lf-detail-section')].map(section => {
      const title = section.querySelector(':scope > h2');
      const disclosure = document.createElement('details');
      disclosure.className = 'av-product-disclosure';
      const summary = document.createElement('summary');
      summary.textContent = title?.textContent.trim();
      disclosure.append(summary);
      return {section,title,disclosure,nodes:[...section.children].filter(node => node !== title)};
    });
    function update() {
      content.classList.toggle('av-housing-mobile', mobile.matches);
      if (mobile.matches) {
        hero.querySelector('.lf-hero-lead')?.after(cover);
        title.setAttribute('role','heading');
        title.setAttribute('aria-level','1');
        for (const {section,disclosure,nodes} of expandable) {
          section.append(disclosure);
          disclosure.append(...nodes);
        }
      } else {
        cover.remove();
        title.removeAttribute('role');
        title.removeAttribute('aria-level');
        for (const {section,disclosure,nodes} of expandable) {
          section.append(...nodes);
          disclosure.remove();
        }
      }
    }
    update();
    mobile.addEventListener('change',update);
  }

  function buildBondRegistration(source) {
    if (!sitePath.endsWith('/issue64_1_registration__news/')) return null;
    const text = source?.querySelector('.bxBlockContentText');
    const lead = text?.querySelector('p');
    const facts = [...text?.querySelectorAll('li') || []].map(node => node.textContent.trim());
    if (!lead || facts.length < 7) return null;
    const rate = facts[4].match(/(\d+(?:,\d+)?%) годовых/u)?.[1];
    const nominal = facts[3].match(/\d[\d\s]* белорусских рублей/u)?.[0];
    const placement = facts[5].match(/\d{2}\.\d{2}\.\d{4}/g);
    const redemption = facts[6].match(/Дата погашения — (\d{2}\.\d{2}\.\d{4})/u)?.[1];
    if (!rate || !nominal || placement?.length !== 2 || !redemption) return null;
    const section = document.createElement('section');
    section.className = 'av-issue-registration';
    const introduction = document.createElement('p');
    introduction.textContent = lead.textContent;
    const heading = document.createElement('h2');
    heading.textContent = 'Ключевые параметры';
    const list = document.createElement('dl');
    const items = [
      ['Ставка', rate + ' годовых'], ['Купон','Ежемесячно'],
      ['Номинал', nominal.replace('белорусских рублей','бел. руб.')],
      ['Погашение', redemption], ['Размещение', placement.join(' — ')],
    ];
    for (const [key,value] of items) {
      const cell = document.createElement('div');
      const term = document.createElement('dt');
      const definition = document.createElement('dd');
      term.textContent = key;
      definition.textContent = value;
      cell.append(term,definition);
      list.append(cell);
    }
    const links = document.createElement('div');
    links.className = 'av-product-links';
    for (const [title,path] of [['Страница выпуска','home/investors/bonds/issue64/'],
      ['Как купить облигации','home/investors/buysellinstructions/']]) {
      const link = document.createElement('a');
      link.href = siteBasePath + path;
      link.textContent = title;
      links.append(link);
    }
    const details = document.createElement('details');
    details.className = 'av-product-disclosure';
    const summary = document.createElement('summary');
    summary.textContent = 'Все параметры и справка';
    details.append(summary);
    section.append(introduction,heading,list,links,details);
    return {section,details};
  }

  function preparePartnerBrands() {
    if (sitePath !== '/home/company/partners_dealers/210/euroagro.by/') return;
    for (const image of content.querySelectorAll('img[src*="/r01/images/partners/"]')) {
      const card = image.closest('.block33');
      if (!card) continue;
      let title = [...card.querySelectorAll(':scope > :is(p,h2,h3)')]
        .find(candidate => candidate.textContent.trim());
      if (!title) {
        title = document.createElement('p');
        title.textContent = 'Амкодор';
        title.className = 'av-partner-brand-mobile-label';
        title.hidden = !mobile.matches;
        image.after(title);
        mobile.addEventListener('change', () => { title.hidden = !mobile.matches; });
      }
      card.classList.add('av-partner-brand');
      title.classList.add('av-partner-brand-title');
    }
  }

  function prepareNews() {
    const archive = sitePath === newsPath && content.querySelector('.mnews');
    const heading = (archive ? content : article)?.querySelector('h1');
    if (!heading) return;
    content.classList.add(archive ? 'av-news-archive' : 'av-news-article');
    if (archive) return;

    const back = document.createElement('a');
    back.href = siteBasePath + newsPath.slice(1);
    back.className = 'av-news-back';
    back.textContent = 'Все новости';

    const firstBlock = [...article.children].find(node =>
      node !== heading && !node.matches('a.iframe, style, script') && node.textContent.trim());
    const datePattern = /^(?:\d{1,2}\s+(?:января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)\s+\d{4}|\d{1,2}[./]\d{1,2}[./]\d{2,4})(?:\s*г\.?)?$/iu;
    const date = firstBlock?.matches('p, h3, time, .news-date, [itemprop="datePublished"]')
      && datePattern.test(firstBlock.textContent.replace(/\s+/g,' ').trim()) ? firstBlock : null;
    const lead = article.querySelector(':scope > .center_c p:not(:empty)');
    const position = document.createComment('News date position');
    date?.before(position);
    const print = article.querySelector(':scope > a.iframe');
    const printPosition = document.createComment('News print position');
    print?.before(printPosition);

    const issueSource = article.querySelector(':scope > .static_text');
    const issue = buildBondRegistration(issueSource);
    const issuePosition = document.createComment('Bond release content position');
    if (issue) issueSource.before(issuePosition);
    const issueLink = issueSource?.querySelector('a[href$="/home/investors/bonds/issue64/"]');
    const issueHref = issueLink?.getAttribute('href');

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
      panel.open = true;
      const summary = document.createElement('summary');
      summary.textContent = 'Данные по выпускам';
      const mobileView = buildCouponMobileView(table) || buildTokenMobileView(table);
      panel.append(summary);
      if (mobileView) panel.append(mobileView.caption, buildNewsViewPicker(mobileView.list));
      return {table, marker, panel, mobileView: Boolean(mobileView),
        hidden: table.getAttribute('hidden'), ariaHidden: table.getAttribute('aria-hidden')};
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
    const stickyArticle = sitePath === newsPath + 'dengi-est-stavki-padayut-kuda-biznesu-vlozhit-svobodnye-sredstva-v-2026-godu/';
    const contents = document.createElement(stickyArticle ? 'div' : 'details');
    contents.className = 'av-news-contents';
    if (stickyArticle) contents.classList.add('av-news-sticky-contents');
    const headingIds = [];
    if (tocEntries.length) {
      const summary = document.createElement('summary');
      summary.textContent = 'Содержание';
      const nav = document.createElement('nav');
      nav.setAttribute('aria-label', 'Содержание статьи');
      const list = document.createElement('ul');
      tocEntries.forEach(([node, title], index) => {
        let id = node.id || `av-news-section-${index + 1}`;
        while (document.getElementById(id) && document.getElementById(id) !== node) id += '-section';
        headingIds.push({node, id, original: node.getAttribute('id')});
        const link = document.createElement('a');
        const destination = new URL(location.href);
        destination.hash = id;
        link.href = destination.href;
        const shorts = stickyArticle ? ['Депозиты','Облигации','Валютный риск','Ликвидность','Стратегии',
          'Доходность','Ошибки','Рекомендации','Заключение'] : [];
        link.textContent = shorts[index] ?? title;
        if (shorts[index]) link.setAttribute('aria-label',title);
        const item = document.createElement('li');
        item.append(link);
        list.append(item);
      });
      nav.append(list);
      contents.append(...(stickyArticle ? [nav] : [summary, nav]));
    }
    if (stickyArticle) {
      let framePending = false;
      function highlightSection() {
        framePending = false;
        if (!mobile.matches) return;
        const top = contents.getBoundingClientRect().bottom + 16;
        let active = -1;
        headingIds.forEach(({node},index) => {
          if (node.getBoundingClientRect().top <= top) active = index;
        });
        contents.querySelectorAll('nav a').forEach((link,index) => {
          if (index === active) link.setAttribute('aria-current','location');
          else link.removeAttribute('aria-current');
        });
      }
      window.addEventListener('scroll', () => {
        if (!framePending && mobile.matches) {
          framePending = true;
          requestAnimationFrame(highlightSection);
        }
      }, {passive:true});
    }

    function update() {
      lead?.classList.toggle('av-news-lead',mobile.matches);
      content.classList.toggle('av-news-sticky',stickyArticle && mobile.matches);
      if (mobile.matches) {
        for (const [original,next] of covers) original.replaceWith(next);
        heading.before(back);
        if (date) {
          date.classList.add('av-news-date');
          heading.before(date);
        }
        if (tocEntries.length) {
          for (const {node, id} of headingIds) node.id = id;
          const target = sourceToc?.container ?? headings[0];
          target.before(contents);
          sourceToc?.container.classList.add('av-news-desktop-contents');
        }
        if (issue) {
          issuePosition.after(issue.section);
          issue.details.append(issueSource);
          if (issueLink) issueLink.href = siteBasePath + 'home/investors/bonds/issue64/';
        }
        if (print) article.append(print);
        for (const {table, marker, panel, mobileView} of tables) {
          marker.after(panel);
          if (mobileView) {
            table.hidden = true;
            table.setAttribute('aria-hidden', 'true');
          } else {
            panel.append(table);
          }
        }
      } else {
        for (const [original,next] of covers) next.replaceWith(original);
        back.remove();
        contents.remove();
        for (const {node, original} of headingIds) restoreAttribute(node,'id',original);
        sourceToc?.container.classList.remove('av-news-desktop-contents');
        if (print) printPosition.after(print);
        if (date) {
          date.classList.remove('av-news-date');
          position.after(date);
        }
        if (issue) {
          issuePosition.after(issueSource);
          issue.section.remove();
          if (issueLink) restoreAttribute(issueLink,'href',issueHref);
        }
        for (const {table, marker, panel, hidden, ariaHidden} of tables) {
          marker.after(table);
          restoreAttribute(table,'hidden',hidden);
          restoreAttribute(table,'aria-hidden',ariaHidden);
          panel.remove();
        }
      }
    }
    update();
    mobile.addEventListener('change', update);
  }

  function buildNewsViewPicker(cards) {
    const wrapper = document.createElement('div');
    wrapper.className = 'av-news-view';
    const picker = document.createElement('div');
    picker.className = 'av-news-view-picker';
    picker.setAttribute('role','group');
    picker.setAttribute('aria-label','Вид данных по выпускам');
    const table = document.createElement('table');
    table.className = 'av-news-compare';
    table.setAttribute('aria-label','Сравнение выпусков');
    const head = table.createTHead().insertRow();
    for (const label of ['Выпуск','Стоимость','Доход']) {
      const heading = document.createElement('th');
      heading.scope = 'col';
      heading.textContent = label;
      head.append(heading);
    }
    const body = table.createTBody();
    for (const card of cards.children) {
      const row = body.insertRow();
      const issue = document.createElement('th');
      issue.scope = 'row';
      row.append(issue);
      const price = row.insertCell();
      const income = row.insertCell();
      issue.append(...[...card.querySelector('.av-news-coupon-heading').children].map(node => node.cloneNode(true)));
      const paper = card.querySelector('.av-news-paper-link');
      if (paper) issue.append(paper.cloneNode(true));
      for (const fact of card.querySelectorAll('.av-news-coupon-fact')) {
        const label = fact.querySelector('dt').textContent;
        const destination = /^стоимость|^валюта платформы/iu.test(label) ? price
          : /^погашение/iu.test(label) ? issue : income;
        const line = document.createElement('div');
        const small = document.createElement('small');
        small.textContent = label;
        line.append(small,...[...fact.querySelector('dd').childNodes].map(node => node.cloneNode(true)));
        destination.append(line);
      }
    }
    const modes = [['Карточки',cards],['Таблица',table]].map(([label,panel]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      picker.append(button);
      return {button,panel};
    });
    function select(selected) {
      for (const mode of modes) {
        mode.button.setAttribute('aria-pressed',String(mode === selected));
        mode.panel.hidden = mode !== selected;
      }
    }
    for (const mode of modes) mode.button.addEventListener('click', () => select(mode));
    wrapper.append(picker,cards,table);
    select(modes[0]);
    return wrapper;
  }

  function newsTableHeader(table) {
    if (!article || !table.matches('table.z-table.table-with-arrows')) return null;
    return Array.from(table.rows).find(row => row.cells.length >= 5
      && row.nextElementSibling?.cells.length === row.cells.length
      && Array.from(row.cells).every(cell => cell.colSpan === 1 && cell.querySelector('strong,b'))) ?? null;
  }

  function buildCouponMobileView(table) {
    const header = newsTableHeader(table);
    if (!header || header.cells.length !== 6) return null;
    const labels = [...header.cells].map(cell => cell.innerText.replace(/\s+/g, ' ').trim());
    if (!/^№$/u.test(labels[0]) || !/номер выпуска облигации/iu.test(labels[1])
      || !/текущая стоимость/iu.test(labels[2]) || !/процентный доход/iu.test(labels[4])) return null;

    const captionRow = [...table.rows].find(row => row !== header && row.cells.length === 1
      && row.cells[0].colSpan >= 5 && row.cells[0].textContent.trim());
    const caption = document.createElement('p');
    caption.className = 'av-news-data-caption';
    caption.textContent = captionRow?.cells[0].innerText.replace(/\s+/g, ' ').trim() || '';

    const list = document.createElement('div');
    list.className = 'av-news-coupon-list';
    const date = labels[2].match(/\b\d{2}\.\d{2}\.\d{4}\b/u)?.[0];
    const period = labels[4].match(/\bза\s+(.+?)\s*$/iu)?.[1];
    const records = [...table.rows].filter(row => row !== header && row.cells.length === 6
      && [...row.cells].every(cell => cell.colSpan === 1)
      && [...row.cells].some(cell => cell.textContent.trim()));

    for (const row of records) {
      const [numberCell, issueCell, priceCell, priceEquivalentCell, couponCell, couponEquivalentCell] = row.cells;
      const number = numberCell.innerText.replace(/\s+/g, ' ').trim();
      const issueName = issueCell.innerText.replace(/\s+/g, ' ').trim();
      if (!number && !issueName) continue;

      const card = document.createElement('article');
      card.className = 'av-news-coupon-card';
      const heading = document.createElement('header');
      heading.className = 'av-news-coupon-heading';
      const numberTag = document.createElement('span');
      numberTag.className = 'av-news-coupon-number';
      numberTag.textContent = number ? `№ ${number}` : 'Выпуск';
      heading.append(numberTag);

      const sourceLink = issueCell.querySelector('a[href]') || numberCell.querySelector('a[href]');
      const issue = document.createElement(sourceLink ? 'a' : 'span');
      issue.className = 'av-news-coupon-issue';
      issue.textContent = issueName || sourceLink?.innerText.trim() || `Выпуск ${number}`;
      if (sourceLink) issue.href = sourceLink.href;
      heading.append(issue);
      card.append(heading);

      const facts = document.createElement('dl');
      facts.className = 'av-news-coupon-facts';
      addCouponFact(facts, 'Стоимость', date ? `на ${date}` : '', priceCell, 'primary');
      addCouponFact(facts, 'Купонный доход', period || '', couponCell, 'primary');
      addCouponFact(facts, 'Стоимость в валюте индексации', '', priceEquivalentCell, 'secondary');
      addCouponFact(facts, 'Доход в валюте индексации', '', couponEquivalentCell, 'secondary');
      if (facts.childElementCount) card.append(facts);
      list.append(card);
    }
    return {caption, list};
  }

  function buildTokenMobileView(table) {
    const header = newsTableHeader(table);
    if (!header || header.cells.length !== 7) return null;
    const labels = [...header.cells].map(cell => cell.innerText.replace(/\s+/g, ' ').trim());
    if (!/номер выпуска токенов/iu.test(labels[0]) || !/текущая стоимость/iu.test(labels[1])
      || !/валюте платформы/iu.test(labels[2]) || !/доходность токенов/iu.test(labels[5])
      || !/дата начала погашения/iu.test(labels[6])) return null;

    const captionRow = [...table.rows].find(row => row !== header && row.cells.length === 1
      && row.cells[0].colSpan >= 5 && row.cells[0].textContent.trim());
    const caption = document.createElement('p');
    caption.className = 'av-news-data-caption';
    caption.textContent = captionRow?.cells[0].innerText.replace(/\s+/g, ' ').trim() || '';

    const list = document.createElement('div');
    list.className = 'av-news-coupon-list';
    const records = [...table.rows].filter(row => row !== header && row.cells.length === 7
      && [...row.cells].every(cell => cell.colSpan === 1)
      && [...row.cells].some(cell => cell.textContent.trim()));

    for (const row of records) {
      const [issueCell, priceCell, platformCell, tokenIncomeCell, investmentIncomeCell, yieldCell, repaymentCell] = row.cells;
      const issueLink = issueCell.querySelector('a[href*="/tokens/ico"]') || issueCell.querySelector('a[href]');
      const paperLink = [...issueCell.querySelectorAll('a[href]')].find(link => /\.pdf(?:$|[?#])/iu.test(link.href));
      const issueName = issueLink?.innerText.replace(/\s+/g, ' ').trim()
        || issueCell.innerText.replace(/\s+/g, ' ').trim().split(' White Paper')[0];
      if (!issueName) continue;

      const card = document.createElement('article');
      card.className = 'av-news-coupon-card av-news-token-card';
      const heading = document.createElement('header');
      heading.className = 'av-news-coupon-heading';
      const number = document.createElement('span');
      number.className = 'av-news-coupon-number';
      number.textContent = /^ICO\s+/iu.test(issueName) ? issueName : `Выпуск ${issueName}`;
      heading.append(number);
      if (issueLink) {
        const issue = document.createElement('a');
        issue.className = 'av-news-coupon-issue';
        issue.href = issueLink.href;
        issue.textContent = 'Условия выпуска';
        heading.append(issue);
      }
      card.append(heading);

      const facts = document.createElement('dl');
      facts.className = 'av-news-coupon-facts';
      addTokenFact(facts, `Стоимость · ${labels[1].match(/\b\d{2}\.\d{2}\.\d{4}\b/u)?.[0] || 'на дату публикации'}`, priceCell, 'primary');
      addTokenFact(facts, 'Валюта платформы', platformCell, 'primary');
      addTokenFact(facts, `Доход на 1 токен · ${labels[3].match(/за\s+.+$/iu)?.[0] || 'за период'}`, tokenIncomeCell, 'primary');
      addTokenFact(facts, 'Доход с инвестиций на 1 000 USD', investmentIncomeCell, 'secondary');
      addTokenFact(facts, 'Доходность в год', yieldCell, 'primary');
      addTokenFact(facts, 'Погашение с', repaymentCell, 'secondary');
      if (facts.childElementCount) card.append(facts);
      if (paperLink) {
        const paper = document.createElement('a');
        paper.className = 'av-news-paper-link';
        paper.href = paperLink.href;
        paper.textContent = 'Белая книга';
        card.append(paper);
      }
      list.append(card);
    }
    return {caption, list};
  }

  function addTokenFact(list, label, sourceCell, variant) {
    const value = sourceCell?.innerText.replace(/\s+/g, ' ').trim();
    if (!value || /^[-–—]+$/u.test(value)) return;
    const row = document.createElement('div');
    row.className = `av-news-coupon-fact av-news-coupon-fact-${variant}`;
    const term = document.createElement('dt');
    term.textContent = label.replace(/\s*\*+\s*$/u, '');
    const amount = document.createElement('dd');
    const equivalent = value.match(/^(.+?)\s*\((?:эквивалент\s+)?(.+?)\)$/iu);
    if (equivalent) {
      const principal = document.createElement('strong');
      principal.textContent = equivalent[1].trim();
      const extra = document.createElement('span');
      extra.textContent = equivalent[2].trim().replace(/\)$/u, '');
      amount.append(principal, extra);
    } else {
      amount.textContent = value;
    }
    row.append(term, amount);
    list.append(row);
  }

  function addCouponFact(list, label, context, sourceCell, variant) {
    const value = sourceCell?.innerText.replace(/\s+/g, ' ').trim();
    if (!value || /^[-–—]+$/u.test(value)) return;
    const row = document.createElement('div');
    row.className = `av-news-coupon-fact av-news-coupon-fact-${variant}`;
    const term = document.createElement('dt');
    term.textContent = context ? `${label} · ${context}` : label;
    const amount = document.createElement('dd');
    const coupon = label === 'Купонный доход' && value.match(/^(.+?)\s+(\([^()]+\))$/u);
    if (coupon) {
      const principal = document.createElement('strong');
      principal.textContent = coupon[1];
      const equivalent = document.createElement('span');
      equivalent.textContent = coupon[2];
      amount.append(principal, equivalent);
    } else {
      amount.textContent = value;
    }
    row.append(term, amount);
    list.append(row);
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

  const tableAttributes = new Map();
  function setTableAttribute(node, name, value) {
    if (!tableAttributes.has(node)) tableAttributes.set(node,new Map());
    const attributes = tableAttributes.get(node);
    if (!attributes.has(name)) attributes.set(name,node.getAttribute(name));
    node.setAttribute(name,value);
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
    setTableAttribute(table,'data-av-native-records','');
    if (legacyHeading) setTableAttribute(legacyHeading,'data-av-record-header','');
    if (!table.hasAttribute('role')) setTableAttribute(table,'role','table');
    for (const group of [table.tHead, ...table.tBodies, table.tFoot].filter(Boolean)) {
      if (!group.hasAttribute('role')) setTableAttribute(group,'role','rowgroup');
      for (const row of group.rows) {
        if (!row.hasAttribute('role')) setTableAttribute(row,'role','row');
        for (const cell of row.cells) {
          if (!cell.hasAttribute('role')) {
            const role = headRows.includes(row) ? 'columnheader'
              : cell.tagName === 'TH' ? 'rowheader' : 'cell';
            setTableAttribute(cell,'role',role);
          }
        }
      }
    }
    for (const body of [...table.tBodies, table.tFoot].filter(Boolean)) {
      mapColumns([...body.rows], (cell, start, end) => {
        if (cell.colSpan > 1 || headRows.includes(cell.parentElement)) return;
        const parts = headings.filter(item => item.start < end && item.end > start);
        setTableAttribute(cell,'data-av-column',[...new Set(parts.map(item => item.label))].join(' / '));
      });
    }
  }

  function presentSchedule(table) {
    const head = table.tHead;
    if (!head || head.rows.length !== 2 || head.rows[0].cells.length !== 5
      || head.rows[1].cells.length !== 6) return;
    const rows = [...table.tBodies, table.tFoot].filter(Boolean).flatMap(group => [...group.rows]);
    const prior = table.nextElementSibling;
    const validPayment = cells => cells.length === 8 && cells.every(cell => cell.colSpan === 1);
    const validTotal = cells => cells.length === 7 && cells[0].colSpan === 2
      && cells.slice(1).every(cell => cell.colSpan === 1);
    const values = rows.map(row => {
      const cells = [...row.cells];
      const columns = cells.map(cell => cell.textContent.trim());
      if (validPayment(cells)) return columns;
      if (validTotal(cells)) {
        columns.splice(1, 0, '');
        return columns;
      }
      return null;
    });
    if (!values.length || values.includes(null)) {
      if (prior?.classList.contains('av-schedule-records')) prior.remove();
      table.classList.remove('av-schedule-table-source');
      return;
    }
    const key = JSON.stringify(values);
    if (prior?.classList.contains('av-schedule-records') && prior.dataset.values === key) return;
    if (prior?.classList.contains('av-schedule-records')) prior.remove();
    const list = document.createElement('div');
    list.className = 'av-schedule-records';
    list.dataset.values = key;
    const labels = ['В том числе НДС', 'Стоимость имущества без НДС', 'НДС на стоимость имущества',
      'Вознаграждение без НДС', 'НДС на вознаграждение'];
    for (const [name, date, total, ...extra] of values) {
      const item = document.createElement('details');
      const summary = document.createElement('summary');
      const payment = document.createElement('span');
      payment.append(name);
      if (date) {
        const due = document.createElement('small');
        due.textContent = date;
        payment.append(due);
      }
      const amount = document.createElement('strong');
      amount.textContent = total;
      summary.append(payment, amount);
      const breakdown = document.createElement('dl');
      extra.forEach((value, index) => {
        const term = document.createElement('dt');
        const amount = document.createElement('dd');
        term.textContent = labels[index];
        amount.textContent = value;
        breakdown.append(term, amount);
      });
      item.append(summary, breakdown);
      list.append(item);
    }
    table.classList.add('av-schedule-table-source');
    table.after(list);
  }

  function presentScheduleTotals(body) {
    const source = body.querySelector('.lf-schedule-summary');
    const payments = body.querySelector('.lf-schedule-scroll');
    if (!source || !payments || body.querySelector('.av-schedule-totals')) return;
    const fields = source.textContent.trim().split(/\s*[•·]\s*/u)
      .map(part => /^([^:]+):\s*(.+)$/u.exec(part));
    if (fields.length < 2 || fields.some(field => !field)) return;

    const totals = document.createElement('details');
    totals.className = 'av-schedule-totals';
    const summary = document.createElement('summary');
    summary.textContent = 'Итоги расчёта';
    const list = document.createElement('dl');
    for (const [, label, value] of fields) {
      const term = document.createElement('dt');
      const amount = document.createElement('dd');
      term.textContent = label;
      amount.textContent = value;
      list.append(term, amount);
    }
    totals.append(summary, list);
    payments.before(totals);
    source.classList.add('av-schedule-summary-source');
  }

  function updateTables() {
    if (!mobile.matches) {
      for (const [node, attributes] of tableAttributes) {
        for (const [name, value] of attributes) restoreAttribute(node,name,value);
      }
      tableAttributes.clear();
      for (const records of document.querySelectorAll('.av-schedule-records')) {
        records.previousElementSibling?.classList.remove('av-schedule-table-source');
        records.remove();
      }
      for (const totals of document.querySelectorAll('.av-schedule-totals')) totals.remove();
      for (const source of document.querySelectorAll('.av-schedule-summary-source')) source.classList.remove('av-schedule-summary-source');
      return;
    }
    for (const node of tableAttributes.keys()) if (!node.isConnected) tableAttributes.delete(node);
    for (const table of content.querySelectorAll('table')) addLabels(table);
    for (const table of document.querySelectorAll('.lf-schedule-modal table')) {
      if (!content.contains(table)) addLabels(table);
      if (table.matches('.lf-schedule-table-xl')) presentSchedule(table);
    }
    const body = document.querySelector('#lfScheduleModalBody');
    if (body) presentScheduleTotals(body);
  }

  function prepareCallbackFallback() {
    function attach() {
      const dialog = document.getElementById('avCallback72Modal');
      const status = dialog?.querySelector('#avCallback72Status');
      if (!status || dialog.dataset.avCallbackFallbackBound) return;
      dialog.dataset.avCallbackFallbackBound = 'true';
      const link = document.createElement('a');
      link.className = 'av-callback-fallback';
      link.href = siteBasePath + 'home/company/contacts/#FeedBackForm';
      link.textContent = 'Написать нам';
      function update() {
        if (mobile.matches && !status.hidden && /не удалось загрузить форму/iu.test(status.textContent)) {
          if (!link.isConnected) status.after(link);
        } else {
          link.remove();
        }
      }
      const statusObserver = new MutationObserver(update);
      statusObserver.observe(status, {childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:['hidden']});
      mobile.addEventListener('change', update);
      update();
    }
    const dialogObserver = new MutationObserver(attach);
    dialogObserver.observe(document.body, {childList:true});
    attach();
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
  useCalculatorCurrencySigns(content.querySelector('#leasing-fl-page'));
  useCalculatorCurrencySigns(document.getElementById('miniCalcPanel'));
  prepareFormFields();
  prepareCallbackFallback();
  updateTables();
  prepareCatalogTypes();
  prepareProductLanding();
  prepareCarLanding();
  prepareHousingLanding();
  preparePartnerBrands();
  prepareNews();
  mobile.addEventListener('change', () => {
    prepareFormFields();
    updateTables();
  });
  observer.observe(content, {childList:true, subtree:true, characterData:true});
  for (const modal of document.querySelectorAll('.lf-schedule-modal')) {
    if (!content.contains(modal)) observer.observe(modal, {childList:true, subtree:true, characterData:true});
    modal.addEventListener('keydown', event => {
      if (!mobile.matches || event.key !== 'Tab' || !modal.classList.contains('open')) return;
      const controls = [...modal.querySelectorAll('button, summary, select, input, textarea, a[href], [tabindex]')]
        .filter(node => !node.matches(':disabled,[tabindex="-1"]') && node.getClientRects().length);
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (!first) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }
})();
