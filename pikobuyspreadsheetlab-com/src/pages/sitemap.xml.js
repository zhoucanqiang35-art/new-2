import { labPaths } from '../../../editorial/lab-routes.mjs';
import { products } from '../catalog.js';

export function GET({ site }) {
  const paths = [
    '/',
    '/spreadsheet/',
    '/image-search/',
    '/how-to-buy/',
    '/faq/', ...labPaths('pikobuyspreadsheetlab.com'),
    '/qc/',
    ...products.map(({ id }) => `/product/${encodeURIComponent(id)}/`),
  ];
  const entries = paths.map(path => `  <url><loc>${new URL(path, site)}</loc></url>`);

  return new Response([
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n'), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
