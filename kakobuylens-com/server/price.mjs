// The AllProducts listing can disagree with the product page. Use the latter
// for both cards and details, with the same conversion used by its script.
const origin='https://findspreadsheet.com'
export function parseDetail(html,id,path,number){
 const script=html.match(/src="(\/template\/cnbuynew\/pc\/static\/js\/script\.js(?:\?v=[\d.]+)?)"/)?.[1]
 const actual=html.match(/class="product-id">\s*ID:\s*(\d+)/)?.[1]
 const tag=html.match(/<button\b[^>]*data-cart-id="\d+"[^>]*>/i)?.[0]||''
 const field=k=>tag.match(new RegExp('data-cart-'+k+'="([^"]+)"'))?.[1]
 const cny=Number(html.match(/class="product-price">\s*([\d.]+)\s*<\/div>/)?.[1])
 if(!script||actual!==id||field('weidian')!==id||field('id')!==String(number)||
    !field('url')||new URL(field('url'),origin).href!==origin+path||
    !(cny>0&&Number.isFinite(cny))||Number(field('price'))!==cny)throw Error('unverified detail')
 return {cny,script}
}
export function createService(paths,source=(...args)=>fetch(...args),now=Date.now){
 const jobs=new Map(),recent=new Map()
 let pausedUntil=0
 async function read(path){
  if(now()<pausedUntil)throw Error('source 503')
  const res=await source(origin+path,{headers:{'Cache-Control':'no-cache','Accept':'*/*'},redirect:'manual',cf:{cacheTtl:0},signal:AbortSignal.timeout(9000)})
  if(!res.ok){
   if(res.status===403||res.status===429)pausedUntil=now()+Math.max(60000,Math.min(600000,Number(res.headers?.get('Retry-After'))*1000||0))
   throw Error('source '+res.status)
  }
  return res.text()
 }
 async function once(key,ttl,fn){
  const old=recent.get(key)
  if(old&&now()-old.at<ttl)return old
  if(jobs.has(key))return jobs.get(key)
  const promise=fn().then(value=>{const row={value,at:now()};recent.set(key,row);return row}).finally(()=>jobs.delete(key))
  jobs.set(key,promise);return promise
 }
 async function price(id,ttl){
  const [path,number]=paths[id]
  const {value:{cny,script},at}=await once(id,ttl,async()=>parseDetail(await read(path),id,path,number))
  const {value:rate}=await once(script,20000,async()=>{
   const r=Number((await read(script)).match(/CNY_TO_USD_RATE\s*=\s*([\d.]+)/)?.[1])
   if(!Number.isFinite(r)||r<=0)throw Error('missing rate')
   return r
  })
  return {cny,rate,usd:+(cny/rate).toFixed(2),at}
 }
 async function refresh(ids,db,ttl){
  const prices={},errors={}
  const results=await Promise.allSettled(ids.map(async id=>{prices[id]=await price(id,ttl)}))
  results.forEach((r,i)=>{if(r.status==='rejected')errors[ids[i]]=/^(source \d+|unverified detail|missing rate)$/.test(r.reason?.message)?r.reason.message:r.reason?.name||'unavailable'})
  const writes=Object.entries(prices)
  if(db&&writes.length)try{
   await db.batch(writes.map(([id,v])=>db.prepare(
    'INSERT INTO detail_prices(id,cny,rate,checked) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET cny=excluded.cny,rate=excluded.rate,checked=excluded.checked WHERE excluded.checked>detail_prices.checked'
   ).bind(id,String(v.cny),String(v.rate),v.at)))
  }catch{console.warn('Detail price persistence unavailable')}
  return {prices,errors}
 }
 const quote=async(request,db)=>{
  const url=new URL(request.url),ids=[...new Set((url.searchParams.get('ids')||'').split(','))]
  if(request.method!=='GET'||ids.length>6||ids.some(id=>!Object.hasOwn(paths,id)))return new Response(null,{status:400})
  const {prices,errors}=await refresh(ids,db,ids.length===1?1800:6500)
  return Response.json({source:'FindspreadsheetDetail',prices,errors,retryAfter:Math.max(0,Math.ceil((pausedUntil-now())/1000)),missing:ids.filter(id=>!prices[id])},{headers:{'cache-control':'private,no-store'}})
 }
 quote.refresh=refresh
 quote.ids=Object.keys(paths)
 return quote
}
