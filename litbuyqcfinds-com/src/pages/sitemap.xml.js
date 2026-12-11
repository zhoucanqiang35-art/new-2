import { labPaths } from '../../../editorial/lab-routes.mjs';
import products from '../data.json';

const publicPages = ['/', '/spreadsheet/', '/how-to-buy/', '/faq/', ...labPaths('litbuyqcfinds.com'), '/qc/', '/image-search/'];

export function GET({ site }) {
  const productPages = products.map(({ id }) => `/product/weidian/${encodeURIComponent(id)}/`);
  const urls = [...new Set([...publicPages, ...productPages])];
  const entries = urls.map((path) => {
    const location = new URL(path, site).href.replaceAll('&', '&amp;');
    return `  <url><loc>${location}</loc></url>`;
  });

  return new Response(
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...entries,
      '</urlset>',
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
}
