const paths=__CATALOG_PATHS__
const listTTL=15000
const pending=new Map()
const json=(x,status=200)=>Response.json(x,{status,headers:{'cache-control':'private, no-store'}})
async function readPrice(id){
 if(pending.has(id))return pending.get(id)
 const task=(async()=>{
  let res
  for(let attempt=0;attempt<2;attempt++){
   res=await fetch('https://findspreadsheet.com'+paths[id],{redirect:'error',signal:AbortSignal.timeout(8500),headers:{Accept:'text/html','Cache-Control':'no-cache'},cf:{cacheTtl:0}})
   if(res.status<500||attempt)break
   await res.body?.cancel()
   await new Promise(resolve=>setTimeout(resolve,800))
  }
  if(!res.ok)throw Error('Source status '+res.status)
  const html=await res.text()
  const actual=html.match(/class="product-id">\s*ID:\s*(\d+)/)?.[1]
  const cny=Number(html.match(/class="product-price">\s*([\d.]+)\s*<\/div>/)?.[1])
  if(id!==actual||!Number.isFinite(cny)||cny<=0)throw Error('Unverified source')
  return {id,cny,checked:Date.now()}
 })()
 pending.set(id,task)
 try{return await task}finally{pending.delete(id)}
}
const recent=new Map()
const priceKey=id=>'https://bbdbuyfinder.com/_cached-prices/'+id
async function cachedPrice(id){
 const last=recent.get(id)
 if(last&&Date.now()-last.checked<4000)return last
 try{
  const hit=await caches.default.match(priceKey(id))
  if(hit){const row=await hit.json();if(row.id===id&&row.checked>(last?.checked||0)){recent.set(id,row);return row}}
 }catch{}
 return last
}
async function prices(url){
 const ids=[...new Set((url.searchParams.get('ids')||'').split(','))]
 if(ids.length>18||ids.some(id=>!/^\d+$/.test(id)||!Object.hasOwn(paths,id)))return json({error:'Invalid item'},400)
 const ttl=ids.length===1&&url.searchParams.get('detail')==='1'?4000:listTTL
 const rows=new Map((await Promise.all(ids.map(cachedPrice))).filter(Boolean).map(r=>[r.id,r]))
 const now=Date.now()
 const queue=ids.filter(id=>now-(rows.get(id)?.checked||0)>ttl)
 const fresh=[]
 for(let i=0;i<queue.length;i+=2){
  const group=await Promise.allSettled(queue.slice(i,i+2).map(readPrice))
  fresh.push(...group)
  if(group.every(r=>r.status==='rejected')&&queue.length>4)break
  if(i+2<queue.length)await new Promise(resolve=>setTimeout(resolve,300))
 }
 const writes=[]
 for(const result of fresh){
  if(result.status==='rejected'){console.warn(String(result.reason));continue}
  const r=result.value
  rows.set(r.id,r)
  recent.set(r.id,r)
  if(typeof caches!=='undefined')writes.push(caches.default.put(priceKey(r.id),Response.json(r,{headers:{'cache-control':'public,max-age=86400'}})).catch(()=>{}))
 }
 await Promise.all(writes)
 return json({prices:[...rows.values()],missing:ids.filter(id=>now-(rows.get(id)?.checked||0)>ttl)})
}
export default {
 async fetch(request,env){
  const url=new URL(request.url)
  if(url.hostname==='www.bbdbuyfinder.com'){url.hostname='bbdbuyfinder.com';return Response.redirect(url.href,301)}
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405})
  if(url.pathname.startsWith('/api/photo/')){
   const id=url.pathname.split('/')[3]
   if(!/^\d+$/.test(id)||!Object.hasOwn(paths,id))return new Response(null,{status:404})
   const origin=routeData.products[id][1]
   if(!/^https:\/\/findspreadsheet\.com\/uploads\//.test(origin))return new Response(null,{status:404})
   try{
    const r=await fetch(origin,{redirect:'error',signal:AbortSignal.timeout(9000),cf:{cacheEverything:true,cacheTtl:86400}})
    const kind=r.headers.get('content-type')||''
    if(r.ok&&/^image\/(jpeg|png|webp|avif)/.test(kind))return new Response(r.body,{headers:{'content-type':kind,'cache-control':'private,max-age=86400','x-content-type-options':'nosniff'}})
   }catch{}
   return new Response(null,{status:404})
  }
  if(url.pathname.startsWith('/api/qc'))return json({error:"Archived images only"},404)
  if(url.pathname==='/api/rates')return getRates()
  if(url.pathname==='/api/options'){
   const id=url.searchParams.get('id')
   if(!/^\d+$/.test(id)||!Object.hasOwn(paths,id))return json({error:'Invalid item'},400)
   try{
    const source=await fetch('https://findspreadsheet.com/api/Goods/getSkuData?weidian_id='+id,{redirect:'error',signal:AbortSignal.timeout(11000)})
    if(!source.ok)throw Error('Options unavailable')
    return json(optionsFor(id,await source.json()))
   }catch{return json({error:'Options unavailable'},503)}
  }
  if(url.pathname==='/api/prices')return prices(url)
  if(url.pathname==='/api/catalog-prices')return json({prices:[...recent.values()]})
  const page=await renderRoute(url,env)
  if(page)return request.method==='HEAD'?new Response(null,{headers:page.headers,status:page.status}):page
  if(env.ASSETS)return env.ASSETS.fetch(request)
  return new Response('Page unavailable',{status:404})
 }
}
