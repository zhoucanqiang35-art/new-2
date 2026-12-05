import { formatPrice } from './preferences.mjs';
export async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.json();
}
let snapshot;
export function readSnapshot() {
  snapshot ??= fetchJson('/data/catalog.json').catch(error=>{snapshot=undefined;throw error;});
  return snapshot;
}
export const element = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};
export function makeCard(item) {
  const link = element('a','product-card');
  link.href='/product/?source='+encodeURIComponent(item.path);
  const image = element('img');
  image.src=item.image;
  image.alt='';
  image.loading='lazy';
  image.width=300;
  image.height=264;
  const copy = element('div','card-copy');
  copy.append(element('strong',null,item.title));
  if (item.price) {
    const price=element('span',null,formatPrice(item.price));
    price.dataset.priceCny=item.price;
    copy.append(price);
  }
  link.append(image,copy);
  return link;
}
