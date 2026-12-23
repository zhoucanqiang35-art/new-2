const pending=new Map(), recent=new Map()
export function parsePrice(html,id,n){
 const tag=html.match(/<button\b[^>]*\bdata-cart-price="[^"]+"[^>]*>/i)?.[0]||''
 const attrs=Object.fromEntries(Array.from(tag.matchAll(/data-cart-([a-z]+)="([^"]+)"/g),m=>[m[1],m[2]]))
 const price=Number(html.match(/class="product-price">\s*([0-9.]+)\s*</)?.[1])
 if(attrs.id!==n||attrs.weidian!==id||+attrs.price!==price||!Number.isFinite(price)||price<=0)throw Error('Unverified price')
 return price
}
async function check(id){
 const [n,path]=index[id],prev=recent.get(id)
 if(prev&&Date.now()-prev[1]<4000)return prev
 if(pending.has(id))return pending.get(id)
 const task=(async()=>{
  const url='https://findspreadsheet.com'+path
  const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(12000),headers:{'Cache-Control':'no-cache'},cf:{cacheTtl:0,cacheEverything:false}})
  if(!r.ok)throw Error('upstream')
  const p=[parsePrice(await r.text(),id,n),Date.now()]
  recent.set(id,p);return p
 })()
 pending.set(id,task)
 try{return await task}finally{pending.delete(id)}
}
export default {
 async fetch(request,env){
  const url=new URL(request.url)
  if(['/api/qc','/api/specs'].includes(url.pathname))return metadataApi(request,url)
  if(url.pathname!=='/api/prices')return storefront(request,env,url)
  const ids=[...new Set((url.searchParams.get('ids')||'').split(','))]
  if(request.method!=='GET'||ids.length>4||ids.some(id=>!Object.hasOwn(index,id)))return new Response(null,{status:400})
  const out={}
  await Promise.allSettled(ids.map(async id=>{out[id]=await check(id)}))
  return Response.json(out,{status:Object.keys(out).length?200:503,headers:{'Cache-Control':'no-store'}})
 }
}
