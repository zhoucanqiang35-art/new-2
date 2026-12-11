import { labPaths } from '../../../editorial/lab-routes.mjs';
import { catalog } from '../lib/data.js';
import { categoryNames, categorySlug, productPath } from '../lib/shared.js';

export function GET({ site }) {
  const paths = [
    '/', '/spreadsheet/', '/image-search/', '/how-to-buy/', '/faq/', ...labPaths('oopbuyspreadsheetlab.com'),
    ...Object.keys(categoryNames).map((category) => '/categories/' + categorySlug(category) + '/'),
    ...catalog.map(({ id }) => productPath(id)),
  ];
  const entries = paths.map((path) => '<url><loc>' + new URL(path, site).href + '</loc></url>');
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.join('\n') + '\n</urlset>\n',
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
}
