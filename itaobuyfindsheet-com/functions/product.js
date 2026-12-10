export async function onRequest({request, env, next}) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();

  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!id || !/^\d{10}$/.test(id)) return next();

  url.pathname = `/products/${id}/`;
  const target = new URL(url);
  target.search = '';
  const product = await env.ASSETS.fetch(new Request(target, {method: 'HEAD'}));
  if (product.status !== 200) return next();

  url.searchParams.delete('id');
  return Response.redirect(url, 301);
}
