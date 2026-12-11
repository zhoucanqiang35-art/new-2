import records from '../data/catalog.json';
import indexableRecords from '../data/indexable-records.json';
import {categoryName, catalogPhotoUrl, searchProducts, sourceSite} from './search-catalog.js';
import productOptions from '../data/product-options.json';
import agentPlatforms from '../data/agent-platforms.json';

const byRecordId = new Map(searchProducts.map(item => [item.id, item]));
export const additionalProducts = Object.entries(indexableRecords).map(([id, marketId]) => {
  const item = byRecordId.get(id);
  if (!item?.photo || !/^\d{9,12}$/.test(marketId) || item.marketId !== marketId || !(item.price > 0)) {
    throw new Error('Invalid PonyBuy catalog record: ' + id);
  }
  const image = catalogPhotoUrl(item.photo);
  return {
    id: item.marketId,
    source: 'weidian',
    title: item.title,
    category: categoryName(item.category),
    categorySlug: item.category,
    image,
    images: [image],
    priceCny: item.price,
    views: item.views,
    publishedAt: new Date(item.date * 1000).toISOString(),
    detailUrl: new URL(item.path, sourceSite).href,
    sourceUrl: 'https://weidian.com/item.html?itemID=' + item.marketId,
  };
});
export const catalog = [...records, ...additionalProducts];
export const platformGuide = 'https://findspreadsheet.com/ponybuy/';
export const mainCatalog = 'https://findspreadsheet.com/AllProducts/';
export const ponySignup = 'https://m.ponybuy.com/?inviteCode=34341bc49a';
export const ponySample = purchaseUrl({ source: 'weidian', id: '7871821866' });

const orderedCategories = ['shoes', 't-shirts', 'jackets', 'hoodies', 'hoodies-sweaters', 'accessories', 'jersey', 'electronics'];

export const categories = [...new Map(catalog.map((item) => [item.categorySlug, item.category])).entries()]
  .sort(([first], [second]) => {
    const rank = (name) => orderedCategories.includes(name) ? orderedCategories.indexOf(name) : orderedCategories.length;
    return rank(first) - rank(second) || first.localeCompare(second);
  });

export function productPath(item) {
  return '/product/' + item.source + '-' + item.id + '/';
}

const emptyProduct = { gallery: [], groups: [] };

export function getProductData(item) {
  return productOptions[item.id] ?? (item.priceCny ? {...emptyProduct, priceCny: item.priceCny} : emptyProduct);
}

export function getAgentLinks(item) {
  if (item.source !== 'weidian' || !/^\d{8,20}$/.test(item.id)) return undefined;
  return agentPlatforms.map(({ name, key, href }) => ({ name, key, url: href.replaceAll('{id}', item.id) }));
}

export function purchaseUrl(item) {
  if (item.source !== 'weidian') return undefined;
  const params = new URLSearchParams({ id: item.id, platform_id: '3' });
  return 'https://m.ponybuy.com/pages/products/details?' + params;
}
