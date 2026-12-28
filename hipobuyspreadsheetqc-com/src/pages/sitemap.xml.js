import {base} from '../seo.js'
import {rows} from '../data.js'
import {guides,nav} from '../content.js'
export function GET(){
 const paths=[...nav.map(([k])=>k?'/'+k+'/':'/'),...guides.map(([name])=>'/blog/'+name.toLowerCase().replaceAll(' ','-')+'/'),...rows.map(({id})=>'/product/'+id+'/')]
 return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+paths.map(path=>'<url><loc>'+base+path.replaceAll('&','&amp;')+'</loc></url>').join('\n')+'\n</urlset>',{headers:{'Content-Type':'application/xml'}})
}
