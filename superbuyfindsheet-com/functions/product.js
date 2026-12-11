import listings from './_lib/catalog-index.json';
const legacy = new Map(Object.entries(listings).map(([id, item]) => [item.record, id]));

export function onRequest({request, next}) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  const target = Object.hasOwn(listings, id) ? id : legacy.get(id);
  if (!target) return next();
  url.pathname = '/products/' + target + '/';
  url.searchParams.delete('id');
  if (url.hostname === 'www.superbuyfindsheet.com') url.hostname = 'superbuyfindsheet.com';
  return Response.redirect(url, 301);
}
