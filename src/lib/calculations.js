export function pipSize(pair) {
  return pair.includes('JPY') ? 0.01 : 0.0001;
}
export function quoteCurrency(pair) { return pair.split('/')[1]; }
export function formatNumber(n, decimals=2) {
  if (!Number.isFinite(Number(n))) return '0.00';
  return Number(n).toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}
export function calculatePipValue(pair, lotSize=1, accountCurrency='USD', rates={}) {
  const units = 100000 * lotSize;
  const pip = pipSize(pair);
  const price = rates[pair] || 1;
  const pipValueInQuote = (pip / price) * units;
  const quote = quoteCurrency(pair);
  if (accountCurrency === quote) {
    return { value: pipValueInQuote, formatted: `${quote} ${formatNumber(pipValueInQuote,2)}`, referencePrice: price };
  }
  const direct = `${quote}/${accountCurrency}`;
  const inverse = `${accountCurrency}/${quote}`;
  if (rates[direct]) {
    const converted = pipValueInQuote * rates[direct];
    return { value: converted, formatted: `${accountCurrency} ${formatNumber(converted,2)}`, referencePrice: price };
  }
  if (rates[inverse]) {
    const converted = pipValueInQuote / rates[inverse];
    return { value: converted, formatted: `${accountCurrency} ${formatNumber(converted,2)}`, referencePrice: price };
  }
  return { value: pipValueInQuote, formatted: `${quote} ${formatNumber(pipValueInQuote,2)}`, referencePrice: price };
}
export function pipsToPriceDelta(pair, pips) { return pips * pipSize(pair); }
export function convertPropToReal(propPrice, spread, direction='Buy') {
  if (direction === 'Buy') return Number(propPrice) + Number(spread);
  return Number(propPrice) - Number(spread);
}
export function computePLFromPips(pips, pipValuePerPip, lotSize=1, commission=0) {
  const value = pips * pipValuePerPip * lotSize;
  const after = value - commission;
  return { raw: value, after: after, formattedRaw: formatNumber(value,2), formattedAfter: formatNumber(after,2) };
}
