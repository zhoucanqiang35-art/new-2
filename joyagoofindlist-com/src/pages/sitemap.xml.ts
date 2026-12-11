import { labPaths } from '../../../editorial/lab-routes.mjs';
import type { APIRoute } from 'astro';
import { categories } from '../lib/site.mjs';
import catalog from '../../public/catalog.json';

export const GET: APIRoute = ({ site }) => {
  if (!site) throw new Error('A site URL is required to generate the sitemap.');

  const staticPaths = [
    '/', '/catalog/', '/image-search/', '/how-to-buy/', '/faq/', ...labPaths('joyagoofindlist.com'),
    ...categories.map(([slug]) => `/categories/${slug}/`),
  ];
  const productPaths = catalog.products.map(({ id }) => `/product/?id=${encodeURIComponent(id)}`);
  const locations = [...new Set([...staticPaths, ...productPaths])].map(path => {
    const url = new URL(path, site).href.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    return `  <url><loc>${url}</loc></url>`;
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...locations,
    '</urlset>',
    '',
  ].join('\n');
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
