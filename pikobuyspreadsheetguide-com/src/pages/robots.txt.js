import {indexable} from '../lib/deployment.mjs';

export function GET({site}) {
  const body = indexable
    ? 'User-agent: *\nAllow: /\nSitemap: '+new URL('sitemap.xml',site).href+'\n'
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body,{headers:{'Content-Type':'text/plain; charset=utf-8'}});
}
