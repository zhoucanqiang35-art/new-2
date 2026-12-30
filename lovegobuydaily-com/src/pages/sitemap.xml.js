import {popular,brandPath} from '../lib/brands.js';
import {articles} from '../data/articles.js';
import { catalog, categoryNames, categorySlug, productPath } from '../lib/data.js';

export function GET({ site }) {
  const pages = [...popular.map(brandPath),'/categories/','/new-arrivals/','/price-drops/','/daily-finds/','/under-30/','/shipping-calculator/','/blog/', ...articles.map(x=>x.url),'/', '/spreadsheet/', '/outfits/', '/image-search/', '/fill-buy/', '/qc-photos/', '/how-to-buy/', '/faq/',
    ...Object.keys(categoryNames).map((key) => '/categories/' + categorySlug(key) + '/'),
    ...catalog.map((item) => productPath(item.id))];
  const entries = pages.map((path) => '<url><loc>' + new URL(path, site).href + '</loc></url>').join('\n');
  return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + entries + '\n</urlset>', {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
