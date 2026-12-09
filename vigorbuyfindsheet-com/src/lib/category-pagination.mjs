import catalog from '../../public/data/catalog.json';
import {categories} from './site.js';

const firstPageSize = 24;
const pageSize = 48;
const listings = new Map(categories.map(category => [category.slug, catalog.filter(item => item.category === category.id).sort((a, b) => b.date - a.date)]));
const categoryKey = category => category.slug;
export const categoryPageCount = category => 1 + Math.ceil(Math.max(0, listings.get(categoryKey(category)).length - firstPageSize) / pageSize);
export const categoryPagePath = (category, page = 1) => {
  const base = '/categories/' + category.slug + '/';
  return page === 1 ? base : base + 'page/' + page + '/';
};
export function categoryPageProducts(category, page) {
  const all = listings.get(categoryKey(category));
  const offset = page === 1 ? 0 : firstPageSize + (page - 2) * pageSize;
  const items = all.slice(offset, offset + (page === 1 ? firstPageSize : pageSize));
  return {items, start: offset + 1, end: offset + items.length, total: all.length};
}
export const categoryPaginationRoutes = categories.flatMap(category =>
  Array.from({length: categoryPageCount(category) - 1}, (_, offset) => ({
    category,
    slug: categoryKey(category),
    page: offset + 2,
  }))
);
export const categoryPaginationPaths = categoryPaginationRoutes.map(({category, page}) => categoryPagePath(category, page));
