import { catalog, categoryNames, categorySlug, productPath } from '../lib/data.js';
import { categoryPath, categoryRoutes } from '../lib/category-pages.js';
import profile from '../data/editorial.mjs';
import { editorialPaths } from '../../../editorial/routes.mjs';

export function GET({ site }) {
  const pages = ['/', '/spreadsheet/', '/image-search/', '/qc-photos/', '/how-to-buy/', '/faq/',
    ...editorialPaths(profile),
    ...Object.keys(categoryNames).map((key) => '/categories/' + categorySlug(key) + '/'),
    ...categoryRoutes.map(({ key, page }) => categoryPath(key, page)),
    ...catalog.map((item) => productPath(item.id))];
  const entries = pages.map((path) => '<url><loc>' + new URL(path, site).href + '</loc></url>').join('\n');
  return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + entries + '\n</urlset>', {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
