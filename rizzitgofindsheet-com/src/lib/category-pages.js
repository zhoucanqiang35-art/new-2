import { categoryNames, categorySlug, latestItems } from './data.js';

export const categoryPageSize = 24;
export const categoryPath = (key, page = 1) => {
  const base = '/categories/' + categorySlug(key) + '/';
  return page === 1 ? base : base + 'page/' + page + '/';
};

export const categories = Object.entries(categoryNames).map(([key, label]) => {
  const items = latestItems.filter(item => item.category === key);
  return { key, label, items, total: Math.ceil(items.length / categoryPageSize) };
});

export const categoryRoutes = categories.flatMap(({ key, label, total }) =>
  Array.from({ length: Math.max(0, total - 1) }, (_, offset) => ({ key, label, page: offset + 2 })));
