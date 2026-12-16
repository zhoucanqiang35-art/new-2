import {buyUrl,category,detail,formatPrice,imageUrl,legacyShortlistKey} from './site.mjs';
import {applyPreferences} from './preferences.mjs';
import {syncSaveButton} from './shortlist.mjs';
let request;
export function loadCatalog() {
  request ??= fetch('/catalog-data.json').then(response=>{
    if (!response.ok) throw new Error('Catalog unavailable');
    return response.json();
  });
  return request;
}
export function element(tag,text,className) {
  const node = document.createElement(tag);
  node.textContent = text ?? '';
  if (className) node.className = className;
  return node;
}
export function productCard(item,photo) {
  const card = element('article','','product-card');
  const link = element('a','','product-link');
  link.href = detail(item);
  const image = element('img');
  image.src = imageUrl(photo || item.thumb || item.image);
  image.alt = '';
  image.loading = 'lazy';
  const info = element('div','','product-info');
  const title = element('strong',item.title);
  title.dataset.t = '';
  title.dataset.product = item.path;
  title.dataset.productCategory = category(item.category);
  const price = element('span',formatPrice(item.price),'price');
  price.dataset.cnyPrice = item.price ?? '';
  info.append(title,price);
  link.append(image,info);
  const save = element('button','','save-item');
  save.type = 'button';
  save.dataset.saveItem = item.path;
  const legacyKey = legacyShortlistKey(item);
  if (legacyKey) save.dataset.legacySaveItem = legacyKey;
  syncSaveButton(save);
  const buy = element('a','Buy on PikoBuy','card-buy');
  buy.href = buyUrl(item);
  buy.target = '_blank';
  buy.rel = 'sponsored noopener';
  buy.dataset.t = '';
  card.append(link,save,buy);
  return card;
}
export function renderCards(container,items) {
  container.replaceChildren(...items.map(item=>productCard(item)));
  applyPreferences(container);
}
