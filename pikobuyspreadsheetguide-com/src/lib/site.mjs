import exchange from './rates.json';

export const origin = 'https://findspreadsheet.com';
export const register = 'https://www.pikobuy.com/register?invitedCode=KPNJVF&inviteUserId=1109716';
export const categories = [
  ['shoes', 'Shoes', '4374'], ['hoodies-sweaters', 'Hoodies', '5557'],
  ['t-shirts', 'T-shirts', '4886'], ['jackets', 'Jackets', '6180'],
  ['pants-shorts', 'Pants & shorts', ''], ['headwear', 'Headwear', '8891'],
  ['accessories', 'Accessories', '7735'], ['jersey', 'Jerseys', '7607'],
  ['electronics', 'Electronics', '8676'], ['other-stuff', 'Other finds', '5664'],
  ['ShortSets', 'Short sets', '6757'],
];
export const featuredPaths = [
  '/t-shirts/dt-cotton-flower-plaid-short-sleeve-shirt-6822.html',
  '/shoes/n-06-running-shoes-4515.html',
  '/hoodies-sweaters/full-zip-hoodie-and-jogger-pants-set-8613.html',
  '/accessories/embossed-crossbody-bag-and-pouch-set-7950.html',
  '/electronics/over-ear-headphones-p9-8700.html',
  '/headwear/flame-pattern-knit-beanie-8936.html',
  '/jersey/football-training-top-and-trousers-set-6101-8358.html',
  '/t-shirts/palm-angels-flame-graphic-t-shirt-5624.html',
  '/shoes/knit-leather-running-shoes-4478.html',
  '/jackets/fur-trimmed-fleece-lined-parka-6322.html',
  '/pants-shorts/distressed-jeans-collection-wm57-wm96-8653.html',
  '/electronics/wireless-earbuds-with-charging-case-8707.html',
  '/headwear/check-pattern-baseball-cap-8944.html',
  '/ShortSets/floral-shirt-and-shorts-set-04-70-8395.html',
  '/t-shirts/vetements-hello-graphic-t-shirt-5615.html',
  '/shoes/retro-1-high-top-sneakers-4423.html',
  '/hoodies-sweaters/graphic-hoodie-and-jacket-collection-8644.html',
  '/accessories/men-s-monogram-crossbody-bag-10010-7967.html',
  '/electronics/over-ear-headphones-p9-pro-max-8695.html',
  '/headwear/cartoon-patch-flat-brim-cap-8931.html',
  '/ShortSets/textured-polo-shirt-and-shorts-set-dx16-8363.html',
  '/t-shirts/denim-cotton-flower-print-t-shirt-6818.html',
  '/shoes/retro-5-basketball-shoes-collection-2-4487.html',
  '/jackets/hooded-outdoor-windbreaker-6202.html',
  '/pants-shorts/artwork-print-jeans-206a8-2c-8637.html',
  '/accessories/charm-keychain-159-tri-8819.html',
  '/electronics/wireless-earbuds-with-charging-case-8703.html',
  '/jersey/half-zip-football-training-top-and-trousers-set-8270.html',
];
export const itemKey = item => item.path.match(/-(\d+)\.html$/)?.[1] ?? item.path;
export const legacyShortlistKey = item => item.routeHint ? undefined : itemKey(item);
export const imageUrl = url => url?.startsWith('/uploads/') ? origin + url : url || '/assets/pikobuy-icon.png';
export const detail = item => {
  const params = new URLSearchParams({item:itemKey(item)});
  if(item.routeHint) params.set('source',item.path);
  return '/product/?'+params;
};
export const category = slug => categories.find(([key]) => key === slug)?.[1] ?? 'Other finds';
export const currencies = Object.keys(exchange.rates).sort();
export const rateDate = exchange.date;

export function formatPrice(price, currency = 'USD', locale = 'en') {
  if (price == null || price === '') return '—';
  const rate = currency === 'USD' ? 1 / 7.26 : exchange.rates[currency];
  return new Intl.NumberFormat(locale, {style: 'currency', currency, currencyDisplay: 'code'}).format(Number(price) * rate);
}

export function buyUrl(item) {
  const url = new URL('/product/detail', 'https://www.pikobuy.com');
  url.searchParams.set('productUrl', 'https://weidian.com/item.html?itemID=' + item.id);
  return url.href;
}
