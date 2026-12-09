import {storeCatalog} from './store-catalog.mjs';
import {categoryLanding, categoryOrder, categorySlug} from './landing-paths.mjs';

const firstPageSize = 12;
const pageSize = 48;
const listings = new Map(categoryOrder.map(category => [categorySlug(category), storeCatalog.filter(item => item.category === category)]));
const categoryKey = category => categorySlug(category);
export const categoryPageCount = category => 1 + Math.ceil(Math.max(0, listings.get(categoryKey(category)).length - firstPageSize) / pageSize);
export const categoryPagePath = (category, page = 1) => {
  const base = categoryLanding(category);
  return page === 1 ? base : base + 'page/' + page + '/';
};
export function categoryPageProducts(category, page) {
  const all = listings.get(categoryKey(category));
  const offset = page === 1 ? 0 : firstPageSize + (page - 2) * pageSize;
  const items = all.slice(offset, offset + (page === 1 ? firstPageSize : pageSize));
  return {items, start: offset + 1, end: offset + items.length, total: all.length};
}
export const categoryPaginationRoutes = categoryOrder.flatMap(category =>
  Array.from({length: categoryPageCount(category) - 1}, (_, offset) => ({
    category,
    slug: categoryKey(category),
    page: offset + 2,
  }))
);
export const categoryPaginationPaths = categoryPaginationRoutes.map(({category, page}) => categoryPagePath(category, page));
