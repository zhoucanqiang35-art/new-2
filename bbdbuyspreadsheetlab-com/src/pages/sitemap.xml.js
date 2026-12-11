import { labPaths } from '../../../editorial/lab-routes.mjs';
import { catalog, categoryNames, categorySlug, productPath } from '../lib/data.js';

export function GET({ site }) {
  const paths = [
    '/', '/products/', '/how-to-buy/', '/faq/', ...labPaths('bbdbuyspreadsheetlab.com'), '/image-search/',
    ...Object.keys(categoryNames).map((key) => '/categories/' + categorySlug(key) + '/'),
    ...catalog.map(({ id }) => productPath(id)),
  ];
  const urls = paths.map((path) => '  <url><loc>' + new URL(path, site).href + '</loc></url>');
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
