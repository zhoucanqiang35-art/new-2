export const catalogPageSize = 24;

export function categoryPageUrl(category, page = 1) {
  const path = '/categories/' + category.toLowerCase() + '/';
  return page > 1 ? path + 'page/' + page + '/' : path;
}

export function categoryPaginationRoutes(catalog, categories) {
  const counts = new Map();
  for (const { category } of catalog) {
    counts.set(category, (counts.get(category) ?? 0) + 1);
  }

  return categories.flatMap(({ key, intro }) => {
    const extraPages = Math.max(0, Math.ceil((counts.get(key) ?? 0) / catalogPageSize) - 1);
    return Array.from({ length: extraPages }, (_, offset) => ({
      category: key,
      intro,
      page: offset + 2,
    }));
  });
}
