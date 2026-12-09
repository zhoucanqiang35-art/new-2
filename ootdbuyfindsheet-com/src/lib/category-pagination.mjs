import {catalog, categoryCards} from './categories-at-build.mjs';
import {featuredIds} from './item-data-at-build.mjs';
import {categoryPath} from './seo.mjs';
import {productCategory} from './settings.mjs';

const featured = new Set(featuredIds);
const featuredFirst = (a, b) => Number(featured.has(b.weidianId)) - Number(featured.has(a.weidianId));

const firstPageSize = 12;
const pageSize = 48;
const listings = new Map(categoryCards.map(category => [category.key.toLowerCase(), catalog.filter(item => productCategory(item) === category.key).sort(featuredFirst)]));
const categoryKey = category => category.key.toLowerCase();
export const categoryPageCount = category => 1 + Math.ceil(Math.max(0, listings.get(categoryKey(category)).length - firstPageSize) / pageSize);
export const categoryPagePath = (category, page = 1) => {
  const base = categoryPath(category.key);
  return page === 1 ? base : base + 'page/' + page + '/';
};
export function categoryPageProducts(category, page) {
  const all = listings.get(categoryKey(category));
  const offset = page === 1 ? 0 : firstPageSize + (page - 2) * pageSize;
  const items = all.slice(offset, offset + (page === 1 ? firstPageSize : pageSize));
  return {items, start: offset + 1, end: offset + items.length, total: all.length};
}
export const categoryPaginationRoutes = categoryCards.flatMap(category =>
  Array.from({length: categoryPageCount(category) - 1}, (_, offset) => ({
    category,
    slug: categoryKey(category),
    page: offset + 2,
  }))
);
export const categoryPaginationPaths = categoryPaginationRoutes.map(({category, page}) => categoryPagePath(category, page));
