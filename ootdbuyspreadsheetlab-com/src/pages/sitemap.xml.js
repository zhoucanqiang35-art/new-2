import { labPaths } from '../../../editorial/lab-routes.mjs';
import { catalog, categoryNames, categorySlug } from '../lib/data.js';

const pages = ['/', '/spreadsheet/', '/image-search/', '/how-to-buy/', '/faq/', ...labPaths('ootdbuyspreadsheetlab.com')];

export function GET({ site }) {
  const paths = [
    ...pages,
    ...Object.keys(categoryNames).map((category) => '/categories/' + categorySlug(category) + '/'),
    ...catalog.map(({ id }) => '/products/' + encodeURIComponent(id) + '/'),
  ];
  const entries = paths.map((path) => '  <url><loc>' + new URL(path, site).href + '</loc></url>').join('\n');
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + entries + '\n</urlset>\n';
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
