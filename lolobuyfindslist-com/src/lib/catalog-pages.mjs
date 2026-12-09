import catalog from '../../public/data/catalog.json';
import {catalogPageSize, categoryPath, categorySlug, collectionPagePath} from './catalog.mjs';
import {categoryEntries} from './categories.mjs';
import {buyerCategories, categoryProducts} from './buyer-catalog.mjs';

export const directoryPath = '/spreadsheet/';
export const listings = catalog.filter(({weidianId}) => /^\d+$/.test(weidianId ?? ''));
export const numberOfPages = (products) => Math.ceil(products.length / catalogPageSize);
export const collectionItems = (products, page) =>
  products.slice((page - 1) * catalogPageSize, page * catalogPageSize);

export const collections = categoryEntries.map(({key, name}) => {
  const editorial = buyerCategories[key];
  const selected = editorial ? categoryProducts(key, editorial.selectedIds) : [];
  const selectedIds = new Set(selected.map(({weidianId}) => weidianId));
  const items = [...selected, ...listings.filter((item) =>
    item.category === key && !selectedIds.has(item.weidianId))];
  return {key, name, slug: categorySlug(key), path: categoryPath(key), editorial, items};
});

export const followingPages = (products) =>
  Array.from({length: Math.max(0, numberOfPages(products) - 1)}, (_, i) => i + 2);

export const collectionPaths = [
  ...followingPages(listings).map((page) => collectionPagePath(directoryPath, page)),
  ...collections.flatMap(({items, path}) => [
    path, ...followingPages(items).map((page) => collectionPagePath(path, page)),
  ]),
];
