export { formatMoney as formatPrice, formatCatalogEstimate } from './currency.js';
import featured from '../data/featured.json';

export const registrationUrl = 'https://itaobuy.allapp.link/db7krg90b4mnp0vmfdv0';
export const { categories, highlights, total, qcCount } = featured;
export const number = new Intl.NumberFormat('en-US');
export function sourceUrl(product) {
  if (product.originalUrl) return product.originalUrl;
  const parameters = new URLSearchParams({ itemID: product.id });
  if (product.id === '7846358424') parameters.set('spider_token', '7327');
  return 'https://weidian.com/item.html?' + parameters;
}
export const buyUrl = (product) => 'https://www.itaobuy.com/product-detail?' + new URLSearchParams({ url: sourceUrl(product) });
export const productPath = (product) => '/products/' + product.id + '/';
