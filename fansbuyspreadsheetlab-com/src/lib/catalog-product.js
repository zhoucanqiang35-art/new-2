import detailPrices from '../data/main-detail-prices.json';
import snapshot from '../data/preview-catalog.json';
import archivePaths from '../data/main-archive-paths.json';
import galleries from '../data/main-galleries.json';
import { findspreadsheet, purchase } from './fansbuy.js';
import { catalogProductAt, sourceImage } from './catalog-index.js';
export { catalogProducts, catalogProductAt } from './catalog-index.js';

const archiveIdByPath = new Map(Object.entries(archivePaths).map(([id, path]) => [path, id]));

export function catalogDetail(path) {
  const product = catalogProductAt(path);
  if (!product) return null;
  const { name, id, image, price } = product;
  const known = snapshot.details[path];
  const sameItem = known?.id === id;
  const gallery = (galleries[archiveIdByPath.get(path)] ?? []).map(sourceImage);
  return {
    name: sameItem ? known.name : name,
    id, buy: purchase(id), price: detailPrices[path] ?? price,
    images: [...new Set([image, ...gallery, ...(sameItem ? known.images : [])])],
    source: new URL(path, findspreadsheet).href
  };
}

export function imageProductCatalog(ids) {
  return Object.fromEntries(ids.flatMap(id => {
    const product = Object.hasOwn(archivePaths, id) ? catalogProductAt(archivePaths[id]) : null;
    if (!product) return [];
    const { path, name, image, price } = product;
    return [[id, { path, name, image, price }]];
  }));
}
