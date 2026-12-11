import { labPaths } from '../../../editorial/lab-routes.mjs';
import type { APIRoute } from 'astro';
import catalog from '../../public/data/catalog.json';
import { categories, productPath } from '../lib/catalog.js';

const paths = [
  '/',
  '/spreadsheet/',
  '/guides/how-to-buy/',
  '/faq/', ...labPaths('itaobuyspreadsheetlab.com'),
  '/image-search/',
  '/qc/',
  ...categories.map(({ id }) => `/categories/${id}/`),
  ...catalog.map(productPath),
];

export const GET: APIRoute = ({ site }) => {
  const entries = paths.map((path) => {
    const location = new URL(path, site).href.replaceAll('&', '&amp;');
    return `  <url><loc>${location}</loc></url>`;
  });
  return new Response([
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n'), {
    headers: { 'Content-Type': 'application/xml; charset=UTF-8' },
  });
};
