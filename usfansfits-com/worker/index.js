import aliases from './aliases.json' with {type:'json'}
import source from './map.json' with {type:'json'}
const paths=new Map(Object.entries(source).map(([id,[url]])=>[url,id]))
for(const [canonical,path] of Object.values(aliases))paths.set(path,canonical)
const pending=new Map(),recentPrices=new Map()
function retain(id,row){
 if(recentPrices.size>=512)recentPrices.delete(recentPrices.keys().next().value)
 recentPrices.set(id,{row,until:Date.now()+(row?15000:4000)})
 return row
}
const json=data=>Response.json(data,{headers:{'Cache-Control':'no-store'}})
const get=async (url,retry=false)=>{
 const res=await fetch('https://findspreadsheet.com'+url,{redirect:'error',headers:{'Cache-Control':'no-cache','Accept':'*/*'},signal:AbortSignal.timeout(7500)})
 if(!res.ok){
  if(retry&&[500,502,503,504].includes(res.status)&&!res.headers.has('Retry-After')){
   await res.body?.cancel()
   await new Promise(resolve=>setTimeout(resolve,400))
   return get(url)
  }
  throw Error('Unavailable')
 }
 return res
}
async function price(id){
 const cached=recentPrices.get(id)
 if(cached?.until>Date.now())return cached.row
 if(pending.has(id))return pending.get(id)
 const job=(async()=>{
 const [path,w]=source[id],h=await (await get(path,true)).text()
 const tag=h.match(/<button\b[^>]*data-cart-add[^>]*data-cart-id="\d+"[^>]*>/i)?.[0]||''
 const value=Number(h.match(/class="product-price">\s*([\d.]+)\s*</)?.[1])
 if(!tag.includes('data-cart-id="'+id+'"')||(w&&!tag.includes('data-cart-weidian="'+w+'"'))||value!==Number(tag.match(/data-cart-price="([\d.]+)"/)?.[1])||!(value>0&&value<100000)||value===20028)return null
 const meta=h.match(/property="product:price:amount"\s+content="([\d.]+)"/i)
 if(meta&&Number(meta[1])!==value)return null
 const g=h.split('class="product-gallery"')[1]?.split('class="product-price"')[0]||''
 const images=[...new Set([...g.matchAll(/data-src="(\/uploads\/[a-zA-Z0-9_./-]+)"/g)].map(m=>'https://findspreadsheet.com'+m[1]))].slice(0,12)
 const row={id,w,value,images,time:Date.now()};return row
 })().catch(()=>null)
 pending.set(id,job);try{return retain(id,await job)}finally{pending.delete(id)}
}
// Options are resolved only for mapped product IDs.
const optionCache=new Map()
async function options(id){
 const w=source[id][1],saved=optionCache.get(w)
 if(saved&&Date.now()<saved.until)return saved.result
 const image=u=>typeof u==='string'&&/^https:\/\/[a-z0-9.-]+\//i.test(u)&&u.length<2048?u:''
 try{
  const data=await (await get('/api/Goods/getSkuData?weidian_id='+w)).json()
  if(String(data.weidian_id)!==w)return {}
  const groups=(data.specifications?.attrs||[]).map(a=>({
   name:String(a.attr_title||'Style').slice(0,80),
   options:a.attr_values.map(b=>({label:String(b.attr_value??'').trim().slice(0,200),image:image(b.img)})).filter(b=>b.label)
  })).filter(g=>g.options.length)
  const result={w,groups,images:(data.images||[]).map(image).filter(Boolean).slice(0,12)}
  if(optionCache.size>=150)optionCache.delete(optionCache.keys().next().value)
  optionCache.set(w,{result,until:Date.now()+600000})
  return result
 }catch{return {}}
}
export default {async fetch(request,env){
 const u=new URL(request.url),p=u.searchParams,route=u.pathname
 if(!route.startsWith('/api/')){
  if(route==='/product/'&&request.method==='GET'){
   const id=p.get('id')
   if(Object.hasOwn(aliases,id)){
    u.searchParams.set('id',aliases[id][0])
    return Response.redirect(u.toString(),301)
   }
   if(Object.hasOwn(source,id)){
    const shard=new URL('/options/'+(+id%256)+'.bin',u)
    const [base,packed]=await Promise.all([env.ASSETS.fetch(request),env.ASSETS.fetch(new Request(shard))])
    if(base.ok&&packed.ok){
     const x=(await new Response(packed.body.pipeThrough(new DecompressionStream('gzip'))).json())[id]?.item
     if(x?.w===source[id][1]){
      const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
      const name=esc(x.name),canonical=`https://usfansfits.com/product/?id=${id}`
      const title=name+' · '+x.w+' | USFans Fits'
      const description=`Compare photos and options for ${name} on USFans Fits. Weidian ID ${x.w}. Check availability and international shipping on USFans.`
      const schema={'@context':'https://schema.org','@graph':[
       {'@type':'Product',name:x.name,sku:x.w,image:new URL(x.img,canonical).href,url:canonical},
       {'@type':'BreadcrumbList',itemListElement:['Home','All products',x.name].map((name,i)=>({'@type':'ListItem',position:i+1,name,item:['https://usfansfits.com/','https://usfansfits.com/spreadsheet/',canonical][i]}))}
      ]}
      const html=(await base.text()).replace(/<title>.*?<\/title>/,()=>`<title>${title}</title><link rel="canonical" href="${canonical}"><meta property="og:title" content="${title}"><meta property="og:image" content="${esc(new URL(x.img,u).href)}"><script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>`)
       .replace(/<meta name="description"[^>]*>/,()=>`<meta name="description" content="${description}">`)
       .replace('<main id="main"></main>',()=>`<main id="main"><article><h1>${name}</h1><p>Weidian ID · ${x.w}</p><a rel="sponsored noopener" href="https://usfans.com/product/3/${x.w}">Buy on USFans</a></article></main>`)
      return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store'}})
     }
    }
    return base
   }
  }
  if(/^\/titles\/[a-zA-Z-]+\.json$/.test(route)&&request.method==='GET'){
   const target=new URL(request.url)
   target.pathname+='.bin'
   const packed=await env.ASSETS.fetch(new Request(target.href))
   if(packed.ok&&!packed.headers.get('content-type')?.includes('html')){
    return new Response(packed.body.pipeThrough(new DecompressionStream('gzip')),{headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store'}})
   }
  }
  const res=await env.ASSETS.fetch(request)
  const headers=new Headers(res.headers)
  headers.set('Cache-Control',/\.(?:webp|jpg|png|svg|woff2)$/i.test(route)?'private, max-age=86400':'private, no-store')
  return new Response(res.body,{status:res.status,statusText:res.statusText,headers})
 }
 if(request.method!=='GET')return new Response(null,{status:405})
 const ids=[...new Set((p.get('ids')||'').split(','))]
 if(route==='/api/search'){
 const q=p.get('q')?.trim().slice(0,90)
 if(!q)return json([])
 try{let html=await (await get('/search.html?channelid=2&keywords='+encodeURIComponent(q))).text()
 return json([...new Set([...html.matchAll(/href="([^"]+\.html)" class="product-image"/g)].map(x=>paths.get(x[1])).filter(Boolean))])}catch{return json([])}
 }
 if(ids.length>5||ids.some(i=>!/^\d{1,6}$/.test(i)||!Object.hasOwn(source,i)))return new Response(null,{status:400})
 if(route==='/api/options'&&ids.length===1)return json(await options(ids[0]))
 if(route==='/api/prices')return json((await Promise.all(ids.map(price))).filter(Boolean))
 return new Response(null,{status:404})
}}
