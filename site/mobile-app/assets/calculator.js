import {calculateLease, calculatorLimits, leaseLink, number, offerFileError, parametersFromQuery, paymentDate, renderQuote, telephoneDigits} from './lease.js?v=30';
import {bindNameSuggestions} from './name-suggestions.js?v=31';
import {bindOfferFile} from './offer-file.js?v=2';

const calculator = document.querySelector('[data-calculator]');
const {calculator: kind} = calculator.dataset;
const rulesId = kind === 'mini' ? 'page-mini-rates' : 'page-rates';
const rules = JSON.parse(document.getElementById(rulesId)?.textContent || '[]');
const fields = Object.fromEntries(['price','currency','advance','term','buyout','long-term'].map(name => [
  name, document.getElementById('page-' + name)
]));
const ranges = [...calculator.querySelectorAll('[data-calc-range]')];
const presets = calculator.querySelector('[data-presets]');
const modes = [...calculator.querySelectorAll('[data-mode]')];
const apply = calculator.querySelector('[data-lease-apply]');
const schedule = calculator.querySelector('.page-schedule');
const breakdown = schedule.querySelector('[data-detailed-schedule]');
const quoteCard = document.querySelector('[data-quote]');
const attachedForm = apply.hash === '#contact';
const destination = new URL(apply.href);
const today = new Date();
const mobileTerm = matchMedia('(min-width: 320px) and (max-width: 430px)');
const currencySigns = {BYN:'Бр', USD:'$', EUR:'€', RUB:'₽'};
const currencyNames = {BYN:'Белорусский рубль', USD:'Доллар США', EUR:'Евро', RUB:'Российский рубль'};
const currencyOptions = [...fields.currency?.options || []].map(option =>
  [option,option.textContent,option.getAttribute('aria-label')]);
let quote = null;
let mode = 'annuity';
let attached = false;
let exampleRate;

const select = selector => calculator.querySelector(selector);
function showAmount(node, value) {
  if (!mobileTerm.matches) {
    node.textContent = value;
    return;
  }
  const tokens = value.split(/\b(BYN|USD|EUR|RUB)\b/u);
  const parts = tokens.map((part,index) => {
    if (index % 2 === 0) return part;
    if (part !== 'BYN') return currencySigns[part];
    const sign = document.createElement('img');
    sign.src = new URL('../../theme/belarusian-ruble.svg',import.meta.url).href;
    sign.alt = currencyNames.BYN;
    sign.className = 'page-currency-glyph';
    return sign;
  });
  node.replaceChildren(...parts);
}
function put(selector, content) {
  const node = select(selector);
  if (node) showAmount(node, content);
}

function refreshCurrencyOptions() {
  for (const [option,label,aria] of currencyOptions) {
    option.textContent = mobileTerm.matches ? currencySigns[option.value] || label : label;
    if (mobileTerm.matches && currencyNames[option.value]) option.setAttribute('aria-label',currencyNames[option.value]);
    else if (aria === null) option.removeAttribute('aria-label');
    else option.setAttribute('aria-label',aria);
  }
}

function showQuote(data) {
  renderQuote(quoteCard,data,'#calculator-section');
  for (const node of quoteCard?.querySelectorAll('[data-quote-payment], [data-quote-facts]') || []) {
    showAmount(node,node.textContent);
  }
}
function integer(input) {
  const digits = (input?.value || '').replace(/\s/g, '');
  return /^\d+$/.test(digits) ? Number(digits) : NaN;
}
function setMode(value) {
  mode = value;
  for (const button of modes) button.setAttribute('aria-pressed', String(button.dataset.mode === value));
}
function setInputs(parameters) {
  if (parameters.audience && kind !== 'first') {
    select('[name=audience][value="' + parameters.audience + '"]').checked = true;
  }
  if (parameters.currency && fields.currency) fields.currency.value = parameters.currency;
  if (parameters.price !== undefined) fields.price.value = number(Number(parameters.price));
  if (parameters.advance !== undefined) fields.advance.value = parameters.advance;
  if (parameters.term !== undefined && fields.term) {
    if (fields['long-term']) fields['long-term'].checked = Number(parameters.term) > 60;
    fields.term.value = parameters.term;
  }
  if (parameters.buyoutPercent !== undefined && fields.buyout) fields.buyout.value = parameters.buyoutPercent;
  if (parameters.mode) setMode(parameters.mode);
}
function setPreset(dataset) {
  const {price, currency, advance, term, clientType, paymentMode} = dataset;
  setInputs({price, currency, advance, term, audience: clientType, mode: paymentMode});
}

function label(text) {
  const node = document.createElement('span');
  node.className = 'schedule-cell-label';
  node.setAttribute('aria-hidden', 'true');
  node.textContent = text;
  return node;
}
function scheduleCell(row, title, value, period = false) {
  const cell = document.createElement(period ? 'th' : 'td');
  cell.setAttribute('role', period ? 'rowheader' : 'cell');
  if (period) cell.scope = 'row';
  cell.append(label(title), value);
  row.append(cell);
}
function writeSchedule(target, data) {
  const rows = document.createDocumentFragment();
  for (const entry of data.rows) {
    const row = document.createElement('tr');
    row.setAttribute('role', 'row');
    scheduleCell(row, 'Месяц', String(entry.month), true);
    const values = data.kind === 'first'
      ? [['Возмещение',entry.principal], ['Вознаграждение',entry.interest], ['Платёж',entry.payment]]
      : [['Платёж',entry.payment], ['Проценты',entry.interest], ['Остаток',entry.remaining ?? entry.balance]];
    for (const [name, amount] of values) scheduleCell(row, name, number(amount, 2));
    rows.append(row);
  }
  target.querySelector('[data-schedule]').replaceChildren(rows);
  target.querySelector('[data-schedule-buyout]').textContent = number(data.buyout, 2);
  showAmount(target.querySelector('[data-schedule-total]'),
    'Всего с авансом и выкупом · ' + number(data.total, 2) + ' ' + data.currency);
}

function scheduleRows() {
  if (!quote || !schedule.open) return;
  writeSchedule(schedule, quote);
  detailedRows();
}

function detailedRecord(title, date, total, amounts, currency) {
  const row = document.createElement('details');
  row.className = 'page-payment-record';
  const summary = document.createElement('summary');
  const copy = document.createElement('span');
  copy.className = 'page-payment-record-key';
  copy.textContent = title;
  if (date) {
    const time = document.createElement('small');
    time.textContent = date;
    copy.append(time);
  }
  const value = document.createElement('strong');
  showAmount(value,number(total, 2) + ' ' + currency);
  summary.append(copy,value);

  const details = document.createElement('dl');
  details.className = 'page-small-facts';
  const fields = [
    ['В том числе НДС', amounts.vat],
    ['Стоимость без НДС', amounts.cost],
    ['НДС со стоимости', 0],
    ['Вознаграждение без НДС', amounts.fee],
    ['НДС с вознаграждения', amounts.vat]
  ];
  for (const [name, numberValue] of fields) {
    const item = document.createElement('div');
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = name;
    showAmount(description,number(numberValue, 2) + ' ' + currency);
    item.append(term,description);
    details.append(item);
  }
  row.append(summary,details);
  return row;
}

function detailedRows() {
  if (!quote || !breakdown?.open) return;
  const target = breakdown.querySelector('[data-schedule-records]');
  const opened = new Set([...target.children].flatMap((row,index) => row.open ? [index] : []));
  const {currency, term, rows} = quote;
  const record = (title, month, total, values) =>
    detailedRecord(title, month === null ? '' : paymentDate(today, month), total, values, currency);
  const records = [record('Аванс',0,quote.advanceAmount,{cost:0,fee:0,vat:0})];
  for (const row of rows) {
    records.push(record('Платёж № ' + row.month,row.month,row.payment,
      {cost:row.principal,fee:row.rewardNoVat,vat:row.rewardVat}));
  }
  records.push(record('Выкуп',term + 1,quote.buyout,{cost:quote.buyout,fee:0,vat:0}));
  records.push(record('Итого',null,quote.total,
    {cost:quote.principalTotal + quote.buyout,fee:quote.rewardNoVatTotal,vat:quote.rewardVatTotal}));
  records.forEach((record,index) => { record.open = opened.has(index); });
  target.replaceChildren(...records);
}

function recalculate() {
  const audience = select('[name=audience]:checked')?.value || 'legal';
  if (fields.currency) {
    const onlyBYN = kind !== 'mini' && audience === 'physical';
    for (const option of fields.currency.options) option.disabled = onlyBYN && option.value !== 'BYN';
    if (onlyBYN) fields.currency.value = 'BYN';
  }
  const currency = fields.currency?.value || 'BYN';
  if (kind === 'housing' && mobileTerm.matches && fields['long-term'] && integer(fields.term) > 60) {
    fields['long-term'].checked = true;
  }
  const longTerm = kind === 'general' || (kind === 'housing' && mobileTerm.matches) || !!fields['long-term']?.checked;
  const limits = calculatorLimits(kind, currency, longTerm);
  if (fields.term?.type === 'number') fields.term.max = limits.term[1];
  if (presets) {
    for (const option of presets.options) {
      const unavailable = !!option.dataset.clientType && option.dataset.clientType !== audience;
      option.hidden = unavailable;
      option.disabled = unavailable;
    }
  }
  const raw = {kind, audience, currency, mode, longTerm, exampleRate, price: integer(fields.price),
    advance: integer(fields.advance), term: kind === 'first' ? 12 : integer(fields.term),
    buyoutPercent: fields.buyout ? integer(fields.buyout) : 1};
  quote = Number.isFinite(raw.buyoutPercent) ? calculateLease(raw, rules) : null;
  const rounding = select('[data-rounding]');
  const labels = {price:'стоимость', advance:'аванс', term:'срок', buyoutPercent:'выкуп'};
  const adjusted = quote ? Object.keys(labels).filter(key => quote[key] !== undefined && quote[key] !== raw[key]) : [];
  rounding.hidden = !adjusted.length;
  showAmount(rounding, adjusted.length
    ? 'С учётом диапазона и шага: ' + adjusted.map(key => labels[key] + ' ' + number(quote[key]) + (key === 'price' ? ' ' + currency : key === 'term' ? ' мес.' : '%')).join(', ') + '.'
    : '');

  for (const range of ranges) {
    const name = range.dataset.calcRange;
    const [min,max,step] = limits[name];
    range.min = min;
    range.max = max;
    range.step = step;
    const value = name === 'buyout' ? quote?.buyoutPercent : quote?.[name];
    if (value !== undefined) range.value = value;
    const output = name === 'price' ? number(Number(range.value)) + ' ' + (mobileTerm.matches ? currencyNames[currency] : currency) : range.value;
    range.setAttribute('aria-valuetext', output);
  }

  select('[data-lease-facts]').hidden = !quote;
  const breakdown = select('[data-calc-breakdown]');
  if (breakdown) breakdown.hidden = !quote;
  schedule.hidden = !quote;
  const miniShare = select('.page-schedule-share');
  if (kind === 'mini' && miniShare) miniShare.hidden = !quote;
  apply.setAttribute('aria-disabled', String(!quote));
  if (!quote) {
    put('[data-payment]', '—');
    put('[data-payment-caption]', 'Заполните параметры расчёта.');
    if (attached) showQuote(null);
    return;
  }
  const cents = kind === 'first';
  const display = value => (cents ? number(value, 2) : number(value)) + ' ' + quote.currency;
  put('[data-payment]', display(quote.payment));
  put('[data-payment-caption]', kind === 'first' ? '12 ежемесячных платежей' : mode === 'diff' ? 'Первый платёж' : 'Равный платёж в месяц');
  put('[data-advance-amount]', display(quote.advanceAmount));
  put('[data-buyout]', display(quote.buyout));
  put('[data-total]', display(quote.total));
  put('[data-first-payment]', display(quote.rows[0].payment));
  put('[data-last-payment]', display(quote.lastPayment));
  put('[data-financed]', display(quote.financedAmount));
  put('[data-overpayment]', display(quote.overpayment));
  put('[data-overpayment-year]', number(quote.yearlyPercent,cents ? 2 : 1) + '%');
  put('[data-vat-credit]', display(quote.vatCredit));
  put('[data-schedule-description]', quote.term + ' ежемесячных платежей · суммы в ' + quote.currency);

  if (!attachedForm) apply.href = leaseLink(destination.pathname, quote, destination.hash);
  if (attached) showQuote(quote);
  scheduleRows();
}

function resetPreset() {
  if (presets) presets.value = '';
  exampleRate = undefined;
}
function syncAfterControl(target) {
  if (target === presets) {
    exampleRate = undefined;
    if (presets.value) setPreset(presets.selectedOptions[0].dataset);
  } else {
    resetPreset();
    if (target === fields['long-term'] && !target.checked && integer(fields.term) > 60) fields.term.value = 60;
    const name = target.dataset.calcRange;
    if (name) fields[name].value = name === 'price' ? number(Number(target.value)) : target.value;
  }
  recalculate();
}
calculator.addEventListener('input', event => {
  if (event.target === presets || event.target.name === 'audience'
      || Object.values(fields).includes(event.target) || ranges.includes(event.target)) syncAfterControl(event.target);
});
for (const name of ['price','advance','term','buyout']) {
  const input = fields[name];
  if (!input || input.tagName === 'SELECT') continue;
  input.addEventListener('blur', () => {
    if (!quote) return;
    const value = name === 'buyout' ? quote.buyoutPercent : quote[name];
    input.value = name === 'price' ? number(value) : value;
    recalculate();
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); input.blur(); }
  });
}
for (const control of modes) {
  control.addEventListener('click', () => {
    setMode(control.dataset.mode);
    recalculate();
  });
}

for (const link of document.querySelectorAll('[data-housing-example]')) {
  const example = JSON.parse(link.dataset.housingExample);
  const graph = link.parentElement.querySelector('[data-example-graph]');
  graph?.addEventListener('toggle', () => {
    if (!graph.open || graph.querySelector('[data-schedule]').childElementCount) return;
    const data = calculateLease({...example, kind:'housing', mode:'annuity', legacyExample:true,
      exampleRate:example.rate, longTerm:Number(example.term) > 60,
      price:Number(example.price), advance:Number(example.advance), term:Number(example.term)});
    showAmount(graph.querySelector('[data-schedule-description]'),
      data.term + ' ежемесячных платежей · суммы в ' + data.currency);
    writeSchedule(graph,data);
  });
  link.addEventListener('click', () => {
    resetPreset();
    exampleRate = example.rate;
    setInputs({...example, mode: 'annuity'});
    recalculate();
    requestAnimationFrame(() => document.getElementById('housing-calculator-title').focus({preventScroll: true}));
  });
}

apply.addEventListener('click', event => {
  if (!quote) {
    event.preventDefault();
    [fields.price, fields.advance, fields.term, fields.buyout].filter(Boolean).find(input => !Number.isFinite(integer(input)))?.focus();
    return;
  }
  if (attachedForm) {
    attached = true;
    showQuote(quote);
    document.dispatchEvent(new Event('lease-apply'));
    requestAnimationFrame(() => document.getElementById('feedback-title').focus({preventScroll:true}));
  }
});

const share = select('[data-schedule-share]');
if (share) {
  const {channel, recipient, consent} = share.elements;
  const status = share.querySelector('[data-share-status]');
  const clearStatus = () => { status.textContent = ''; };
  recipient.addEventListener('input',clearStatus);
  consent.addEventListener('change',clearStatus);
  const file = share.elements.namedItem('offer-file');
  bindOfferFile(file, message => { status.textContent = message; });
  for (const input of share.querySelectorAll('[data-name-suggestions]')) bindNameSuggestions(input);
  if (['127.0.0.1','localhost','[::1]'].includes(location.hostname)) consent.defaultChecked = true;
  channel.addEventListener('change', () => {
    const email = channel.value === 'email';
    const nextType = email ? 'email' : 'tel';
    if (recipient.type !== nextType) recipient.value = '';
    recipient.type = nextType;
    recipient.autocomplete = nextType;
    recipient.placeholder = email ? 'name@example.com' : '+375 (29) 123-45-67';
    share.querySelector('[data-share-label]').textContent = email ? 'Электронная почта' : 'Номер телефона';
    clearStatus();
  });
  share.addEventListener('submit', event => {
    event.preventDefault();
    const valid = channel.value === 'email' ? recipient.validity.valid
      : /^\d{9,15}$/.test(telephoneDigits(recipient.value));
    if (!valid) {
      status.textContent = channel.value === 'email' ? 'Проверьте адрес электронной почты.' : 'Проверьте номер телефона.';
      recipient.focus();
    } else if (!consent.checked) {
      status.textContent = 'Подтвердите согласие на обработку данных.';
      consent.focus();
    } else {
      const message = offerFileError(file?.files[0]);
      if (message) {
        status.textContent = message;
        file.closest('details').open = true;
        file.focus();
      } else if (quote) {
        status.textContent = 'Расчёт и контакт проверены в макете.';
      }
    }
  });
}

schedule.addEventListener('toggle', scheduleRows);
breakdown?.addEventListener('toggle', detailedRows);
const initial = parametersFromQuery(new URLSearchParams(location.search));
if (Object.values(initial).some(value => value !== undefined)) {
  resetPreset();
  setInputs(initial);
}
refreshCurrencyOptions();
mobileTerm.addEventListener('change', () => {
  refreshCurrencyOptions();
  recalculate();
});
recalculate();
