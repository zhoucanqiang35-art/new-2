const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function formatMoney(value) {
  if (!Number.isFinite(value)) return 'Price on iTaoBuy';
  return usd.format(value);
}
