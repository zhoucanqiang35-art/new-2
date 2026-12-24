// Both private preview and Pages use the same allowlisted, ID-checked detail reader.
const sources=/*CATALOG*/{}
const recent=new Map(),pending=new Map()
export function extract(html,id){
 const tag=html.match(/<button\b[^>]*\bdata-cart-add\b[^>]*\bdata-cart-weidian=["'][0-9]+["'][^>]*>/i)?.[0]
 if(!tag||!tag.includes('data-cart-weidian="'+id+'"'))throw Error('Different product')
 const value=Number(html.match(/class="product-price">\s*([\d.]+)\s*</)?.[1])
 if(!(value>0&&value<100000)||value===20028||value!==Number(tag.match(/data-cart-price="([\d.]+)"/)?.[1]))throw Error('Price unavailable')
 return value
}
async function read(id){
 const path=sources[id]
 if(typeof path!=='string'||!path.startsWith('/')||path.startsWith('//'))return null
 const hit=recent.get(id)
 if(hit&&Date.now()-hit.time<30000)return hit
 if(pending.has(id))return pending.get(id)
 const job=(async()=>{
  try{
   const r=await fetch('https://findspreadsheet.com'+path,{redirect:'error',headers:{Accept:'text/html','Cache-Control':'no-cache'},signal:AbortSignal.timeout(8500)})
   if(!r.ok)throw Error(String(r.status))
   const price=extract(await r.text(),id)
   const row={id,price,time:Date.now()}
   recent.set(id,row)
   return row
  }catch{return hit?{...hit,stale:true}:null}
 })()
 pending.set(id,job)
 try{return await job}finally{pending.delete(id)}
}
export default {async fetch(request,env){
 const u=new URL(request.url)
 if(u.pathname==='/api/prices'){
  const ids=[...new Set((u.searchParams.get('ids')||'').split(','))]
  if(request.method!=='GET'||ids.length>5||ids.some(k=>!/^\d{8,12}$/.test(k)||!Object.hasOwn(sources,k)))return new Response('Invalid items',{status:400})
  return Response.json((await Promise.all(ids.map(read))).filter(Boolean).map(row=>({...row,ageMs:Date.now()-row.time})),{headers:{'Cache-Control':'no-store'}})
 }
 return env.ASSETS.fetch(request)
}}
