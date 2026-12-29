export function parseListing(html){
 const script=html.match(/src="(\/template\/cnbuynew\/pc\/static\/js\/script\.js(?:\?v=[\d.]+)?)"/)?.[1]
 if(!script)throw Error('no script')
 const items=new Map()
 for(const block of html.split(/<div\b[^>]*class="product-card\b[^"]*"/i).slice(1)){
  const number=block.match(/^[^>]*\bdata-id="(\d+)"/)?.[1]
  const tag=block.match(/<button\b[^>]*data-cart-weidian="\d+"[^>]*>/i)?.[0]||''
  const field=k=>tag.match(new RegExp('data-cart-'+k+'="([^"]+)"'))?.[1]
  const id=field('weidian'),path=field('url')?.replace(/^https:\/\/findspreadsheet\.com\//,'/')
  const cny=Number(block.match(/class="product-price"[^>]*>\s*([\d.]+)\s*</)?.[1])
  if(!id||!number||number!==field('id')||!path||!Number.isFinite(cny)||cny<=0)continue
  items.set(number,{id,path,cny})
 }
 return {items,script}
}
const origin='https://findspreadsheet.com'
export function createService(paths,source=fetch,now=Date.now){
 const jobs=new Map(),recent=new Map()
 async function read(path){
  const res=await source(origin+path,{headers:{'Cache-Control':'no-cache','Accept':'*/*'},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(9500)})
  if(!res.ok)throw Error('source '+res.status)
  return res.text()
 }
 async function once(key,ttl,fn){
  const old=recent.get(key)
  if(old&&now()-old.at<ttl)return old
  if(jobs.has(key))return jobs.get(key)
  const promise=fn().then(value=>{const row={value,at:now()};recent.set(key,row);return row}).finally(()=>jobs.delete(key))
  jobs.set(key,promise);return promise
 }
 const moved=new Map()
 async function price(id,ttl){
  const [path,number,page]=paths[id]
  const start=moved.get(id)||page
  for(const index of new Set([start,page,start+1,start-1])){
   if(!Number.isInteger(index)||index<1)continue
   const route=index===1?'/AllProducts/':'/AllProducts/list_42_'+index+'/'
   const listing=await once(route,ttl,async()=>parseListing(await read(route)))
   const {items,script}=listing.value,item=items.get(number)
   if(item?.id!==id||item.path!==path)continue
   moved.set(id,index)
   const rate=await once(script,60000,async()=>{
    const r=Number((await read(script)).match(/CNY_TO_USD_RATE\s*=\s*([\d.]+)/)?.[1])
    if(!Number.isFinite(r)||r<=0)throw Error('missing rate')
    return r
   })
   return {cny:item.cny,rate:rate.value,usd:Number((item.cny/rate.value).toFixed(2)),at:listing.at,page:index}
  }
  throw Error('mismatch')
 }
 return async request=>{
  const url=new URL(request.url),ids=[...new Set((url.searchParams.get('ids')||'').split(','))]
  if(request.method!=='GET'||ids.length>6||ids.some(id=>!Object.hasOwn(paths,id)))return new Response(null,{status:400})
  const prices={},errors={}
  const results=await Promise.allSettled(ids.map(async id=>{prices[id]=await price(id,ids.length===1?3500:12000)}))
  results.forEach((r,i)=>{if(r.status==='rejected')errors[ids[i]]=/^(source \d+|mismatch|missing rate|no script)$/.test(r.reason?.message)?r.reason.message:r.reason?.name||'unavailable'})
  return Response.json({source:"AllProducts",prices,errors,missing:ids.filter(id=>!prices[id])},{headers:{'cache-control':'private,no-store'}})
 }
}
