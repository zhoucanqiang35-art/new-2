import { sugargoo as profile } from '../../../editorial/findsite-collections.mjs';
import { editorialPaths } from '../../../editorial/routes.mjs';
import indexedProductIds from '../lib/indexed-products.json';

export function GET() {
  const routes = [...editorialPaths(profile), '/', '/browse/', '/products/', '/qc/', '/image-search/', '/guide/', '/faq/', '/seo/',
    ...indexedProductIds.map(id => `/products/${id}/`)];
  const entries = routes.map(route => `  <url><loc>https://sugargoofindsheet.com${route}</loc></url>`);
  const xml = ['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...entries, '</urlset>'].join('\n');
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
