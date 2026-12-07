import { catalogProducts } from './catalog-index.js';
import { weidianId } from './fansbuy.js';
import { languages } from './locale.js';
import { translateProduct } from './product-copy.js';

const catalogProduct = ({path, name, image, price}) => ({path, name, image, price});
const orders = {
  latest: (a,b) => b.date - a.date,
  popular: (a,b) => b.views - a.views,
  'price-low': (a,b) => Number(a.price) - Number(b.price),
  'price-high': (a,b) => Number(b.price) - Number(a.price)
};
const pageSize = 24;

export function browseCatalog(parameters) {
  const query = (parameters.get('q') ?? '').trim();
  const fold = text => text.normalize('NFKC').toLowerCase();
  const address = URL.canParse(query) ? new URL(query) : null;
  const linked = address && ['http:', 'https:'].includes(address.protocol) && /(^|\.)weidian\.com$/i.test(address.hostname)
    ? address.searchParams.get('itemID') ?? address.searchParams.get('itemId')
    : null;
  const exactId = [linked, query].find(value => weidianId.test(value ?? ''));
  const terms = fold(query.slice(0, 120)).split(/\s+/).filter(Boolean);
  const category = parameters.get('category');
  const sort = parameters.get('sort');
  const requestedLanguage = parameters.get('lang');
  const language = Object.hasOwn(languages, requestedLanguage) ? requestedLanguage : 'en';
  const requestedPage = Number(parameters.get('page') ?? '1');
  const matches = catalogProducts.filter(product => {
    if (category && !product.path.startsWith('/' + category + '/')) return false;
    if (exactId) return String(product.id) === exactId;
    if (!terms.length) return true;

    const title = fold(product.name);
    if (terms.every(term => title.includes(term))) return true;
    if (language === 'en') return false;
    const localized = fold(translateProduct(product.name, language, product.path));
    return terms.every(term => title.includes(term) || localized.includes(term));
  });
  if (Object.hasOwn(orders, sort)) matches.sort(orders[sort]);
  const lastPage = Math.max(1, Math.ceil(matches.length / pageSize));
  const page = Number.isInteger(requestedPage) && requestedPage >= 1 ? Math.min(lastPage, requestedPage) : 1;
  const products = matches.slice((page - 1) * pageSize, page * pageSize).map(catalogProduct);
  return { products, page, hasNext: page * pageSize < matches.length, total: matches.length };
}

export function catalogResponse(parameters) {
  return Response.json(browseCatalog(parameters));
}
