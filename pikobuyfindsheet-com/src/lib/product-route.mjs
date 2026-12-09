import ids from './indexable-products.json';
const indexed = new Set(ids);
export function productRoute(id, from) {
  if (indexed.has(String(id))) return '/products/' + id + '/';
  const params = new URLSearchParams();
  if (id) params.set('id', id);
  if (from) params.set('from', from);
  return '/finds/?' + params.toString();
}
