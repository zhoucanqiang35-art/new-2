import indexedProductIds from '../src/lib/indexed-products.json';

const canonicalIds = new Set(indexedProductIds);

export function onRequest({ request, next }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!canonicalIds.has(id)) return next();
  url.pathname = '/products/' + id + '/';
  url.searchParams.delete('id');
  if (url.hostname === 'www.sugargoofindsheet.com') url.hostname = 'sugargoofindsheet.com';
  return Response.redirect(url, 301);
}
