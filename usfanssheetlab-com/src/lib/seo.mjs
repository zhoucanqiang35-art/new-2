import { labPaths } from '../../../editorial/lab-routes.mjs';
import { brand } from './platform.mjs';

export const landingPaths = ['/', '/catalog/', '/image-search/', '/guide/', '/faq/', ...labPaths('usfanssheetlab.com')];

export function productCanonical(path) {
  return brand.origin + '/product/?source=' + encodeURIComponent(path);
}

export function allowIndexing($, url, canonical) {
  if (url.origin !== brand.origin) return;
  $('meta[name="robots"]').remove();
  $('link[rel="canonical"]').attr('href', canonical);
}

export function sitemap(catalog) {
  const urls = [...landingPaths.map(path => brand.origin + path), ...Array.from(catalog.keys(), productCanonical)];
  const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const body = urls.map(url => '  <url><loc>' + escape(url) + '</loc></url>').join('\n');
  return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + '\n</urlset>\n', {
    headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=1800' },
  });
}
