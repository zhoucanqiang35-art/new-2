import data from './data.json';
export const { products, agents } = data;
export const join = 'https://www.lolobuy.com/index?inviteCode=199df';
export const categories = [
  ['shoes', 'Sneakers'], ['hoodies', 'Hoodies'], ['t-shirts', 'T-Shirts'], ['jackets', 'Jackets'],
  ['pants', 'Pants'], ['bags', 'Accessories'], ['jerseys', 'Jerseys'], ['electronics', 'Electronics'],
];
export const itemPath = (id) => '/product/' + id + '/';
export const weidian = (id) => 'https://weidian.com/item.html?itemID=' + id;
export function buy(id) {
  const url = new URL('https://www.lolobuy.com/productDetail/1783404849631986');
  url.searchParams.set('url', weidian(id));
  return url.href;
}

export function manualOrder(id) {
  const url = new URL('https://www.lolobuy.com/manualOrder');
  url.searchParams.set('url', weidian(id));
  return url.href;
}
