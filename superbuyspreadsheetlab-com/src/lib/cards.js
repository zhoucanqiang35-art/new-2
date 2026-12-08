import { categories, productPath, formatPrice, productUsd } from './catalog.js';

export function makeElement(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content) element.textContent = content;
  return element;
}

function card(item) {
  const name = item.name.trim();
  const href = productPath(item.id);
  const article = makeElement('article', 'product-card');
  article.dataset.refreshPrice = item.id;
  article.dataset.pricePath = item.path;
  const thumb = makeElement('a', 'product-image');
  thumb.href = href;
  const picture = new Image(300, 300);
  picture.alt = name;
  picture.dataset.itemName = name;
  picture.loading = 'lazy';
  picture.decoding = 'async';
  picture.src = item.image;
  thumb.append(picture);
  const text = makeElement('div', 'product-text');
  const title = makeElement('a', 'product-name', name);
  title.href = href;
  title.dataset.itemName = name;
  const usd = productUsd(item);
  const price = makeElement('div', 'product-price', formatPrice(usd));
  price.dataset.priceUsd = usd ?? '';
  if (item.detailPrice > 0) price.dataset.priceCny = item.detailPrice;
  const note = makeElement('small', 'price-note', 'Last saved price');
  note.dataset.priceNote = '';
  note.hidden = !usd;
  text.append(
    makeElement('span', 'product-category', categories[item.category] ?? 'Findspreadsheet'),
    title,
    price,
    note,
  );
  article.append(thumb, text);
  return article;
}

export function showCards(container, items) {
  container.replaceChildren(...items.map(card));
}

let catalogRequest;
export function loadCatalog() {
  catalogRequest ??= fetch('/data/catalog.json').then((response) => {
    if (!response.ok) throw new Error('Catalog unavailable');
    return response.json();
  }).catch((error) => {
    catalogRequest = undefined;
    throw error;
  });
  return catalogRequest;
}
