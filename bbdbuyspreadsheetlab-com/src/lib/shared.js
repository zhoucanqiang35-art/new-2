import exchange from '../data/exchange-rates.json' with { type: 'json' };
import imageOverrides from './image-overrides.json' with { type: 'json' };

export const source = 'https://findspreadsheet.com';
export const join = 'https://www.bbdbuy.com/register?inviteCode=aslyp4';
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
export const productPath = (id) => '/product/weidian/' + id + '/';
// USD uses Findspreadsheet’s storefront rate. Other currencies use ECB euro reference rates.
const mainCnyPerUsd = 7.26;
export const rateDate = '25 Nov 2026';
export const currencies = Object.keys(exchange.rates);
const formatters = new Map();
export function price(yuan, currency = 'USD', language = 'en') {
  if (!Number.isFinite(yuan) || yuan <= 0 || !Object.hasOwn(exchange.rates, currency)) return 'Price unavailable';
  const key = language + ':' + currency;
  if (!formatters.has(key)) formatters.set(key, new Intl.NumberFormat(language === 'en' ? 'en-US' : language, {
    style: 'currency', currency, currencyDisplay: currency === 'USD' ? 'symbol' : 'code',
  }));
  const usd = yuan / mainCnyPerUsd;
  const amount = currency === 'USD' ? Number(usd.toFixed(2)) : usd * exchange.rates[currency] / exchange.rates.USD;
  return formatters.get(key).format(amount);
}
export function buy(id) {
  if (!/^\d{8,15}$/.test(id)) throw new TypeError('Invalid Weidian product ID');
  return 'https://www.bbdbuy.com/goods/WEIDIAN/' + id + '?from=search';
}
export const latest = (a, b) => b.date - a.date;
export const productPrice = (item) => item.detailPrice;
const sortPrice = (item, missing) => Number.isFinite(productPrice(item)) && productPrice(item) > 0 ? productPrice(item) : missing;
export const formats = {
  latest,
  popular: (a, b) => b.views - a.views || latest(a, b),
  'price-low': (a, b) => sortPrice(a, Infinity) - sortPrice(b, Infinity) || latest(a, b),
  'price-high': (a, b) => sortPrice(b, -Infinity) - sortPrice(a, -Infinity) || latest(a, b),
};
export function selectProducts(products, { query = '', sort = 'latest', category = '' } = {}) {
  let search = query.trim();
  try {
    const url = new URL(search);
    if (/^(?:www\.)?(weidian\.com|bbdbuy\.com|bbdbuyeu\.com)$/i.test(url.hostname)) {
      search = url.searchParams.get('itemID') || url.pathname.match(/^\/goods\/WEIDIAN\/(\d+)\/?$/i)?.[1] || search;
    }
  } catch {
    // Plain text and numeric IDs use the same matching below.
  }
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return products.filter((item) => {
    if (category && item.category !== category) return false;
    const haystack = (item.name + ' ' + item.id + ' ' + item.path.replaceAll('-', ' ')).toLowerCase();
    return words.every((word) => haystack.includes(word));
  }).sort(Object.hasOwn(formats, sort) ? formats[sort] : latest);
}
