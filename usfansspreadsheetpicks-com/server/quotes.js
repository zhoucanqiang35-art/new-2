export function makeQuotes(paths,source=fetch,clock=Date.now){
 const host='https://findspreadsheet.com',pending=new Map(),recent=new Map()
 async function get(path){
  const r=await source(host+path,{redirect:'error',signal:AbortSignal.timeout(7500),cf:{cacheTtl:0}})
  if(!r.ok)throw Error('upstream')
  return r.text()
 }
 async function cached(key,ttl,read){
  const old=recent.get(key)
  if(old&&clock()-old.at<ttl)return old
  if(pending.has(key))return pending.get(key)
  const task=read().then(value=>{
   const quote={value,at:clock()}
   recent.set(key,quote)
   return quote
  }).finally(()=>pending.delete(key))
  pending.set(key,task)
  return task
 }
 async function detail(id){
  const html=await get(paths[id])
  const amount=Number(html.match(/class="product-price">\s*([\d.]+)\s*</)?.[1])
  const row=html.match(/<button\b[^>]*data-cart-price="[^"]+"[^>]*>/i)?.[0]||''
  const field=k=>row.match(new RegExp('data-cart-'+k+'="([^"]*)"'))?.[1]
  if(!Number.isFinite(amount)||amount<=0||field('weidian')!==id||Number(field('price'))!==amount||field('url')!==host+paths[id])throw Error('identity or amount mismatch')
  return amount
 }
 return async request=>{
  const ids=[...new Set((new URL(request.url).searchParams.get('ids')||'').split(','))]
  if(request.method!=='GET'||ids.length>5||ids.some(id=>!/^\d{7,15}$/.test(id)||!Object.hasOwn(paths,id)))return new Response(null,{status:400})
  const prices={}
  const rate=cached('rate',60000,async()=>{
   const js=await get('/template/cnbuynew/pc/static/js/script.js?v=4.7.7')
   const n=Number(js.match(/CNY_TO_USD_RATE\s*=\s*([\d.]+)/)?.[1])
   if(!(n>0&&Number.isFinite(n)))throw Error('invalid rate')
   return n
  }).catch(()=>recent.get('rate')||{value:7.26})
  await Promise.allSettled(ids.map(async id=>{
   const {value,at}=await cached(id,12000,()=>detail(id))
   prices[id]={cny:value,usd:+(value/(await rate).value).toFixed(2),at}
  }))
  return Response.json({prices},{status:Object.keys(prices).length?200:503,headers:{'Cache-Control':'no-store'}})
 }
}
