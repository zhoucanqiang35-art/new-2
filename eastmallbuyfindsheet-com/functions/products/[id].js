import {isShopItem, retiredItemDestination} from '../../src/lib/landing-paths.mjs';

export async function onRequest({params, next, request, env}) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  if (isShopItem(params.id)) {
    const url = new URL(request.url);
    if (url.hostname !== 'www.eastmallbuyfindsheet.com') return next();
    url.hostname = 'eastmallbuyfindsheet.com';
    url.pathname = '/products/' + params.id + '/';
    return Response.redirect(url, 301);
  }
  const destination = retiredItemDestination(params.id);
  if (destination) return Response.redirect('https://eastmallbuyfindsheet.com' + destination, 302);

  const page = await env.ASSETS.fetch(new URL('/404.html', request.url));
  const body = request.method === 'HEAD' ? null : page.ok ? page.body : 'This item is unavailable in our Weidian store catalog.';
  return new Response(body, {
    status: 404,
    headers: {'Content-Type': page.ok ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex'},
  });
}
