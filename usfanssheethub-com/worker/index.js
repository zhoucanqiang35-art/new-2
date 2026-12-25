import source from './map.json' with {type:'json'}
const paths=new Map(Object.entries(source).map(([id,[url]])=>[url,id]))
const pending=new Map()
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
 if(pending.has(id))return pending.get(id)
 const job=(async()=>{
 const [path,w]=source[id],h=await (await get(path,true)).text()
 const tag=h.match(/<button\b[^>]*data-cart-add[^>]*data-cart-id="\d+"[^>]*>/i)?.[0]||''
 const value=Number(h.match(/class="product-price">\s*([\d.]+)\s*</)?.[1])
 if(!tag.includes('data-cart-id="'+id+'"')||(w&&!tag.includes('data-cart-weidian="'+w+'"'))||value!==Number(tag.match(/data-cart-price="([\d.]+)"/)?.[1])||!(value>0&&value<100000)||value===20028)return null
 const g=h.split('class="product-gallery"')[1]?.split('class="product-price"')[0]||''
 const images=[...new Set([...g.matchAll(/data-src="(\/uploads\/[a-zA-Z0-9_./-]+)"/g)].map(m=>'https://findspreadsheet.com'+m[1]))].slice(0,12)
 const row={id,w,value,images,time:Date.now()};return row
 })().catch(()=>null)
 pending.set(id,job);try{return await job}finally{pending.delete(id)}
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
  const id=p.get('id')
  if(!id||!Object.hasOwn(source,id))return new Response('Product not found',{status:404})
  const res=await env.ASSETS.fetch(request)
  if(res.status!==200||!res.headers.get('content-type')?.includes('text/html'))return res
  return new HTMLRewriter().on('head',{element(e){e.append('<link rel="canonical" href="https://usfanssheethub.com/product/?id='+id+'">',{html:true})}}).transform(res)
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
