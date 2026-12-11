import { labPaths } from '../../../editorial/lab-routes.mjs';
import { catalog } from '../lib/data.js';
import { categories, categoryPath, productPath } from '../lib/catalog.js';

export function GET({ site }) {
  const paths = [
    '/', '/spreadsheet/', '/image-search/', '/qc/', '/guide/', '/faq/', ...labPaths('superbuyspreadsheetlab.com'),
    ...Object.keys(categories).map(categoryPath),
    ...catalog.map(({ id }) => productPath(id)),
  ];
  const urls = paths.map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`);
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
