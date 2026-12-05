import { load } from 'cheerio/slim';
import { usfansListing, weidianId } from './purchase-options.mjs';
import { origin, safeImage } from './source-images.mjs';
export { origin, safeImage };
export { categories } from './paging.mjs';
export function sourcePath(value) {
  return /^\/[a-z0-9-]+\/[a-z0-9_-]+-\d+\.html$/i.test(value ?? '') ? value : null;
}
export function parseList(html) {
  const $ = load(html);
  const products = $('.product-grid .product-card').toArray().map(el => {
    const node = $(el);
    const cart = node.find('[data-cart-url]').first();
    const raw = cart.attr('data-cart-url') ?? node.find('a.product-image').attr('href') ?? '';
    const path = sourcePath(raw.replace(origin, ''));
    const productId = cart.attr('data-cart-weidian');
    const title = cart.attr('data-cart-title') ?? node.find('.product-name').text().trim();
    const picture = node.find('a.product-image img').first();
    const image = safeImage(cart.attr('data-cart-image') ?? picture.attr('data-src') ?? picture.attr('src'));
    const price = (cart.attr('data-cart-price') ?? node.find('.product-price').text()).trim();
    const views = Number(node.find('.product-views span').first().text().trim()) || 0;
    return path && title && image ? { path, productId: /^\d{8,16}$/.test(productId ?? '') ? productId : null, title, image, price, views } : null;
  }).filter(Boolean);
  const links = $('.pagination a').toArray();
  const paging = Object.fromEntries(links.map(el => [$(el).text().trim().toLowerCase(), $(el).attr('href')]));
  const hasCatalog = $('.product-grid, .list-container, #searchForm').length > 0;
  if (!hasCatalog) throw new Error('Unexpected catalog response');
  return { products, prev: paging.pre ?? null, next: paging.next ?? null };
}
export function parseProduct(html) {
  const $ = load(html);
  const title = $('h1.product-title').first().text().trim();
  const info = $('.product-info').first();
  const cartId = weidianId(info.find('[data-cart-weidian]').first().attr('data-cart-weidian'));
  const sellerHref = info.find('a.weidian-btn').first().attr('href') || '';
  const sellerMatch = /^https:\/\/(?:www\.)?weidian\.com\/item\.html\?[^#]*?\bitemID=(\d{8,16})(?=[&#]|$)/i.exec(sellerHref);
  const item = $('.platform-list a[href^="https://usfans.com/product/"],.platform-list a[href^="https://www.usfans.com/product/"]').toArray()
    .map(node=>usfansListing($(node).attr('href'))).find(Boolean);
  const productId = item ? (item.channel==='3'?item.id:null) : cartId ?? weidianId(sellerMatch?.[1]);
  const price = $('.product-info .product-price').first().text().trim();
  const images = [...new Set($('.thumbnail img, .main-image img').toArray().map(el => safeImage($(el).attr('data-src') ?? $(el).attr('src'))).filter(Boolean))];
  return title && images.length ? { title, productId, price, images, purchase:item?.url } : null;
}
