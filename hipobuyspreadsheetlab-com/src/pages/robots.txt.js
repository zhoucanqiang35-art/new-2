import { isProduction, sitemapUrls } from '../lib/indexing.mjs';

export function GET() {
  const robots = ['User-agent: *', 'Allow: /'];
  if (isProduction) robots.push('Sitemap: ' + new URL('/sitemap.xml', sitemapUrls[0]).href);
  return new Response(robots.join('\n') + '\n', {
    headers: {'Content-Type': 'text/plain; charset=utf-8'},
  });
}
