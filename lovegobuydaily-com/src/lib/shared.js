import {originalBrand} from './brand-locale.js';
import {qcId} from './qc-id.js';
import {isOutfitQuery,outfitIds} from '../data/outfits.js';
import exchange from '../data/exchange-rates.json' with { type: 'json' };


export const source = 'https://findspreadsheet.com';
export const join = 'https://www.lovegobuy.com/?invite_code=HR595U';
export const sampleId = '7708809364';
export const inCategory=(item,key)=>!key || (key==='fitness' ? /fitness|compression|training shirt|yoga|quick.dry/i.test(item.name) : item.category===key)
export const categoryNames = {
  fitness:'Fitness Stuff',
  shoes: 'Shoes', 'hoodies-sweaters': 'Hoodies & sweaters', 't-shirts': 'T-shirts',
  jackets: 'Jackets', 'pants-shorts': 'Pants & shorts', accessories: 'Accessories',
  headwear: 'Headwear', jersey: 'Jerseys', ShortSets: 'Matching Sets',
  electronics: 'Electronics', 'other-stuff': 'Other finds',
};
export const catalogPageSize = 42;
export const categorySlug = (key) => key === 'ShortSets' ? 'short-sets' : key;
export const productImage = (item) => item.image;
export const productPath = (id) => '/products/' + id + '/';
// USD uses Findspreadsheet’s storefront rate. Other currencies use ECB euro reference rates.
import mainCnyPerUsd from '../data/store-rate.json' with {type:'json'}
export const listUSD=cny=>Number((cny/mainCnyPerUsd).toFixed(2))
export const under30 = item => item.price > 0 && Number((item.price / mainCnyPerUsd).toFixed(2)) < 30;
export const rateDate = '25 Nov 2026';
export const currencies = Object.keys(exchange.rates);
const formatters = new Map();
export function price(yuan, currency = 'USD', language = 'en', usd) {
  if (!Number.isFinite(yuan) || yuan <= 0 || !Object.hasOwn(exchange.rates, currency)) return 'Price unavailable';
  const key = language + ':' + currency;
  if (!formatters.has(key)) formatters.set(key, new Intl.NumberFormat(language === 'en' ? 'en-US' : language, {
    style: 'currency', currency, currencyDisplay: currency === 'USD' ? 'symbol' : 'code',
  }));
  const amount = currency === 'USD'
    ? usd ?? Number((yuan / mainCnyPerUsd).toFixed(2))
    : yuan * exchange.rates[currency] / exchange.rates.CNY;
  return formatters.get(key).format(amount);
}
export function outfitTotal(rows,currency='USD',language='en'){
  const fmt=new Intl.NumberFormat(language==='en'?'en-US':language,{style:'currency',currency,currencyDisplay:currency==='USD'?'symbol':'code'});
  const factor=10**fmt.resolvedOptions().maximumFractionDigits;
  const sum=rows.reduce((total,row)=>{
    const amount=currency==='USD' ? Number(row.usd)||Number((row.priceCny/mainCnyPerUsd).toFixed(2)) : row.priceCny*exchange.rates[currency]/exchange.rates.CNY;
    return total+Math.round((amount+1e-10)*factor);
  },0);
  return (rows.every(r=>r.current==='yes')?'':'≈ ')+fmt.format(sum/factor);
}
export function buy(id) {
  if (!/^\d{8,15}$/.test(id)) throw new TypeError('Invalid Weidian product ID');
  return 'https://www.lovegobuy.com/product?id=' + id + '&shop_type=weidian';
}
export const latest = (a, b) => b.date - a.date;
const sortPrice = (item, missing) => item.currentUsd ?? (item.price ? listUSD(item.price) : missing);
export const formats = {
  'qc-count': (a,b) => (b.qcCount || 0) - (a.qcCount || 0) || latest(a,b),
  latest,
  popular: (a, b) => b.views - a.views || latest(a, b),
  'price-low': (a, b) => sortPrice(a, Infinity) - sortPrice(b, Infinity) || latest(a, b),
  'price-high': (a, b) => sortPrice(b, -Infinity) - sortPrice(a, -Infinity) || latest(a, b),
};
export function selectProducts(products, { query = '', sort = 'latest', category = '', localizedName } = {}) {
  const id = qcId(query);
  if (id) return products.filter(item => item.id === id && inCategory(item,category));
  let search = query.trim();
  if (/^https?:\/\//i.test(search)) return [];
  const original=search.toLowerCase()
  search=originalBrand(search)
  const looks = isOutfitQuery(search);
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return products.filter((item) => {
    if (!inCategory(item,category)) return false;
    if (looks) return outfitIds.has(item.id);
    if (item.brands?.some(b=>b.toLowerCase()===search.toLowerCase())) return true;
    // Keep the source URL intact, but search by the corrected local category.
    const searchPath = '/' + categorySlug(item.category) + '/' + item.path.split('/').pop();
    const haystack = (item.name + ' ' + item.id + ' ' + searchPath.replaceAll('-', ' ')).toLowerCase();
    const matches = (value) => words.every((word) => value.includes(word));
    if (matches(haystack)) return true;
    if (!localizedName) return false;
    const translated = localizedName(item).toLowerCase();
    if(original!==search.toLowerCase()&&translated.includes(original))return true;
    return matches(haystack + ' ' + translated + ' ' + translated.replace(/\s/g, ''));
  }).sort(Object.hasOwn(formats, sort) ? formats[sort] : latest);
}
