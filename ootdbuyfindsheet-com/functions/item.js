import { findItemId, itemUrl } from '../src/lib/settings.mjs';

export async function onRequest({ request, env, next }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  const url = new URL(request.url);
  const id = findItemId(url.searchParams.get('id') ?? '');
  if (!id) return next();

  url.pathname = itemUrl(id);
  url.searchParams.delete('id');
  const asset = await env.ASSETS.fetch(new URL(url.pathname, url), { method: 'HEAD', redirect: 'manual' });
  if (url.hostname === 'www.ootdbuyfindsheet.com') url.hostname = 'ootdbuyfindsheet.com';
  return asset.ok ? Response.redirect(url, 301) : next();
}
