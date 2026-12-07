import data from './data.json';
import mainCatalog from '../public/main-catalog.json';

const currentPrices = new Map(mainCatalog.map(([id, , , price]) => [id, price]));
export const { agents } = data;
export const products = data.products.map(product => ({
  ...product,
  price: currentPrices.has(product.id) ? currentPrices.get(product.id) : null,
}));
export const categories = [
  ['shoes', 'Sneakers'], ['slides', 'Slides & Clogs'], ['shirts', 'T-Shirts'], ['hoodies', 'Hoodies'], ['jackets', 'Jackets'],
  ['pants', 'Pants'], ['underwear', 'Underwear'], ['accessories', 'Accessories'], ['electronics', 'Electronics'], ['jerseys', 'Jerseys'],
];
export const join = 'https://www.pikobuy.com/register?invitedCode=KPNJVF&inviteUserId=1109716';
export function purchase(item) {
  const url = new URL('https://www.pikobuy.com/product/detail');
  url.searchParams.set('productUrl', 'https://weidian.com/item.html?itemID=' + item);
  return url.href;
}
