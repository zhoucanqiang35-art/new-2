const OOPBUY_INVITE_CODE = 'VH4XVEESR';

export function weidianItemUrl(itemId) {
  if (!/^\d{5,20}$/.test(String(itemId))) return '';
  return `https://weidian.com/item.html?itemID=${itemId}`;
}

export function oopbuyProductUrl(itemId) {
  const sourceUrl = weidianItemUrl(itemId);
  if (!sourceUrl) return '';

  const url = new URL(`/product/weidian/${itemId}`, 'https://oopbuy.com');
  // Match OopBuy's shared product links, which encode the seller URL twice.
  url.searchParams.set('originKeywordUrl', encodeURIComponent(sourceUrl));
  url.searchParams.set('module_id', '6');
  url.searchParams.set('inviteCode', OOPBUY_INVITE_CODE);
  return url.href;
}

export function findSpreadsheetProductUrl(sourcePath) {
  if (!sourcePath) return '';
  try {
    const url = new URL(sourcePath, 'https://findspreadsheet.com');
    return url.origin === 'https://findspreadsheet.com' && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}
