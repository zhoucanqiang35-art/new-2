import {indexable,sitemapPaths} from '../lib/deployment.mjs';

export function GET({site}) {
  const entries = indexable
    ? sitemapPaths.map(path=>'<url><loc>'+new URL(path,site).href+'</loc></url>').join('\n')
    : '';
  const body = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + entries + '\n</urlset>\n';
  return new Response(body,{headers:{'Content-Type':'application/xml; charset=utf-8'}});
}
