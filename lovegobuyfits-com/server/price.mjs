const origin='https://findspreadsheet.com'
export function createService(paths,source=fetch,now=Date.now){
 const jobs=new Map(),recent=new Map()
 async function read(path){
  const res=await source(origin+path,{headers:{'Cache-Control':'no-cache'},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(9500)})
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
 async function price(id){
  const [path,number]=paths[id]
  try{return await readPrice(id,path,number)}catch(e){
   const alternate={'7857257636':'5935','7854237791':'5936','7857127430':'5937'}[id]
   if(!alternate)throw e
   return readPrice(id,path.replace('-'+number+'.html','-'+alternate+'.html'),alternate)
  }
 }
 async function readPrice(id,path,number){
  const html=await read(path)
  const tag=html.match(/<button\b[^>]*data-cart-weidian="\d+"[^>]*>/i)?.[0]||''
  const field=k=>tag.match(new RegExp('data-cart-'+k+'="([^"]+)"'))?.[1]
  const n=Number(html.match(/class="product-price">\s*([\d.]+)\s*</)?.[1])
  if(html.match(/class="product-id">\s*ID:\s*(\d+)/)?.[1]!==id||field('weidian')!==id||field('id')!==number||![path,origin+path].includes(field('url'))||Number(field('price'))!==n||!Number.isFinite(n)||n<=0)throw Error('mismatch')
  const script=html.match(/src="(\/template\/cnbuynew\/pc\/static\/js\/script\.js(?:\?v=[\d.]+)?)"/)?.[1]
  if(!script)throw Error('no script')
  const rate=await once(script,60000,async()=>{
   const r=Number((await read(script)).match(/CNY_TO_USD_RATE\s*=\s*([\d.]+)/)?.[1])
   if(!Number.isFinite(r)||r<=0)throw Error('missing rate')
   return r
  })
  return {cny:n,rate:rate.value,usd:Number((n/rate.value).toFixed(2))}
 }
 return async request=>{
  const url=new URL(request.url),ids=[...new Set((url.searchParams.get('ids')||'').split(','))]
  if(request.method!=='GET'||ids.length>6||ids.some(id=>!Object.hasOwn(paths,id)))return new Response(null,{status:400})
  const prices={}
  await Promise.allSettled(ids.map(async id=>{const r=await once(id,ids.length===1?3500:12000,()=>price(id));prices[id]={...r.value,at:r.at}}))
  return Response.json({prices,missing:ids.filter(id=>!prices[id])},{headers:{'cache-control':'private,no-store'}})
 }
}
