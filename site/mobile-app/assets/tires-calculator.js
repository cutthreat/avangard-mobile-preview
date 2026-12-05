import {number} from './lease.js?v=30';

export function calculateTires(price, term, advancePercent, feePercent, buyoutPercent) {
  const advance = advancePercent * price / 100;
  const buyout = price * buyoutPercent / 100;
  const repayment = (price - advance - buyout) * (100 / term) / 100;
  const fee = price * feePercent / 100;
  const repaymentNet = repayment / 6 * 5;
  const repaymentVat = repaymentNet * 1.2 / 6;
  return {payment: Number((fee + repaymentNet + repaymentVat).toFixed(2)), buyout};
}

const calculator = document.querySelector('[data-tires-calculator]');
if (calculator) {
  const price = calculator.querySelector('[name=price]');
  const term = calculator.querySelector('[name=term]');
  const advance = calculator.querySelector('[name=advance]');
  const payment = calculator.querySelector('[data-tires-payment]');
  const buyout = calculator.querySelector('[data-tires-buyout]');
  const buyoutPercent = Number(calculator.dataset.buyoutPercent);
  const format = value => number(value,2) + ' BYN';

  function recalculate() {
    const cost = Number(price.value.replace(/\D/g,''));
    const result = Number.isSafeInteger(cost) && cost > 0
      ? calculateTires(cost,Number(term.value),Number(advance.value),
          Number(advance.selectedOptions[0].dataset.fee),buyoutPercent)
      : null;
    payment.value = result ? format(result.payment) : '—';
    buyout.textContent = result ? format(result.buyout) : '—';
  }

  price.addEventListener('input', () => {
    const digits = price.value.replace(/\D/g,'');
    if (price.value !== digits) {
      const caret = price.value.slice(0,price.selectionStart).replace(/\D/g,'').length;
      price.value = digits;
      price.setSelectionRange(caret,caret);
    }
    recalculate();
  });
  term.addEventListener('change',recalculate);
  advance.addEventListener('change',recalculate);
  recalculate();
}
