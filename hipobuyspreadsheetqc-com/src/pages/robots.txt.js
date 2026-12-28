import {base,live} from '../seo.js'
export function GET(){
 return new Response(live?'User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n',{headers:{'Content-Type':'text/plain'}})
}
