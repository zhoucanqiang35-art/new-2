import { labPaths } from '../../../editorial/lab-routes.mjs';
import { detail, products } from '../lib/catalog.js';
import { isPublicBuild, productionOrigin } from '../lib/deployment.js';

const mainPages = ['/', '/spreadsheet/', '/guides/', '/faq/', ...labPaths('loongbuyspreadsheetlab.com'), '/qc/', '/image-search/'];

export function GET() {
  if (!isPublicBuild) return new Response(null, { status: 404 });

  const paths = [...mainPages, ...products.map(detail)];
  const entries = [...new Set(paths)].map(path =>
    `  <url><loc>${new URL(path, productionOrigin).href}</loc></url>`
  );
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    ''
  ].join('\n');

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' }
  });
}
