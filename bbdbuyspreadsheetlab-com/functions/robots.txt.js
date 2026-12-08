import { siteOrigin } from '../site-origin.js';

export function onRequestGet({ request }) {
  const production = new URL(request.url).origin === siteOrigin;
  const body = production
    ? 'User-agent: *\nDisallow: /api/\nSitemap: ' + siteOrigin + '/sitemap.xml\n'
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
