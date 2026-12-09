const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function formatMoney(value) {
  if (!Number.isFinite(value)) return 'Price on iTaoBuy';
  return usd.format(value);
}

export const checkedRate = 5.6511;
export const checkedPrices = new Map([
  ['7866625981', 368],
  ['7857237924', 210],
  ['7851499668', 670],
]);

export function positiveAmount(value) {
  const number = typeof value === 'string' || typeof value === 'number' ? Number(value) : NaN;
  return Number.isFinite(number) && number > 0 ? number : null;
}

function decimalParts(value) {
  const [whole, fraction = ''] = String(value).split('.');
  if (!/^\d+$/.test(whole) || !/^\d*$/.test(fraction)) return null;
  return [BigInt(whole + fraction), 10n ** BigInt(fraction.length)];
}

export function officialUsdAmount(yuan, rate) {
  if (positiveAmount(yuan) === null || positiveAmount(rate) === null) return null;
  const amount = decimalParts(yuan);
  const ratio = decimalParts(rate);
  if (!amount || !ratio) return null;
  const numerator = amount[0] * ratio[1] * 100n;
  const denominator = amount[1] * ratio[0];
  // iTaoBuy rounds half up to two decimal places.
  return Number((2n * numerator + denominator) / (2n * denominator)) / 100;
}

export function formatCatalogEstimate(yuan, itemId, rate = checkedRate) {
  const amount = officialUsdAmount(checkedPrices.get(itemId) ?? yuan, rate);
  return amount === null ? formatMoney(null) : '≈ ' + formatMoney(amount);
}
