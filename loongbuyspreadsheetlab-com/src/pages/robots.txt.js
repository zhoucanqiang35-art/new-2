import { isPublicBuild, productionOrigin } from '../lib/deployment.js';

export function GET() {
  const rules = isPublicBuild
    ? `Allow: /\nSitemap: ${productionOrigin}/sitemap.xml\n`
    : 'Disallow: /\n';
  return new Response('User-agent: *\n' + rules, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}
