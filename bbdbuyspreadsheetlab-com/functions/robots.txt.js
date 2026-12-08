import { siteOrigin } from '../site-origin.js';

function robotsResponse(request) {
  const production = new URL(request.url).origin === siteOrigin;
  const body = production
    ? 'User-agent: *\nDisallow: /api/\nSitemap: ' + siteOrigin + '/sitemap.xml\n'
    : 'User-agent: *\nDisallow: /\n';
  return new Response(request.method === 'HEAD' ? null : body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Length': String(body.length),
      'Cache-Control': 'no-cache, max-age=0, must-revalidate',
    },
  });
}

export const onRequestGet = ({ request }) => robotsResponse(request);
export const onRequestHead = onRequestGet;
