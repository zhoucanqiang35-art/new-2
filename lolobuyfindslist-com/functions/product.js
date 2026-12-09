import { parseId, productUrl } from '../src/lib/catalog.mjs';

export async function onRequest({ request, env, next }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  const url = new URL(request.url);
  const id = parseId(url.searchParams.get('id') ?? '');
  if (!id) return next();

  url.pathname = productUrl(id);
  url.searchParams.delete('id');
  const asset = await env.ASSETS.fetch(new URL(url.pathname, url), { method: 'HEAD', redirect: 'manual' });
  if (url.hostname === 'www.lolobuyfindslist.com') url.hostname = 'lolobuyfindslist.com';
  return asset.ok ? Response.redirect(url, 301) : next();
}
