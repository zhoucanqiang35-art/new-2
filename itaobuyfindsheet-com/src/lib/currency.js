import reference from '../data/currency-rates.json';

export const { rates, asOf, source } = reference;
const formatters = new Map();
// Use the same USD catalog estimate as the other FindSpreadsheet sites.
const cnyPerUsd = 7.26;

export function selectedCurrency() {
  if (typeof document === 'undefined') return 'USD';
  return document.documentElement.dataset.currency || 'USD';
}

export function formatMoney(value, code = selectedCurrency()) {
  if (value === null || !Number.isFinite(value)) return 'Price on iTaoBuy';
  const currency = Object.hasOwn(rates, code) ? code : 'USD';
  if (!formatters.has(currency)) {
    formatters.set(currency, new Intl.NumberFormat('en-US', { style: 'currency', currency }));
  }
  const converted = currency === 'USD' ? value / cnyPerUsd : value * rates[currency] / rates.CNY;
  return formatters.get(currency).format(converted);
}
