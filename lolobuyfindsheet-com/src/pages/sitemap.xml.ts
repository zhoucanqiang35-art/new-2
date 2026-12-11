import { labPaths } from '../../../editorial/lab-routes.mjs';
import type { APIRoute } from 'astro';
import { itemPath, products } from '../catalog.js';

export const GET: APIRoute = ({ site }) => {
  const paths = ['/', '/spreadsheet/', '/image-search/', '/buying-guide/', '/faq/', ...labPaths('lolobuyfindsheet.com'), ...products.map(({ id }) => itemPath(id))];
  const entries = paths.map(path => `  <url><loc>${new URL(path, site).href}</loc></url>`);
  const sitemap = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...entries, '</urlset>'].join('\n');
  return new Response(sitemap, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
