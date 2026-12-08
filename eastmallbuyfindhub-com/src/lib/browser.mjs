import qcPhotos from './qc-preview.json';
import {isShopItem} from './landing-paths.mjs';
import {categoryLabel, productImage, productUrl, purchaseUrl, sourceOrigin} from './catalog.mjs';
import {priceFor, shoppingOptions} from './shopping.mjs';

export async function readJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Data unavailable');
  return response.json();
}

let catalogData;
export function readCatalog() {
  catalogData ??= readJson('/data/catalog.json')
    .then((items) => items.filter((item) => isShopItem(item.weidianId)))
    .catch((error) => { catalogData = undefined; throw error; });
  return catalogData;
}

export function element(tag, properties = {}, children = []) {
  const node = Object.assign(document.createElement(tag), properties);
  node.append(...children);
  return node;
}

export function referencePrice(amount, id) {
  const text = priceFor(amount, shoppingOptions().currency);
  if (!text) return null;
  const price = element('strong', {textContent: text, className: 'reference-price'});
  price.dataset.referencePrice = amount;
  price.dataset.mainWeidianId = id;
  return price;
}

export function card(product, matchedPhoto) {
  const primary = productImage(product);
  const price = referencePrice(product.price, product.weidianId);
  const image = element('img', {src: matchedPhoto || primary, alt: product.name, loading: 'lazy', width: 350, height: 280});
  image.dataset.productName = product.weidianId;
  const name = element('strong', {textContent: product.name});
  name.dataset.productName = product.weidianId;
  if (matchedPhoto && matchedPhoto !== primary) image.addEventListener('error', () => { image.src = primary; }, {once: true});
  return element('a', {href: productUrl(product.weidianId), className: 'product-card'}, [
    element('div', {className: 'product-pic'}, [image]),
    element('div', {className: 'product-info'}, [
      element('small', {textContent: categoryLabel(product.category)}),
      name,
      ...(price ? [price] : []),
    ]),
  ]);
}

export function external(text, href, className = '') {
  return element('a', {textContent: text, href, target: '_blank', rel: 'noopener', className});
}

let qcData;
async function readSavedQc(id) {
  qcData ??= readJson('/data/qc.json').catch((error) => { qcData = undefined; throw error; });
  return (await qcData)[id];
}

export async function showQc(target, id, signal) {
  target.textContent = 'Checking warehouse QC…';
  target.setAttribute('aria-busy', 'true');
  try {
    const saved = await readSavedQc(id).catch(() => undefined);
    if (signal.aborted) return;
    const photos = qcPhotos[id] ?? [];
    const heading = photos.length ? 'Warehouse QC photos' :
      saved?.status === 'pending' ? 'QC check pending in the saved record' :
      'No saved warehouse QC photos for this item';
    const children = [
      element('p', {}, [element('strong', {textContent: heading})]),
      element('p', {textContent: photos.length
        ? 'Archived warehouse QC photos from the Findspreadsheet collection.'
        : 'Check the purchase listing or your EastMallBuy order for current warehouse photos.'}),
    ];
    if (photos.length) {
      children.push(element('div', {className: 'qc-grid'}, photos.map((photo, index) => {
        const label = 'Warehouse QC photo ' + (index + 1);
        const link = external('', photo);
        link.append(element('img', {src: photo, alt: label, loading: 'lazy', decoding: 'async', width: 240, height: 240}));
        return link;
      })));
    }
    const product = (await readCatalog().catch(() => [])).find((item) => item.weidianId === id);
    if (signal.aborted) return;
    children.push(element('div', {className: 'actions'}, [
      ...(product ? [external('Check the listing on Findspreadsheet', new URL(product.sourcePath, sourceOrigin).href, 'button outline')] : []),
      element('a', {textContent: 'View product details', className: 'button outline', href: productUrl(id)}),
      external('Open on EastMallBuy', purchaseUrl(id), 'button outline'),
    ]));
    target.replaceChildren(...children);
  } finally {
    if (!signal.aborted) target.removeAttribute('aria-busy');
  }
}
