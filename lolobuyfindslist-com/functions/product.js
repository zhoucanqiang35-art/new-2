import { parseId, productUrl } from '../src/lib/catalog.mjs';

export async function onRequest({ request, env, next }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  const url = new URL(request.url);
  const onWww = url.hostname === 'www.lolobuyfindslist.com';
  const legacyUrl = new URL(url);
  if (onWww) legacyUrl.hostname = 'lolobuyfindslist.com';
  const id = parseId(url.searchParams.get('id') ?? '');
  if (!id) return onWww ? Response.redirect(legacyUrl, 301) : next();

  url.pathname = productUrl(id);
  url.searchParams.delete('id');
  const asset = await env.ASSETS.fetch(new URL(url.pathname, url), { method: 'HEAD', redirect: 'manual' });
  if (onWww) url.hostname = legacyUrl.hostname;
  if (asset.ok) return Response.redirect(url, 301);
  return onWww ? Response.redirect(legacyUrl, 301) : next();
}
