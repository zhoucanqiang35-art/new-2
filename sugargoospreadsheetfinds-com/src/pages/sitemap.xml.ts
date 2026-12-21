import items from '../../public/data/catalog.json'
export function GET({site}){
 const paths=['/','/how-to-buy/','/image-search/',...items.map(p=>'/products/'+p.weidianId+'/')]
 return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(path=>'<url><loc>'+new URL(path,site).href+'</loc></url>').join('\n')+'</urlset>',{headers:{'Content-Type':'application/xml'}})
}
