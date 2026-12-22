// Only known FindSpreadsheet listings are eligible. Never forward visitor headers.
export function makePrices(index, fetchSource=fetch) {
 const source='https://findspreadsheet.com'
 const unpack=html=>Array.from(html.matchAll(/<button\b[^>]*\bdata-cart-price="[^"]+"[^>]*>/gi),m=>
  Object.fromEntries(Array.from(m[0].matchAll(/data-cart-([a-z]+)="([^"]*)"/gi),a=>[a[1],a[2]])))
 const valid=(row,id)=>row?.weidian===id&&index[id]?.[0]===row.id&&Number.isFinite(+row.price)&&+row.price>0
 const pending=new Map()
 async function read(path,parse){
  if(pending.has(path))return pending.get(path)
  const task=(async()=>{
   const key=new Request(source+path)
   const cache=globalThis.caches?.default
   const hit=await cache?.match(key).catch(()=>null)
   if(hit)return hit.json()
   const r=await fetchSource(source+path,{redirect:'error',signal:AbortSignal.timeout(6500),cf:{cacheTtl:0}})
   if(!r.ok)throw Error('upstream '+r.status)
   const values=parse(await r.text())
   if(!Object.keys(values).length)throw Error('no match')
   const result={values,at:Date.now()}
   if(cache)await cache.put(key,Response.json(result,{headers:{'Cache-Control':'public,max-age=15'}})).catch(()=>{})
   return result
  })()
  pending.set(path,task)
  try{return await task}finally{pending.delete(path)}
 }
 function page(n){
  return read('/AllProducts/'+(n===1?'':'list_42_'+n+'/'),html=>{
   const out={}
   for(const row of unpack(html))if(valid(row,row.weidian))out[row.weidian]=+row.price
   return out
  })
 }
 function detail(id){
  return read(index[id][1],html=>{
   const row=unpack(html)[0]
   const n=Number(html.match(/class="product-price">\s*([0-9.]+)\s*</)?.[1])
   return valid(row,id)&&+row.price===n?{[id]:n}:{}
  })
 }
 return async function handle(request){
  const url=new URL(request.url)
  const ids=[...new Set((url.searchParams.get('ids')||'').split(','))]
  const focus=url.searchParams.get('detail')
  if(request.method!=='GET'||ids.length>6||ids.some(id=>!/^\d{7,15}$/.test(id)||!Object.hasOwn(index,id))||(focus!==null&&!ids.includes(focus)))return new Response(null,{status:400})
  const pages=new Set(ids.map(id=>index[id][2]))
  const listing={},details={}
  const collect=async n=>{
   const r=await page(n)
   for(const [id,value] of Object.entries(r.values))listing[id]=[value,r.at]
  }
  await Promise.allSettled([...Array.from(pages,collect),...(focus?[detail(focus).then(r=>{details[focus]=[r.values[focus],r.at]})]:[])])
  // Newly added items can shift an existing listing onto the next page.
  const next=new Set(ids.filter(id=>!listing[id]).map(id=>index[id][2]+1).filter(n=>!pages.has(n)))
  if(next.size&&Object.keys(listing).length)await Promise.allSettled(Array.from(next,collect))
  return Response.json({listing,details},{status:Object.keys(listing).length||Object.keys(details).length?200:503,headers:{'Cache-Control':'no-store'}})
 }
}
