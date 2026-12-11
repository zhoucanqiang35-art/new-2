import indexableRecords from '../src/data/indexable-records.json';
import products from '../src/data/catalog.json';

const originalPages = new Map(products.filter(item => item.source === 'weidian').map(item => [
  item.detailUrl.match(/-(\d+)\.html$/)?.[1], item.id,
]));

export function onRequest({ request, next }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!/^\d+$/.test(id ?? '')) return next();
  const weidian = indexableRecords[id] ?? originalPages.get(id);
  if (!weidian) return next();
  url.pathname = '/product/weidian-' + weidian + '/';
  url.searchParams.delete('id');
  if (url.hostname === 'www.ponybuyfindsheet.com') url.hostname = 'ponybuyfindsheet.com';
  return Response.redirect(url, 301);
}
