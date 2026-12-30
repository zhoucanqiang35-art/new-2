const origin='https://findspreadsheet.com'
export const listPath=n=>'/AllProducts/'+(n===1?'':'list_42_'+n+'/')
export function readPage(html){
 const script=html.match(/src="(\/template\/cnbuynew\/pc\/static\/js\/script\.js(?:\?v=[\d.]+)?)"/)?.[1]
 if(!script)throw Error('Missing storefront currency script')
 const rows=new Map()
 for(const card of html.split(/<div class="product-card\b/).slice(1)){
  const tag=card.match(/<button\b[^>]*data-cart-weidian="\d+"[^>]*>/i)?.[0]||''
  const field=k=>tag.match(new RegExp('data-cart-'+k+'="([^"]+)"'))?.[1]
  const id=field('weidian'),number=field('id')
  const cny=Number(card.match(/class="product-price"[^>]*>\s*([\d.]+)\s*</)?.[1])
  if(!id||!number||!Number.isFinite(cny)||cny<=0||Number(field('price'))!==cny)continue
  const url=new URL(field('url'),origin)
  if(url.origin!==origin||!/^\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.%-]+\.html$/.test(url.pathname)||card.match(/data-id="(\d+)"/)?.[1]!==number)continue
  rows.set(id+':'+number,{id,number,path:url.pathname,cny})
 }
 if(!rows.size&&!html.includes('data-cart-weidian=""'))throw Error('Empty AllProducts page')
 return {rows,script}
}
export function readRate(source){
 const rate=Number(source.match(/CNY_TO_USD_RATE\s*=\s*([\d.]+)/)?.[1])
 if(!Number.isFinite(rate)||rate<=0)throw Error('Invalid rate')
 return rate
}
export function createService(paths,source=fetch,now=Date.now){
 const jobs=new Map(),recent=new Map(),found=new Map()
 let cooldown=0
 async function once(path,ttl,parse){
  const old=recent.get(path)
  if(old&&now()-old.at<ttl)return old
  if(jobs.has(path))return jobs.get(path)
  if(now()<cooldown)throw Error('Retry later')
  const promise=(async()=>{
   const res=await source(origin+path,{headers:{'Cache-Control':'no-cache',Accept:'*/*'},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8500)})
   if([429,403].includes(res.status))cooldown=now()+60000
   if(!res.ok)throw Error('Source '+res.status)
   const value=parse(await res.text())
   const row={value,at:now()};recent.set(path,row);return row
  })().finally(()=>jobs.delete(path))
  jobs.set(path,promise);return promise
 }
 async function price(id){
  const [initial,number]=paths[id],key=id+':'+number
  const start=found.get(key)||initial
  for(const n of new Set([start,start+1,start-1,initial])){
   if(n<1)continue
   const page=await once(listPath(n),8000,readPage)
   for(const k of page.value.rows.keys())found.set(k,n)
   const item=page.value.rows.get(key)
   if(!item)continue
   const {value:rate}=await once(page.value.script,30000,readRate)
   return {cny:item.cny,usd:Number((item.cny/rate).toFixed(2)),rate,at:page.at}
  }
  throw Error('Unmatched AllProducts listing')
 }
 return async request=>{
  const url=new URL(request.url),ids=[...new Set((url.searchParams.get('ids')||'').split(','))]
  if(request.method!=='GET'||ids.length>6||ids.some(id=>!Object.hasOwn(paths,id)))return new Response(null,{status:400})
  const prices={}
  await Promise.allSettled(ids.map(async id=>{prices[id]=await price(id)}))
  return Response.json({source:'AllProducts',prices,missing:ids.filter(id=>!prices[id])},{headers:{'cache-control':'private,no-store'}})
 }
}
