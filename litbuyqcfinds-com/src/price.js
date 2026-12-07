// Match Findspreadsheet's catalog display, which converts stored yuan at 7.26.
const YUAN_PER_DOLLAR = 7.26;

export function formatCatalogPrice(yuan) {
  if (!Number.isFinite(yuan)) return '—';
  return '$' + (yuan / YUAN_PER_DOLLAR).toFixed(2);
}
