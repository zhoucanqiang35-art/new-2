import ids from '../src/lib/indexable-products.json';
const productIds = new Set(ids);

export function onRequest({request, next}) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!productIds.has(id)) return next();
  url.pathname = '/products/' + id + '/';
  url.searchParams.delete('id');
  url.searchParams.delete('from');
  if (url.hostname === 'www.pikobuyfindsheet.com') url.hostname = 'pikobuyfindsheet.com';
  return Response.redirect(url, 301);
}
