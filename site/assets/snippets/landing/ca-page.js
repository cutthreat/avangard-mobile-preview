(function () {
  if (window.__LF_CA_PAGE_INIT__) return;
  window.__LF_CA_PAGE_INIT__ = true;

  var ASSET_TYPE_MAP = {
    physical: [
      { key: 'home-flat', icon: 'fa-building', title: 'Квартиры и апартаменты', note: 'Жилая недвижимость для личного проживания или инвестиций.' },
      { key: 'home-house', icon: 'fa-house', title: 'Дома и коттеджи', note: 'Частные дома, коттеджи, таунхаусы и загородная недвижимость.' },
      { key: 'car', icon: 'fa-car-side', title: 'Легковые автомобили', note: 'Новые и подержанные автомобили для личного пользования.' },
      { key: 'commercial', icon: 'fa-van-shuttle', title: 'Коммерческий транспорт', note: 'Микроавтобусы, фургоны и техника для частной практики или ИП.' },
      { key: 'equipment', icon: 'fa-screwdriver-wrench', title: 'Техника и оборудование', note: 'Строительное, бытовое, офисное и профессиональное оборудование.' },
      { key: 'other', icon: 'fa-layer-group', title: 'Иное имущество', note: 'Если нужного объекта нет в списке, менеджер подберет решение.' }
    ],
    legal: [
      { key: 'corp-housing', icon: 'fa-building-user', title: 'Жилье для сотрудников', note: 'Квартиры, дома и апартаменты для размещения сотрудников и руководителей.' },
      { key: 'estate', icon: 'fa-city', title: 'Недвижимость для бизнеса', note: 'Здания, сооружения, коммерческие помещения и другая недвижимость.' },
      { key: 'cars', icon: 'fa-car-side', title: 'Легковые автомобили', note: 'Легковые автомобили для бизнеса, руководителей и корпоративного парка.' },
      { key: 'cargo', icon: 'fa-truck-fast', title: 'Грузовые авто', note: 'Грузовые автомобили, тягачи, прицепы и полуприцепы.' },
      { key: 'commercial', icon: 'fa-van-shuttle', title: 'Коммерческий транспорт', note: 'Фургоны, микроавтобусы и другой коммерческий транспорт.' },
      { key: 'special', icon: 'fa-tractor', title: 'Спецтехника', note: 'Спецмашины, строительная техника и оборудование для площадок.' },
      { key: 'production', icon: 'fa-industry', title: 'Производство и склад', note: 'Производственные линии, складская техника, офисное оборудование.' },
      { key: 'climate', icon: 'fa-fan', title: 'Энергетика и климат', note: 'Энергетическое оборудование, кондиционеры и системы вентиляции.' },
      { key: 'horeca', icon: 'fa-mug-hot', title: 'Кафе Varka и HoReCa', note: 'Финансирование кафе Varka, кофеен, ресторанов и точек общественного питания.' },
      { key: 'other-legal', icon: 'fa-layer-group', title: 'Иное имущество', note: 'Нестандартные объекты и индивидуальные бизнес-кейсы под задачу клиента.' }
    ]
  };

  var SCENARIO_MAP = {
    physical: {
      'home-flat': [
        { key: 'flat-city', label: 'Квартира в городе', meta: '180 000 BYN · 20% · 60 мес.', price: 180000, advance: 20, term: 60, currency: 'BYN', paymentMode: 'annuity' },
        { key: 'flat-family', label: 'Квартира для семьи', meta: '240 000 BYN · 25% · 72 мес.', price: 240000, advance: 25, term: 72, currency: 'BYN', paymentMode: 'diff' },
        { key: 'apartments', label: 'Апартаменты', meta: '210 000 BYN · 25% · 60 мес.', price: 210000, advance: 25, term: 60, currency: 'BYN', paymentMode: 'annuity' }
      ],
      'home-house': [
        { key: 'house', label: 'Частный дом', meta: '320 000 BYN · 30% · 84 мес.', price: 320000, advance: 30, term: 84, currency: 'BYN', paymentMode: 'diff' },
        { key: 'townhouse', label: 'Таунхаус', meta: '280 000 BYN · 25% · 72 мес.', price: 280000, advance: 25, term: 72, currency: 'BYN', paymentMode: 'annuity' }
      ],
      'car': [
        { key: 'new-car', label: 'Новый автомобиль', meta: '95 000 BYN · 20% · 48 мес.', price: 95000, advance: 20, term: 48, currency: 'BYN', paymentMode: 'annuity' },
        { key: 'used-car', label: 'Автомобиль с пробегом', meta: '58 000 BYN · 25% · 36 мес.', price: 58000, advance: 25, term: 36, currency: 'BYN', paymentMode: 'diff' }
      ],
      'commercial': [
        { key: 'van', label: 'Фургон', meta: '120 000 BYN · 25% · 48 мес.', price: 120000, advance: 25, term: 48, currency: 'BYN', paymentMode: 'diff' },
        { key: 'minibus', label: 'Микроавтобус', meta: '155 000 BYN · 25% · 60 мес.', price: 155000, advance: 25, term: 60, currency: 'BYN', paymentMode: 'annuity' }
      ],
      'equipment': [
        { key: 'repair-tools', label: 'Оборудование для ремонта', meta: '48 000 BYN · 20% · 36 мес.', price: 48000, advance: 20, term: 36, currency: 'BYN', paymentMode: 'annuity' },
        { key: 'office-tech', label: 'Офисная техника', meta: '36 000 BYN · 20% · 24 мес.', price: 36000, advance: 20, term: 24, currency: 'BYN', paymentMode: 'annuity' }
      ],
      'other': [
        { key: 'custom', label: 'Индивидуальный расчет', meta: '100 000 BYN · 20% · 60 мес.', price: 100000, advance: 20, term: 60, currency: 'BYN', paymentMode: 'diff' }
      ]
    },
    legal: {
      'corp-housing': [
        { key: 'employee-flat', label: 'Квартира для сотрудника', meta: '260 000 BYN · 25% · 72 мес.', price: 260000, advance: 25, term: 72, currency: 'BYN', paymentMode: 'annuity' },
        { key: 'corp-house', label: 'Дом для проживания', meta: '390 000 BYN · 30% · 84 мес.', price: 390000, advance: 30, term: 84, currency: 'BYN', paymentMode: 'diff' },
        { key: 'employee-flat-usd', label: 'Квартира для релокации', meta: '98 000 USD · 25% · 72 мес.', price: 98000, advance: 25, term: 72, currency: 'USD', paymentMode: 'annuity' },
        { key: 'manager-home-eur', label: 'Жилье для менеджмента', meta: '92 000 EUR · 30% · 84 мес.', price: 92000, advance: 30, term: 84, currency: 'EUR', paymentMode: 'diff' },
        { key: 'staff-flat-rub', label: 'Квартира для персонала', meta: '3 550 000 RUB · 25% · 72 мес.', price: 3550000, advance: 25, term: 72, currency: 'RUB', paymentMode: 'annuity' }
      ],
      'estate': [
        { key: 'office', label: 'Офисное помещение', meta: '420 000 USD · 30% · 84 мес.', price: 420000, advance: 30, term: 84, currency: 'USD', paymentMode: 'annuity' },
        { key: 'warehouse', label: 'Склад или база', meta: '680 000 BYN · 35% · 96 мес.', price: 680000, advance: 35, term: 96, currency: 'BYN', paymentMode: 'diff' },
        { key: 'showroom-eur', label: 'Шоурум или салон', meta: '210 000 EUR · 30% · 72 мес.', price: 210000, advance: 30, term: 72, currency: 'EUR', paymentMode: 'annuity' },
        { key: 'trade-rub', label: 'Торговое помещение', meta: '8 900 000 RUB · 35% · 84 мес.', price: 8900000, advance: 35, term: 84, currency: 'RUB', paymentMode: 'diff' }
      ],
      'cars': [
        { key: 'fleet', label: 'Корпоративный автопарк', meta: '150 000 USD · 25% · 60 мес.', price: 150000, advance: 25, term: 60, currency: 'USD', paymentMode: 'annuity' },
        { key: 'executive-car', label: 'Автомобиль для руководителя', meta: '110 000 EUR · 20% · 48 мес.', price: 110000, advance: 20, term: 48, currency: 'EUR', paymentMode: 'annuity' },
        { key: 'sales-cars-byn', label: 'Авто для отдела продаж', meta: '240 000 BYN · 25% · 60 мес.', price: 240000, advance: 25, term: 60, currency: 'BYN', paymentMode: 'annuity' },
        { key: 'fleet-rub', label: 'Парк для филиала', meta: '6 200 000 RUB · 25% · 60 мес.', price: 6200000, advance: 25, term: 60, currency: 'RUB', paymentMode: 'annuity' }
      ],
      'cargo': [
        { key: 'tractor', label: 'Тягач с полуприцепом', meta: '270 000 USD · 30% · 60 мес.', price: 270000, advance: 30, term: 60, currency: 'USD', paymentMode: 'diff' },
        { key: 'truck', label: 'Грузовой автомобиль', meta: '210 000 EUR · 25% · 60 мес.', price: 210000, advance: 25, term: 60, currency: 'EUR', paymentMode: 'diff' },
        { key: 'cargo-byn', label: 'Грузовик для РБ', meta: '590 000 BYN · 30% · 60 мес.', price: 590000, advance: 30, term: 60, currency: 'BYN', paymentMode: 'diff' },
        { key: 'semi-rub', label: 'Тягач и полуприцеп', meta: '15 500 000 RUB · 30% · 60 мес.', price: 15500000, advance: 30, term: 60, currency: 'RUB', paymentMode: 'diff' }
      ],
      'commercial': [
        { key: 'delivery-van', label: 'Фургон для доставки', meta: '130 000 BYN · 25% · 48 мес.', price: 130000, advance: 25, term: 48, currency: 'BYN', paymentMode: 'annuity' },
        { key: 'service-minibus', label: 'Сервисный микроавтобус', meta: '170 000 BYN · 25% · 60 мес.', price: 170000, advance: 25, term: 60, currency: 'BYN', paymentMode: 'annuity' },
        { key: 'delivery-van-usd', label: 'Фургон для экспорта', meta: '48 000 USD · 25% · 48 мес.', price: 48000, advance: 25, term: 48, currency: 'USD', paymentMode: 'annuity' },
        { key: 'service-van-eur', label: 'Сервисный транспорт', meta: '44 000 EUR · 25% · 48 мес.', price: 44000, advance: 25, term: 48, currency: 'EUR', paymentMode: 'annuity' },
        { key: 'delivery-rub', label: 'Фургон для филиала', meta: '3 850 000 RUB · 25% · 48 мес.', price: 3850000, advance: 25, term: 48, currency: 'RUB', paymentMode: 'annuity' }
      ],
      'special': [
        { key: 'excavator', label: 'Экскаватор', meta: '320 000 BYN · 30% · 60 мес.', price: 320000, advance: 30, term: 60, currency: 'BYN', paymentMode: 'diff' },
        { key: 'loader', label: 'Погрузчик', meta: '185 000 BYN · 25% · 48 мес.', price: 185000, advance: 25, term: 48, currency: 'BYN', paymentMode: 'diff' },
        { key: 'excavator-usd', label: 'Экскаватор для проекта', meta: '118 000 USD · 30% · 60 мес.', price: 118000, advance: 30, term: 60, currency: 'USD', paymentMode: 'diff' },
        { key: 'loader-eur', label: 'Погрузчик для склада', meta: '76 000 EUR · 25% · 48 мес.', price: 76000, advance: 25, term: 48, currency: 'EUR', paymentMode: 'diff' },
        { key: 'special-rub', label: 'Спецтехника для объекта', meta: '6 700 000 RUB · 30% · 60 мес.', price: 6700000, advance: 30, term: 60, currency: 'RUB', paymentMode: 'diff' }
      ],
      'production': [
        { key: 'line', label: 'Производственная линия', meta: '520 000 EUR · 30% · 84 мес.', price: 520000, advance: 30, term: 84, currency: 'EUR', paymentMode: 'annuity' },
        { key: 'warehouse-tech', label: 'Складская техника', meta: '210 000 BYN · 25% · 48 мес.', price: 210000, advance: 25, term: 48, currency: 'BYN', paymentMode: 'annuity' },
        { key: 'line-usd', label: 'Линия фасовки', meta: '560 000 USD · 30% · 84 мес.', price: 560000, advance: 30, term: 84, currency: 'USD', paymentMode: 'annuity' },
        { key: 'office-rub', label: 'Офисное оборудование', meta: '4 600 000 RUB · 20% · 36 мес.', price: 4600000, advance: 20, term: 36, currency: 'RUB', paymentMode: 'annuity' }
      ],
      'climate': [
        { key: 'ventilation', label: 'Системы вентиляции', meta: '145 000 BYN · 20% · 36 мес.', price: 145000, advance: 20, term: 36, currency: 'BYN', paymentMode: 'annuity' },
        { key: 'energy', label: 'Энергетическое оборудование', meta: '260 000 BYN · 25% · 60 мес.', price: 260000, advance: 25, term: 60, currency: 'BYN', paymentMode: 'diff' },
        { key: 'ventilation-usd', label: 'Климат для объекта', meta: '52 000 USD · 20% · 36 мес.', price: 52000, advance: 20, term: 36, currency: 'USD', paymentMode: 'annuity' },
        { key: 'energy-eur', label: 'Энергетика для площадки', meta: '88 000 EUR · 25% · 60 мес.', price: 88000, advance: 25, term: 60, currency: 'EUR', paymentMode: 'diff' },
        { key: 'climate-rub', label: 'Вентиляция для филиала', meta: '3 400 000 RUB · 20% · 36 мес.', price: 3400000, advance: 20, term: 36, currency: 'RUB', paymentMode: 'annuity' }
      ],
      'horeca': [
        { key: 'varka-byn', label: 'Финансирование кафе Varka', meta: '185 000 BYN · 25% · 48 мес.', price: 185000, advance: 25, term: 48, currency: 'BYN', paymentMode: 'annuity' },
        { key: 'coffee-usd', label: 'Кофейня под запуск', meta: '62 000 USD · 25% · 48 мес.', price: 62000, advance: 25, term: 48, currency: 'USD', paymentMode: 'annuity' },
        { key: 'restaurant-eur', label: 'Оснащение ресторана', meta: '74 000 EUR · 30% · 60 мес.', price: 74000, advance: 30, term: 60, currency: 'EUR', paymentMode: 'diff' },
        { key: 'horeca-rub', label: 'Точка общественного питания', meta: '4 850 000 RUB · 25% · 48 мес.', price: 4850000, advance: 25, term: 48, currency: 'RUB', paymentMode: 'annuity' }
      ],
      'other-legal': [
        { key: 'custom-byn', label: 'Индивидуальный бизнес-кейс', meta: '240 000 BYN · 25% · 60 мес.', price: 240000, advance: 25, term: 60, currency: 'BYN', paymentMode: 'diff' },
        { key: 'custom-usd', label: 'Нестандартный объект', meta: '78 000 USD · 25% · 60 мес.', price: 78000, advance: 25, term: 60, currency: 'USD', paymentMode: 'annuity' },
        { key: 'custom-eur', label: 'Специальное оборудование', meta: '66 000 EUR · 25% · 48 мес.', price: 66000, advance: 25, term: 48, currency: 'EUR', paymentMode: 'annuity' },
        { key: 'custom-rub', label: 'Иное имущество для бизнеса', meta: '5 200 000 RUB · 25% · 60 мес.', price: 5200000, advance: 25, term: 60, currency: 'RUB', paymentMode: 'diff' }
      ]
    }
  };

  function normalizeOpenlineButtons() {
    var buttons = document.querySelectorAll('#leasing-fl-page .b24-form-click-btn, #leasing-fl-page .lf-openline-trigger');
    for (var i = 0; i < buttons.length; i++) {
      var button = buttons[i];
      if (button.tagName === 'A' && (!button.getAttribute('href') || button.getAttribute('href') === '#')) {
        button.setAttribute('href', 'javascript:void(0)');
      }
    }
  }

  function getClientType(root) {
    var physical = root.querySelector('#lfCalcTabPhysical');
    if (physical && physical.classList.contains('active')) return 'physical';
    return 'legal';
  }

  function getSelectedCurrency(root) {
    var checked = root.querySelector('input[name="lfCalcCurrency"]:checked');
    return ((checked && checked.value) || 'BYN').toUpperCase();
  }

  function buildAssetButton(item, isActive) {
    var activeClass = isActive ? ' active' : '';
    var actionLabel = '';
    if (item.key === 'estate' || item.key === 'corp-housing' || item.key === 'home-flat' || item.key === 'home-house') actionLabel = 'Получить расчет по недвижимости';
    else if (item.key === 'cars' || item.key === 'car' || item.key === 'cargo' || item.key === 'commercial') actionLabel = 'Получить расчет по транспорту';
    else if (item.key === 'equipment' || item.key === 'production' || item.key === 'special' || item.key === 'climate') actionLabel = 'Получить расчет по оборудованию';
    return '' +
      '<button class="lf-lease-type-card lf-tab-btn' + activeClass + '" type="button" data-category="' + item.key + '" data-label="' + item.title + '" data-action-label="' + actionLabel + '" aria-pressed="' + (isActive ? 'true' : 'false') + '">' +
        '<span class="lf-lease-type-icon" aria-hidden="true"><i class="fas ' + item.icon + '"></i></span>' +
        '<span class="lf-lease-type-body">' +
          '<span class="lf-lease-type-name">' + item.title + '</span>' +
          '<span class="lf-lease-type-note">' + item.note + '</span>' +
        '</span>' +
      '</button>';
  }

  function escapeScenarioHtml(value) {
    return String(value == null ? '' : value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function buildScenarioButton(item, isActive) {
    var activeClass = isActive ? ' active' : '';
    return '' +
      '<button class="lf-calc-scenario' + activeClass + '" type="button" data-scenario="' + escapeScenarioHtml(item.key) + '" data-label="' + escapeScenarioHtml(item.label) + '" data-price="' + escapeScenarioHtml(item.price) + '" data-advance="' + escapeScenarioHtml(item.advance) + '" data-term="' + escapeScenarioHtml(item.term) + '" data-currency="' + escapeScenarioHtml(item.currency) + '" data-payment-mode="' + escapeScenarioHtml(item.paymentMode) + '" aria-pressed="' + (isActive ? 'true' : 'false') + '">' +
        '<span class="lf-calc-scenario-name">' + escapeScenarioHtml(item.label) + '</span>' +
        '<span class="lf-calc-scenario-meta">' + escapeScenarioHtml(item.meta) + '</span>' +
      '</button>';
  }

  function renderScenarios(root) {
    var host = root.querySelector('#lfCalcScenarios');
    if (!host) return;

    var clientType = getClientType(root);
    var selectedCurrency = getSelectedCurrency(root);
    var assetHost = root.querySelector('#leasing-types');
    var assetKey = assetHost ? (assetHost.getAttribute('data-selected') || '') : '';
    var map = SCENARIO_MAP[clientType] || {};
    var items = map[assetKey] || [];
    var itemsForCurrency = [];
    var current = host.getAttribute('data-selected') || '';
    var validCurrent = '';

    for (var k = 0; k < items.length; k++) {
      if ((String(items[k].currency || 'BYN')).toUpperCase() === selectedCurrency) itemsForCurrency.push(items[k]);
    }
    if (!itemsForCurrency.length) itemsForCurrency = items.slice();

    if (itemsForCurrency.length < 4) {
      var seenKeys = {};
      for (var s = 0; s < itemsForCurrency.length; s++) {
        seenKeys[itemsForCurrency[s].key] = true;
      }
      var categoryKeys = Object.keys(map);
      for (var c = 0; c < categoryKeys.length && itemsForCurrency.length < 4; c++) {
        var categoryName = categoryKeys[c];
        if (categoryName === assetKey) continue;
        var extraItems = map[categoryName] || [];
        for (var e = 0; e < extraItems.length && itemsForCurrency.length < 4; e++) {
          var extra = extraItems[e];
          if ((String(extra.currency || 'BYN')).toUpperCase() !== selectedCurrency) continue;
          if (seenKeys[extra.key]) continue;
          seenKeys[extra.key] = true;
          itemsForCurrency.push(extra);
        }
      }
    }

    for (var i = 0; i < itemsForCurrency.length; i++) {
      if (itemsForCurrency[i].key === current) {
        validCurrent = current;
        break;
      }
    }
    if (!validCurrent && itemsForCurrency.length) validCurrent = itemsForCurrency[0].key;

    var html = '';
    for (var j = 0; j < itemsForCurrency.length; j++) {
      html += buildScenarioButton(itemsForCurrency[j], itemsForCurrency[j].key === validCurrent);
    }
    host.innerHTML = html;
    host.setAttribute('data-selected', validCurrent);
    host.setAttribute('data-currency', selectedCurrency);
    if (typeof window.LF_INIT_CALC_SCENARIOS === 'function') {
      window.LF_INIT_CALC_SCENARIOS();
    }
  }

  function renderAssetTypes(root) {
    var host = root.querySelector('#leasing-types');
    if (!host) return;

    var clientType = getClientType(root);
    var items = ASSET_TYPE_MAP[clientType] || [];
    var current = host.getAttribute('data-selected') || '';
    var validCurrent = '';

    for (var i = 0; i < items.length; i++) {
      if (items[i].key === current) {
        validCurrent = current;
        break;
      }
    }
    if (!validCurrent && items.length) validCurrent = items[0].key;

    var html = '';
    for (var j = 0; j < items.length; j++) {
      html += buildAssetButton(items[j], items[j].key === validCurrent);
    }
    host.innerHTML = html;
    host.setAttribute('data-client-type', clientType);
    host.setAttribute('data-selected', validCurrent);
    renderScenarios(root);
  }

  function bindAssetTypes(root) {
    var host = root.querySelector('#leasing-types');
    if (!host || host.__lfBound) return;
    host.__lfBound = true;

    host.addEventListener('click', function (event) {
      var button = event.target && event.target.closest ? event.target.closest('.lf-lease-type-card[data-category]') : null;
      if (!button) return;
      var cards = host.querySelectorAll('.lf-lease-type-card[data-category]');
      for (var i = 0; i < cards.length; i++) {
        var isActive = cards[i] === button;
        cards[i].classList.toggle('active', isActive);
        cards[i].setAttribute('aria-pressed', isActive ? 'true' : 'false');
      }
      host.setAttribute('data-selected', button.getAttribute('data-category') || '');
      renderScenarios(root);
      if (typeof window.LF_INIT_CALC_SCENARIOS === 'function') {
        window.LF_INIT_CALC_SCENARIOS();
      }
    });

    var physical = root.querySelector('#lfCalcTabPhysical');
    var legal = root.querySelector('#lfCalcTabLegal');
    var currencyRadios = root.querySelectorAll('input[name="lfCalcCurrency"]');
    var rerender = function () {
      window.requestAnimationFrame(function () {
        renderAssetTypes(root);
        renderScenarios(root);
      });
    };
    if (physical) physical.addEventListener('click', rerender);
    if (legal) legal.addEventListener('click', rerender);
    for (var i = 0; i < currencyRadios.length; i++) {
      currencyRadios[i].addEventListener('change', rerender);
    }
  }

  function run() {
    var root = document.getElementById('leasing-fl-page');
    if (!root) return;
    root.setAttribute('data-lf-page', 'ca');
    normalizeOpenlineButtons();
    renderAssetTypes(root);
    renderScenarios(root);
    bindAssetTypes(root);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
