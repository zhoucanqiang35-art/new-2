// Route metadata and the static shell are generated from the same catalog during the build.
const routeData=__ROUTE_DATA__
const escHTML=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const pageHeaders={'content-type':'text/html; charset=utf-8','cache-control':'private,no-cache','x-robots-tag':'index, follow'}
async function renderRoute(url,env){
 const path=url.pathname,host='https://bbdbuyfinder.com'
 const {shell,products,sections,topics}=routeData
 if(path==='/sitemap.xml'){
  const pages=['/',...topics,...Object.keys(sections),...Object.keys(products).map(id=>'/product/'+id+'/')]
  const xml='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(p=>'<url><loc>'+escHTML(host+p)+'</loc></url>').join('')+'</urlset>'
  return new Response(xml,{headers:{'content-type':'application/xml; charset=utf-8','cache-control':'private,max-age=300'}})
 }
 if(path==='/robots.txt')return new Response('User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: https://bbdbuyfinder.com/sitemap.xml\n',{headers:{'content-type':'text/plain'}})
 if(!/^\/(product|brand|category|products|faq|how-to-buy|qc|image-search)(\/|$)/.test(path))return null
 const route=path.endsWith('/')?path:path+'/'
 const id=route.match(/^\/product\/(\d+)\/$/)?.[1]
 const product=products[id]
 if(!product&&!Object.hasOwn(sections,route))return new Response('Product or page unavailable',{status:404,headers:pageHeaders})
 if(path!==route)return Response.redirect(host+route+url.search,301)
 let title,description,body,ld
 const canonical=host+route
 if(product){
  const [name,image,amount,category,views]=product
  const row=await cachedPrice(id)
  const price=Number(row?.cny||amount)
  const photo=new URL(image,host).href
  title=name+' · '+id+' | BBDBuy Finder'
  description='Review '+name+' (Weidian '+id+'), compare prices and see available product and QC photos before ordering on BBDBuy.'
  const buy='https://www.bbdbuy.com/goods/WEIDIAN/'+id+'?from=search'
  ld={'@context':'https://schema.org','@type':'Product',name,sku:id,url:canonical,image:[photo],description,category}
  body='<a href="/products/">BBDBuy Spreadsheet</a><h1>'+escHTML(name)+'</h1><img alt="'+escHTML(name)+'" width="260" height="260" src="'+escHTML(photo)+'"><p>Weidian · '+id+' · '+views+' views</p><strong>Estimated price · CN¥'+price.toFixed(2)+' / $'+(price/7.26).toFixed(2)+'</strong><p>Confirm stock, options and total cost before paying.</p><a class="join" href="'+buy+'" rel="sponsored nofollow">Buy on BBDBuy ↗</a>'
 }else{
  const [heading,lead,content]=sections[route]
  title=heading+' | BBDBuy Finder'
  description=lead
  body='<h1>'+escHTML(heading)+'</h1><p>'+escHTML(lead)+'</p>'+content
  ld={'@context':'https://schema.org','@type':'CollectionPage',url:canonical,name:heading,description}
  if(route==='/faq/')ld={...ld,'@type':'FAQPage',mainEntity:routeData.faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}
  if(route==='/how-to-buy/')ld['@type']='WebPage'
 }
 const head='<title>'+escHTML(title)+'</title><meta name="description" content="'+escHTML(description)+'"><link rel="canonical" href="'+escHTML(canonical)+'"><meta property="og:title" content="'+escHTML(title)+'"><meta property="og:url" content="'+escHTML(canonical)+'"><script type="application/ld+json">'+JSON.stringify(ld).replaceAll('<','\\u003c')+'</script>'
 return new Response(shell.replace('<!--META-->',()=>head).replace('<!--CONTENT-->',()=>body),{headers:pageHeaders})
}
