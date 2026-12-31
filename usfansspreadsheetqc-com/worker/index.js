import aliases from './aliases.json' with {type:'json'}
import source from './map.json' with {type:'json'}
const paths=new Map(Object.entries(source).map(([id,[url]])=>[url,id]))
for(const [canonical,path] of Object.values(aliases))paths.set(path,canonical)
const json=data=>Response.json(data,{headers:{'Cache-Control':'no-store'}})
const get=async (url,retry=false)=>{
 const res=await fetch('https://findspreadsheet.com'+url,{redirect:'error',headers:{'Cache-Control':'no-cache','Accept':'*/*'},signal:AbortSignal.timeout(7500)})
 if(!res.ok){
  if(res.status===429||res.headers.has('Retry-After')){
   const wait=res.headers.get('Retry-After')
   retryAfter=Date.now()+Math.max(30000,Number(wait)*1000||Date.parse(wait)-Date.now()||60000)
  }
  if(retry&&[500,502,503,504].includes(res.status)&&!res.headers.has('Retry-After')){
   await res.body?.cancel()
   await new Promise(resolve=>setTimeout(resolve,400))
   return get(url)
  }
  throw Error('Unavailable')
 }
 return res
}
// All Products is the price authority. Page numbers are hints, never product identities.
const learnedPages=new Map(),pending=new Map(),recentPrices=new Map(),pages=new Map()
let retryAfter=0
function listRows(html,time){
 const rows=[]
 for(const card of html.split(/class="product-card glass-card"/).slice(1)){
  const tag=card.match(/<button\b[^>]*data-cart-add[^>]*>/i)?.[0]||''
  const fields=Object.fromEntries([...tag.matchAll(/data-cart-(\w+)="([^"]*)"/g)].map(m=>[m[1],m[2]]))
  const {id,weidian:w,url}=fields
  if(!Object.hasOwn(source,id)||source[id][1]!==w||source[id][0]!==url)continue
  const value=Number(card.match(/class="product-price">\s*([\d.]+)\s*</)?.[1])
  if(value>0&&value<100000&&value!==20028&&Number(fields.price)===value)rows.push({id,w,value,time})
 }
 return rows
}
async function pagePrices(n){
 if((pages.get(n)||0)>Date.now()||retryAfter>Date.now())return
 if(pending.has(n))return pending.get(n)
 const job=(async()=>{
  const path=n===1?'/AllProducts/':'/AllProducts/list_42_'+n+'/'
  const html=await (await get(path)).text()
  const now=Date.now()
  const rows=listRows(html,now)
  for(const row of rows){recentPrices.set(row.id,row);learnedPages.set(row.id,n)}
  pages.set(n,now+(rows.length?20000:6000))
 })().catch(()=>{pages.set(n,Date.now()+6000)})
 pending.set(n,job)
 try{await job}finally{pending.delete(n)}
}
async function price(id){
 const n=learnedPages.get(id)||source[id][2]
 if(!Number.isInteger(n))return null
 const current=()=>{const row=recentPrices.get(id);return row&&Date.now()-row.time<25000?row:null}
 if(current())return current()
 for(const delta of [0,1,-1,2,-2]){
  if(n+delta<1)continue
  await pagePrices(n+delta)
  if(current()||retryAfter>Date.now()||(!delta&&pages.get(n)<=Date.now()+6000))break
 }
 return current()
}
async function detailImages(id){
 const [path,w]=source[id]
 const h=await (await get(path)).text()
 const tag=h.match(/<button\b[^>]*data-cart-add[^>]*>/i)?.[0]||''
 if(!tag.includes('data-cart-id="'+id+'"')||!tag.includes('data-cart-weidian="'+w+'"'))return []
 const g=h.split('class="product-gallery"')[1]?.split('class="product-price"')[0]||''
 return [...new Set([...g.matchAll(/data-src="(\/uploads\/[a-zA-Z0-9_./-]+)"/g)].map(m=>'https://findspreadsheet.com'+m[1]))].slice(0,12)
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
      const name=esc(x.name),canonical=`https://usfansspreadsheetqc.com/product/?id=${id}`
      const title=name+' · '+x.w+' | USFans QC'
      const description=`Compare photos and options for ${name} on USFans QC. Weidian ID ${x.w}. Check availability and international shipping on USFans.`
      const schema={'@context':'https://schema.org','@graph':[
       {'@type':'Product',name:x.name,sku:x.w,image:new URL(x.img,canonical).href,url:canonical},
       {'@type':'BreadcrumbList',itemListElement:['Home','All products',x.name].map((name,i)=>({'@type':'ListItem',position:i+1,name,item:['https://usfansspreadsheetqc.com/','https://usfansspreadsheetqc.com/spreadsheet/',canonical][i]}))}
      ]}
      const html=(await base.text()).replace(/<title>.*?<\/title>/,()=>`<title>${title}</title><link rel="canonical" href="${canonical}"><meta property="og:title" content="${title}"><meta property="og:image" content="${esc(new URL(x.img,u).href)}"><script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>`)
       .replace(/<meta name="description"[^>]*>/,()=>`<meta name="description" content="${description}">`)
       .replace('<main id="main" class></main>',()=>`<main id="main"><article><h1>${name}</h1><p>Weidian ID · ${x.w}</p><a rel="sponsored noopener" href="https://usfans.com/product/3/${x.w}">Buy on USFans</a></article></main>`)
      return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'public, max-age=60'}})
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
    return new Response(packed.body.pipeThrough(new DecompressionStream('gzip')),{headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'public, max-age=60'}})
   }
  }
  const res=await env.ASSETS.fetch(request)
  const headers=new Headers(res.headers)
  headers.set('Cache-Control',/\.(?:webp|jpg|png|svg|woff2)$/i.test(route)?'private, max-age=86400':'public, max-age=60')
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
 if(route==='/api/prices'){
  const rows=(await Promise.all(ids.map(price))).filter(Boolean)
  if(!rows.length&&retryAfter>Date.now())return new Response('[]',{status:429,headers:{'Retry-After':String(Math.ceil((retryAfter-Date.now())/1000))}})
  if(rows.length===1&&p.get('gallery')===rows[0].id&&retryAfter<=Date.now())return json([{...rows[0],images:await detailImages(rows[0].id).catch(()=>[])}])
  return json(rows)
 }
 return new Response(null,{status:404})
}}
