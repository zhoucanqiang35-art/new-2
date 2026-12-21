export function GET({site}){
 return new Response('User-agent: *\n'+(import.meta.env.PUBLIC_INDEXABLE==='true'?'Allow: /\nSitemap: '+new URL('/sitemap.xml',site).href+'\n':'Disallow: /\n'))
}
