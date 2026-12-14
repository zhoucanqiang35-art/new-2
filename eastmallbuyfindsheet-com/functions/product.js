import {parseId} from '../src/lib/catalog.mjs';
import {isShopItem, retiredItemDestination} from '../src/lib/landing-paths.mjs';

export async function onRequest({request, env, next}) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  const url = new URL(request.url);
  const raw = url.searchParams.get('id');
  if (raw === null) return next();
  const id = parseId(raw);
  if (isShopItem(id)) {
    const target = new URL('/products/' + id + '/', url);
    if (target.hostname === 'www.eastmallbuyfindsheet.com') target.hostname = 'eastmallbuyfindsheet.com';
    return Response.redirect(target, 301);
  }

  const destination = retiredItemDestination(id);
  if (destination) return Response.redirect('https://eastmallbuyfindsheet.com' + destination, 302);

  const page = await env.ASSETS.fetch(new URL('/404.html', url));
  if (!page.ok) return new Response(request.method === 'HEAD' ? null : 'This item is unavailable in our Weidian store catalog.', {
    status: 404,
    headers: {'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex'},
  });
  const headers = new Headers(page.headers);
  headers.set('X-Robots-Tag', 'noindex');
  return new Response(request.method === 'HEAD' ? null : page.body, {status: 404, headers});
}
