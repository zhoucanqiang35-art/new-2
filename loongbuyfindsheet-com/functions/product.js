export async function onRequest({ request, env, next }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  const destination = new URL(request.url);
  const id = destination.searchParams.get('id');
  if (!/^\d{1,7}$/.test(id ?? '')) return next();

  destination.pathname = '/products/' + id + '/';
  const canonical = new URL(destination.pathname, destination);
  const asset = await env.ASSETS.fetch(canonical, { method: 'HEAD', redirect: 'manual' });
  if (!asset.ok) return next();
  destination.searchParams.delete('id');
  return Response.redirect(destination, 301);
}
