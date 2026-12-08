import exchange from '../data/exchange-rates.json' with { type: 'json' };
import imageOverrides from './image-overrides.json' with { type: 'json' };

export const source = 'https://findspreadsheet.com';
export const join = 'https://ootdbuy.com/register';
export const sampleId = '7846389692';
export const categoryNames = {
  shoes: 'Shoes', 'hoodies-sweaters': 'Hoodies & sweaters', 't-shirts': 'T-shirts',
  jackets: 'Jackets', 'pants-shorts': 'Pants & shorts', accessories: 'Accessories',
  headwear: 'Headwear', jersey: 'Jerseys', ShortSets: 'Short sets',
  electronics: 'Electronics', 'other-stuff': 'Other finds',
};
export const catalogPageSize = 42;
export const categorySlug = (key) => key === 'ShortSets' ? 'short-sets' : key;
export const productImage = (item) => imageOverrides[item.image] || item.image;
export const productPath = (id) => '/products/' + id + '/';
// USD uses Findspreadsheet’s storefront rate. Other currencies use ECB euro reference rates.
const mainCnyPerUsd = 7.26;
export const rateDate = '25 Nov 2026';
export const currencies = Object.keys(exchange.rates);

// The Findspreadsheet detail page is the authority for the displayed item price.
export function referencePrice(item) {
  return Number.isFinite(item.detailPrice) && item.detailPrice > 0 ? item.detailPrice : undefined;
}
const formatters = new Map();
export function price(yuan, currency = 'USD', language = 'en') {
  if (!Number.isFinite(yuan) || yuan <= 0 || !Object.hasOwn(exchange.rates, currency)) return 'Price unavailable';
  const key = language + ':' + currency;
  if (!formatters.has(key)) formatters.set(key, new Intl.NumberFormat(language === 'en' ? 'en-US' : language, {
    style: 'currency', currency, currencyDisplay: currency === 'USD' ? 'symbol' : 'code',
  }));
  const usd = yuan / mainCnyPerUsd;
  const amount = currency === 'USD'
    ? Number(usd.toFixed(2))
    : usd * exchange.rates[currency] / exchange.rates.USD;
  return formatters.get(key).format(amount);
}
export function buy(id) {
  if (!/^\d{8,15}$/.test(id)) throw new TypeError('Invalid Weidian product ID');
  return 'https://ootdbuy.com/goods/details?id=' + id + '&channel=weidian';
}
export const latest = (a, b) => b.date - a.date;
const sortPrice = (item, missing, getPrice) => getPrice(item) ?? missing;
export const formats = {
  latest,
  popular: (a, b) => b.views - a.views || latest(a, b),
  'price-low': (a, b, getPrice = referencePrice) => sortPrice(a, Infinity, getPrice) - sortPrice(b, Infinity, getPrice) || latest(a, b),
  'price-high': (a, b, getPrice = referencePrice) => sortPrice(b, -Infinity, getPrice) - sortPrice(a, -Infinity, getPrice) || latest(a, b),
};
export function selectProducts(products, { query = '', sort = 'latest', category = '', getPrice = referencePrice } = {}) {
  let search = query.trim();
  try {
    const url = new URL(search);
    if (/^(?:www\.)?(weidian\.com|ootdbuy\.com)$/i.test(url.hostname)) {
      search = url.searchParams.get('itemID') || (url.pathname === '/goods/details' && url.searchParams.get('id')) || search;
    }
  } catch {
    // Plain text and numeric IDs use the same matching below.
  }
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const compare = Object.hasOwn(formats, sort) ? formats[sort] : latest;
  return products.filter((item) => {
    if (category && item.category !== category) return false;
    const haystack = (item.name + ' ' + item.id + ' ' + item.path.replaceAll('-', ' ')).toLowerCase();
    return words.every((word) => haystack.includes(word));
  }).sort((a, b) => compare(a, b, getPrice));
}
