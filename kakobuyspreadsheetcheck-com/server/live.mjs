const root='https://findspreadsheet.com'
const cache=new Map()
async function resource(id,type){
 const key=type+id,old=cache.get(key)
 if(old?.expires>Date.now())return old.data
 if(old?.pending)return old.pending
 const pending=(async()=>{
  const url=type==='qc'?'/qcradar-qc.php?item='+id:'/api/Goods/getSkuData?weidian_id='+id
  const r=await fetch(root+url,{redirect:'error',signal:AbortSignal.timeout(12000)})
  if(!r.ok)throw Error('Upstream '+r.status)
  const j=await r.json()
  const image=u=>typeof u==='string'&&/^https:\/\//i.test(u)&&u.length<4096?u:null
  if(type==='qc'){
   if(String(j.itemId)!==id||j.platform!=='weidian'||j.degraded||!['ready','none','pending'].includes(j.status))throw Error('QC unavailable')
   const urls=(j.images||[]).filter(x=>!x.isVideo&&!x.mimeType?.startsWith('video/')).map(x=>image(x.display)).filter(Boolean)
   return {status:urls.length?'ready':j.status==='none'?'none':'pending',urls}
  }
  if(String(j.weidian_id)!==id)throw Error('SKU mismatch')
  const groups=(j.specifications?.attrs||[]).map(g=>({attr_title:String(g.attr_title),attr_values:g.attr_values.filter(v=>v.attr_value!=null).map(v=>[String(v.attr_value),image(v.img)])})).filter(g=>g.attr_values.length)
  const props=[]
  for(const [name,val] of [['Material',j.material],['Weight',j.weight_with_unit]])if(typeof val==='string'&&val.length<90&&val.trim())props.push([name,val])
  return {groups,props}
 })()
 cache.set(key,{pending})
 try{
  const data=await pending
  if(cache.size>=350)cache.delete(cache.keys().next().value)
  cache.set(key,{data,expires:Date.now()+(data.status==='pending'?30000:180000)})
  return data
 }catch(e){cache.delete(key);throw e}
}
async function metadataApi(request,url){
 const type=url.pathname.split('/').pop()
 const ids=[...new Set((url.searchParams.get('ids')||'').split(','))]
 if(request.method!=='GET'||ids.length>4||ids.some(id=>!Object.hasOwn(index,id)))return new Response(null,{status:400})
 const out={}
 await Promise.allSettled(ids.map(async id=>{out[id]=await resource(id,type)}))
 return Response.json(out,{status:Object.keys(out).length?200:503,headers:{'Cache-Control':'no-store'}})
}
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const sections={'/':'KakoBuy Spreadsheet Check','/spreadsheet/':'KakoBuy Spreadsheet','/qc-photos/':'KakoBuy QC Photos','/how-to-buy/':'How to Buy on KakoBuy','/faq/':'KakoBuy FAQ'}
async function storefront(request,env,url){
 const prod=['kakobuyspreadsheetcheck.com','www.kakobuyspreadsheetcheck.com'].includes(url.hostname)
 const base=prod?'https://kakobuyspreadsheetcheck.com':url.origin
 if(url.pathname==='/robots.txt')return new Response(prod?'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+base+'/sitemap.xml':'User-agent: *\nDisallow: /',{headers:{'Content-Type':'text/plain'}})
 if(url.pathname==='/sitemap.xml'){
  const paths=[...Object.keys(sections),...Object.keys(index).map(id=>'/products/'+id+'/')]
  return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(path=>'<url><loc>'+base+path+'</loc></url>').join('')+'</urlset>',{headers:{'Content-Type':'application/xml','X-Robots-Tag':prod?'index':'noindex'}})
 }
 const m=url.pathname.match(/^\/products\/(\d+)\/?$/)
 const id=m?.[1]||(url.pathname==='/product/'?url.searchParams.get('id'):null)
 if(id&&!Object.hasOwn(index,id))return new Response('Product not found',{status:404})
 if(!id&&!Object.hasOwn(sections,url.pathname))return env.ASSETS.fetch(request)
 const r=await env.ASSETS.fetch(m?new Request(new URL('/product/',url)):request)
 if(!r.ok||!r.headers.get('content-type')?.includes('text/html'))return r
 const link=base+(id?'/products/'+id+'/':url.pathname)
 const title=id?index[id][2]+' · KakoBuy Spreadsheet Check':sections[url.pathname]+' – FindSpreadsheet'
 const description=id?'View '+index[id][2]+' on KakoBuy Spreadsheet Check. Compare listing '+id+', product photos, available sizes and warehouse QC before ordering.':'Explore '+sections[url.pathname]+'. Find products by name, photo or Weidian ID, compare warehouse photos and follow the buying guide.'
 let tags='<title>'+safe(title)+'</title><meta name="description" content="'+safe(description)+'"><link rel="canonical" href="'+safe(link)+'"><meta property="og:title" content="'+safe(title)+'"><meta property="og:url" content="'+safe(link)+'">'
 let html=(await r.text()).replace(/<title>.*?<\/title>/,()=>tags)
 if(prod)html=html.replace('name=robots content=noindex','name=robots content="index,follow"')
 if(id){
  const x=index[id],img=new URL(x[3],base).href
  const ld={'@context':'https://schema.org','@type':'Product',name:x[2],image:img,sku:id,url:link,description}
  html=html.replace('<header>',()=>'<meta property="og:image" content="'+safe(img)+'"><script type="application/ld+json">'+JSON.stringify(ld).replaceAll('<','\\u003c')+'</script><header>').replace('<section id=pd hidden></section>',()=>'<section id=pd><h1>'+safe(x[2])+'</h1><p>Weidian '+id+'</p></section>')
 }else{
  const links=Object.keys(index).slice(0,28).map(k=>'<a href="/products/'+k+'/">'+safe(index[k][2])+'</a>').join(' ')
  html=html.replace('<div id=grid','<noscript>'+links+'</noscript><div id=grid')
 }
 return new Response(html,{headers:{'Content-Type':'text/html;charset=UTF-8','Cache-Control':'no-cache','X-Robots-Tag':prod?'index,follow':'noindex'}})
}
