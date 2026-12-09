import routes from '../public/data/catalog-product-routes.json';

export function onRequest({request, next}) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!id || !Object.hasOwn(routes, id)) return next();
  url.pathname = '/products/' + routes[id] + '/';
  url.searchParams.delete('id');
  return Response.redirect(url, 301);
}
