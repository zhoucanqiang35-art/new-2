import exchange from '../data/exchange-rates.json' with { type: 'json' };
import imageOverrides from './image-overrides.json' with { type: 'json' };

export const source = 'https://findspreadsheet.com';
export const join = 'https://orientdig.com/register?ref=100249252';
export const sampleId = '7321418559';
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
const formatters = new Map();
export function price(yuan, currency = 'USD', language = 'en') {
  if (!Number.isFinite(yuan) || yuan <= 0 || !Object.hasOwn(exchange.rates, currency)) return 'Price unavailable';
  const key = language + ':' + currency;
  if (!formatters.has(key)) formatters.set(key, new Intl.NumberFormat(language === 'en' ? 'en-US' : language, {
    style: 'currency', currency, currencyDisplay: currency === 'USD' ? 'symbol' : 'code',
  }));
  const amount = currency === 'USD'
    ? Number((yuan / mainCnyPerUsd).toFixed(2))
    : yuan * exchange.rates[currency] / exchange.rates.CNY;
  return formatters.get(key).format(amount);
}
export function buy(id) {
  if (!/^\d{8,15}$/.test(id)) throw new TypeError('Invalid Weidian product ID');
  return 'https://orientdig.com/product/?shop_type=weidian&id=' + id + '&ref=100114240';
}
export const latest = (a, b) => b.date - a.date;
export const savedMainPrice = (item) => item.detailPrice ?? item.price;
const sortPrice = (item, missing, readPrice) => readPrice(item) ?? missing;
export const formats = {
  latest,
  popular: (a, b) => b.views - a.views || latest(a, b),
  'price-low': (a, b, readPrice) => sortPrice(a, Infinity, readPrice) - sortPrice(b, Infinity, readPrice) || latest(a, b),
  'price-high': (a, b, readPrice) => sortPrice(b, -Infinity, readPrice) - sortPrice(a, -Infinity, readPrice) || latest(a, b),
};
function listingIdFromUrl(input) {
  try {
    const url = new URL(input);
    if (url.protocol === 'https:' || url.protocol === 'http:') {
      if (/^(?:www\.)?weidian\.com$/i.test(url.hostname)) return url.searchParams.get('itemID');
      if (/^(?:www\.)?orientdig\.com$/i.test(url.hostname)) return url.searchParams.get('id');
    }
  } catch {
    return null;
  }
  return null;
}
export function weidianId(input) {
  const text = input.trim();
  const id = listingIdFromUrl(text) ?? text;
  return /^\d{8,15}$/.test(id) ? id : null;
}
export function selectProducts(products, { query = '', sort = 'latest', category = '', readPrice = savedMainPrice } = {}) {
  const input = query.trim();
  const search = listingIdFromUrl(input) || input;
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return products.filter((item) => {
    if (category && item.category !== category) return false;
    const haystack = (item.name + ' ' + item.id + ' ' + item.path.replaceAll('-', ' ')).toLowerCase();
    return words.every((word) => haystack.includes(word));
  }).sort((a, b) => (Object.hasOwn(formats, sort) ? formats[sort] : latest)(a, b, readPrice));
}
