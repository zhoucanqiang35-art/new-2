import products from '../../public/catalog.json';
import fx from '../../public/fx.json';

export const categories = [
 ['shoes', 'Shoes & sneakers'], ['hoodies-sweaters', 'Hoodies'], ['t-shirts', 'T-shirts'],
 ['jackets', 'Jackets'], ['pants-shorts', 'Pants & shorts'], ['accessories', 'Accessories'],
 ['jersey', 'Jerseys'], ['headwear', 'Headwear'], ['ShortSets', 'Short sets'],
 ['electronics', 'Electronics'], ['other-stuff', 'Other finds']
];

export const register = 'https://loongbuy.com/register?code=BH6480';
export const detail = product => '/products/' + product.id + '/';
export const categoryLabel = id => categories.find(([slug]) => id === slug)?.[1] ?? 'Other finds';
export const displayPrice = value => Number.isFinite(Number(value)) && value !== '' && value != null
 ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number((Number(value) / fx.findspreadsheetCnyPerUsd).toFixed(2)))
 : 'Price unavailable';

export function buy(product) {
 const source = new URL('https://weidian.com/item.html');
 source.searchParams.set('itemID', product.weidianId);
 if (product.weidianId === '7846319024') source.searchParams.set('spider_token', '40e8');
 const link = new URL('https://loongbuy.com/product-details');
 link.searchParams.set('url', source.href);
 return link.href;
}

export { products };
