import sourceCatalog from '../data/main-catalog.json';
import { findspreadsheet } from './fansbuy.js';

export const sourceImage = (path) => new URL(path, findspreadsheet).href;
export const catalogProducts = sourceCatalog.map(([path, name, id, cover, price, date, views]) => ({
  path, name, id, image: sourceImage(cover), price, date, views
}));

const byPath = new Map(catalogProducts.map(product => [product.path, product]));

export function catalogProductAt(path) {
  return byPath.get(path);
}
