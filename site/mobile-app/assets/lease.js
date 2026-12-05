import {settleHousingCents} from './housing-lease.js?v=1';

const whole = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 0});
const tenths = new Intl.NumberFormat('ru-RU', {minimumFractionDigits: 1, maximumFractionDigits: 1});
const cents = new Intl.NumberFormat('ru-RU', {minimumFractionDigits: 2, maximumFractionDigits: 2});
export const currencies = ['BYN', 'USD', 'EUR', 'RUB'];
const audiences = ['physical', 'legal'];
const modes = ['annuity', 'diff'];
const housingRates = {
  physical: {BYN: [24, 29]},
  legal: {BYN: [28.8, 34.8], USD: [15.6, 20.4], EUR: [15.6, 20.4], RUB: [28.8, 32.4]}
};
const miniFallback = {BYN: 30, EUR: 30, USD: 16, RUB: 16};

export function calculatorLimits(kind, currency, longTerm = false) {
  return {
    price: kind === 'first' ? [500, 35000, 1] : [10000, priceLimit(kind, currency), 1000],
    advance: kind === 'first' ? [0, 40, 1] : kind === 'mini' ? [0, 40, 1] : [20, 80, 5],
    term: kind === 'mini' ? [12, 60, 12] : [12, longTerm ? 120 : 60, 6],
    buyout: [0, 25, 1]
  };
}


export function number(value, precision = 0) {
  return (precision === 2 ? cents : precision === 1 ? tenths : whole).format(value);
}

export function money(value, currency) {
  return number(value) + ' ' + currency;
}

export function priceLimit(kind, currency) {
  return kind === 'housing' && currency === 'RUB' ? 3600000 : 1000000;
}

function stepped(value, min, max, step) {
  return Math.min(max, Math.max(min, min + Math.round((value - min) / step) * step));
}

export function parametersFromQuery(query) {
  function integer(key) {
    const value = query.get(key) || '';
    return /^\d{1,9}$/.test(value) ? Number(value) : undefined;
  }
  function choice(key, choices) {
    const value = query.get(key);
    return choices.includes(value) ? value : undefined;
  }
  return {
    price: integer('price'),
    advance: integer('advance'),
    buyoutPercent: integer('buyout'),
    term: integer('term'),
    currency: choice('currency', currencies),
    audience: choice('audience', audiences),
    mode: choice('mode', modes)
  };
}

function rateFromRules(rules, audience, currency, term) {
  for (const client of [audience, 'all']) {
    const exact = rules.find(([scope, code, first, last]) => scope === client && code === currency && term >= first && term <= last);
    if (exact) return exact[4];
  }
  for (const client of [audience, 'all']) {
    const matches = rules.filter(([scope, code]) => scope === client && code === currency);
    if (!matches.length) continue;
    const distance = rule => Math.max(rule[2] - term, term - rule[3], 0);
    return matches.reduce((nearest, next) => distance(next) < distance(nearest) ? next : nearest)[4];
  }
  return null;
}

export function paymentDate(today, month) {
  const monthAfterToday = new Date(today.getFullYear(), today.getMonth() + 1, 1);
  const firstDay = Math.min(today.getDate(), new Date(monthAfterToday.getFullYear(), monthAfterToday.getMonth() + 1, 0).getDate());
  const date = new Date(monthAfterToday.getFullYear(), monthAfterToday.getMonth() + month, 1);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  return [String(Math.min(firstDay, lastDay)).padStart(2, '0'), String(date.getMonth() + 1).padStart(2, '0'), date.getFullYear()].join('.');
}

function annuity(principal, rate, term) {
  if (!rate) return principal / term;
  const factor = (1 + rate) ** term;
  return principal * rate * factor / (factor - 1);
}

function firstDeal(price, advance) {
  const amount = price * 100;
  const fee = 120;
  const buyout = 120;
  const advanceAmount = price * (advance / 100);
  const financedAmount = price - advanceAmount - buyout / 100;
  const principal = Math.round(financedAmount * 100);
  const regular = Math.round(principal / 12);
  const rows = Array.from({length: 12}, (_, index) => {
    const cost = index < 11 ? regular : principal - 11 * regular;
    return {month: index + 1, principal: cost / 100, interest: fee / 100, payment: (cost + fee) / 100};
  });
  return {
    kind: 'first', currency: 'BYN', audience: 'legal', mode: 'annuity', price, advance, term: 12, rows,
    advanceAmount, buyout: buyout / 100, financedAmount,
    // The source displays the unrounded quote, while its schedule settles in cents.
    payment: financedAmount / 12 + fee / 100, lastPayment: rows.at(-1).payment,
    total: (amount + fee * 12) / 100, overpayment: fee * 12 / 100,
    yearlyPercent: (fee * 12 / 100) / financedAmount * 100, vatCredit: financedAmount * (20 / 120)
  };
}

export function calculateLease(input, rules = []) {
  if (![input.price, input.advance].every(Number.isFinite) || input.price <= 0) return null;
  const {kind, audience} = input;
  const currency = kind !== 'mini' && audience === 'physical' ? 'BYN' : input.currency;
  const limits = calculatorLimits(kind, currency, input.longTerm);
  const price = stepped(input.price, ...limits.price);
  const advance = stepped(input.advance, ...limits.advance);
  if (kind === 'first') return firstDeal(price, advance);
  if (!Number.isFinite(input.term)) return null;
  const term = stepped(input.term, ...limits.term);
  const mode = kind === 'mini' ? 'annuity' : input.mode;
  const buyoutPercent = kind === 'mini' ? stepped(input.buyoutPercent ?? 1, ...limits.buyout) : 1;
  const context = {kind, audience, currency, mode, price, advance, term, buyoutPercent};

  const vat = kind !== 'mini' && audience === 'legal' ? 20 : 0;
  const fallback = kind === 'mini' ? miniFallback[currency] : housingRates[audience]?.[currency]?.[term <= 12 ? 0 : 1];
  const baseRate = input.exampleRate ?? rateFromRules(rules, audience, currency, term) ?? fallback;
  if (!Number.isFinite(baseRate)) return null;
  if (kind === 'housing' && !input.legacyExample) {
    const ledger = settleHousingCents(price, advance, term, baseRate, vat, buyoutPercent, mode);
    const overpayment = (ledger.cents.total - ledger.cents.price) / 100;
    return {...context, ...ledger, payment: ledger.monthly, lastPayment: ledger.monthlyLast,
      buyout: ledger.buyoutCost, vatCredit: ledger.rewardVatTotal, overpayment,
      yearlyPercent: overpayment * 1200 / term / price};
  }

  const monthly = baseRate * (1 + vat / 100) / 1200;
  const advanceAmount = price * advance / 100;
  const buyout = price * buyoutPercent / 100;
  const financed = price - advanceAmount - buyout;
  const principal = financed / term;
  const fixedPayment = annuity(financed, monthly, term);
  const rows = [];
  let balance = financed;
  let payments = 0;
  for (let month = 1; month <= term; month++) {
    const interest = balance * monthly;
    const base = month === term ? balance : mode === 'diff' ? principal : fixedPayment - interest;
    const payment = base + interest;
    balance = Math.max(0, balance - base);
    payments += payment;
    rows.push({month, payment, interest, balance});
  }
  const total = payments + advanceAmount + buyout;
  const overpayment = total - price;
  return {...context, advanceAmount, buyout, financedAmount: financed, rows, payment: rows[0].payment,
    lastPayment: rows.at(-1).payment, total, overpayment, yearlyPercent: overpayment * 1200 / term / price,
    vatCredit: overpayment * vat / (100 + vat)};
}

export function leaseLink(address, quote, fragment) {
  const {kind, price, advance, term, currency, audience, mode} = quote;
  const params = new URLSearchParams({calculation: kind, price, advance, term, currency, audience, mode});
  if (kind === 'mini') params.set('buyout', quote.buyoutPercent);
  return address + '?' + params + fragment;
}

export function renderQuote(card, quote, editHref) {
  card.hidden = !quote;
  if (!quote) return;

  const mode = quote.mode === 'diff' ? 'первый платёж' : 'в месяц';
  card.querySelector('[data-quote-payment]').textContent = (quote.kind === 'first' ? number(quote.payment, 2) + ' ' + quote.currency : money(quote.payment, quote.currency)) + ' · ' + mode;
  card.querySelector('[data-quote-facts]').textContent =
    money(quote.price, quote.currency) + ' · аванс ' + quote.advance + '% · ' + quote.term + ' мес.';
  card.querySelector('[data-quote-edit]').href = editHref;
}


export function offerFileError(file) {
  if (!file) return '';
  if (file.size > 10 * 1024 * 1024) return 'Размер файла должен быть до 10 МБ.';
  if (!/\.(pdf|docx?|xlsx?|jpe?g|png)$/i.test(file.name)) return 'Выберите PDF, Word, Excel, JPG или PNG.';
  return '';
}

export function telephoneDigits(value) {
  const input = value.trim();
  return /^\+?[\d\s().-]+$/.test(input) ? input.replace(/\D/g,'') : '';
}
