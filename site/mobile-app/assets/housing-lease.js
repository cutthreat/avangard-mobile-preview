// Housing semantics: advance AND separate buyout are excluded from the
// amortized principal. This is deliberately not the leaseback residual model.
export function settleHousingCents(price, advancePercent, term, annualRate, vatPercent, buyoutPercent, mode) {
  function finite(value, min, max, name) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) throw new RangeError('housing_cent_' + name);
    return value;
  }
  function decimal(value) {
    var text = String(value).toLowerCase().split('e');
    var parts = text[0].split('.');
    var scale = (parts[1] || '').length - Number(text[1] || 0);
    var digits = BigInt(parts.join(''));
    return scale >= 0 ? [digits, 10n ** BigInt(scale)] : [digits * 10n ** BigInt(-scale), 1n];
  }
  function rounded(n, d) {
    if (n < 0n || d <= 0n) throw new RangeError('housing_cent_ratio');
    return (2n * n + d) / (2n * d);
  }
  function safe(n) {
    var result = Number(n);
    if (!Number.isSafeInteger(result) || result < 0) throw new RangeError('housing_cent_range');
    return result;
  }
  finite(price, 1, Number.MAX_SAFE_INTEGER / 100, 'price');
  finite(advancePercent, 0, 99, 'advance');
  finite(buyoutPercent, 0, 99, 'buyout');
  finite(annualRate, 0, 1000, 'annual_rate');
  finite(vatPercent, 0, 100, 'VAT');
  finite(term, 1, 120, 'term');
  if (!Number.isInteger(price) || !Number.isInteger(term) || !['annuity', 'diff'].includes(mode)) throw new RangeError('housing_cent_context');
  var priceCents = BigInt(price) * 100n;
  var advanceRatio = decimal(advancePercent), buyoutRatio = decimal(buyoutPercent);
  var advanceCents = rounded(priceCents * advanceRatio[0], 100n * advanceRatio[1]);
  var buyoutCents = rounded(priceCents * buyoutRatio[0], 100n * buyoutRatio[1]);
  var financedCents = priceCents - advanceCents - buyoutCents;
  if (financedCents < 0n) throw new RangeError('housing_cent_principal');
  var rate = decimal(annualRate), vat = decimal(vatPercent);
  var vatDen = 100n * vat[1], vatNum = vatDen + vat[0];
  var numerator = rate[0] * vatNum, denominator = rate[1] * vat[1] * 120000n;
  var x = numerator, y = denominator;
  while (y) { var remainder = x % y; x = y; y = remainder; }
  if (x) { numerator /= x; denominator /= x; }
  var count = BigInt(term), ordinaryPayment;
  if (numerator) {
    var q = (denominator + numerator) ** count, p = denominator ** count;
    ordinaryPayment = rounded(financedCents * numerator * q, denominator * (q - p));
  } else ordinaryPayment = rounded(financedCents, count);
  var balance = financedCents, payments = 0n, interestTotal = 0n, rewardNetTotal = 0n, vatTotal = 0n;
  var rows = [];
  for (var month = 1; month <= term; month++) {
    var interest = rounded(balance * numerator, denominator);
    var principal;
    if (mode === 'diff') {
      principal = rounded(financedCents * BigInt(month), count) - rounded(financedCents * BigInt(month - 1), count);
    } else principal = ordinaryPayment > interest ? ordinaryPayment - interest : 0n;
    if (month === term || principal > balance) principal = balance;
    var payment = principal + interest;
    var rewardNet = rounded(interest * vatDen, vatNum), rewardVat = interest - rewardNet;
    balance -= principal;
    rows.push({month: month, payment: safe(payment) / 100, principal: safe(principal) / 100,
      interest: safe(interest) / 100, remaining: safe(balance) / 100,
      rewardNoVat: safe(rewardNet) / 100, rewardVat: safe(rewardVat) / 100,
      cents: {payment: safe(payment), principal: safe(principal), interest: safe(interest), remaining: safe(balance), rewardNoVat: safe(rewardNet), rewardVat: safe(rewardVat)}});
    payments += payment; interestTotal += interest; rewardNetTotal += rewardNet; vatTotal += rewardVat;
  }
  if (balance !== 0n) throw new RangeError('housing_cent_unclosed');
  return {mode: mode, rows: rows, price: safe(priceCents) / 100, advanceAmount: safe(advanceCents) / 100,
    buyoutCost: safe(buyoutCents) / 100, financedAmount: safe(financedCents) / 100,
    monthly: rows[0].payment, monthlyLast: rows[rows.length - 1].payment,
    installmentsTotal: safe(payments) / 100, interestTotal: safe(interestTotal) / 100,
    principalTotal: safe(financedCents) / 100, rewardNoVatTotal: safe(rewardNetTotal) / 100,
    rewardVatTotal: safe(vatTotal) / 100, total: safe(advanceCents + payments + buyoutCents) / 100,
    cents: {price: safe(priceCents), advance: safe(advanceCents), buyout: safe(buyoutCents), financed: safe(financedCents),
      installments: safe(payments), interest: safe(interestTotal), rewardNet: safe(rewardNetTotal), VAT: safe(vatTotal), total: safe(advanceCents + payments + buyoutCents)}};
}
