import {indexablePaths, productionBuild, publicOrigin} from '../lib/production-seo.mjs';
import {productUrl} from '../lib/catalog.mjs';
import {collectionPaths, listings} from '../lib/catalog-pages.mjs';

export function GET() {
  const paths = [...indexablePaths, ...collectionPaths, ...listings.map(product => productUrl(product.weidianId))];
  const urls = productionBuild ? paths.map(path => `  <url><loc>${new URL(path, publicOrigin).href}</loc></url>`).join('\n') : '';
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    {headers: {'Content-Type': 'application/xml; charset=utf-8'}},
  );
}
