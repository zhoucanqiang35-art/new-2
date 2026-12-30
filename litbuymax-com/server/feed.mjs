const base='https://findspreadsheet.com'
const route=n=>n===1?'/AllProducts/?page=1':'/AllProducts/list_42_'+n+'/'
const read=async (source,path)=>{
 const r=await source(base+path,{redirect:'error',cache:'no-store',headers:{Accept:'*/*','Cache-Control':'no-cache'},signal:AbortSignal.timeout(10500)})
 if(!r.ok)throw Error('upstream '+r.status)
 return r.text()
}
export function parse(html,page,index){
 if(!html.includes('class="active"><a>'+page+'</a>'))throw Error('wrong page')
 const script=html.match(/src="(\/template\/cnbuynew\/pc\/static\/js\/script\.js(?:\?v=[.0-9]+)?)"/)?.[1]
 if(!script)throw Error('missing script')
 const rows=[]
 for(const card of html.split(/<div\s+class="product-card\b[^"]*"/).slice(1)){
  const id=card.match(/^[^>]*data-id="(\d+)"/)?.[1],row=index[id]
  if(!row)continue
  const button=card.match(/<button\b[^>]*data-cart-id="\d+"[^>]*>/)?.[0]||''
  const price=Number(card.match(/class="product-price">\s*([.0-9]+)\s*</)?.[1])
  if(button.includes('data-cart-id="'+id+'"')&&button.includes('data-cart-weidian="'+row[0]+'"')&&
     price>0&&Number.isFinite(price)&&Number(button.match(/data-cart-price="([.0-9]+)"/)?.[1])===price)rows.push([id,price])
 }
 if(!rows.length&&Object.values(index).some(x=>x[1]===page))throw Error('no matching items')
 return {rows,script,next:html.includes('/list_42_'+(page+1)+'/"')}
}
export function createFeed(index,source=fetch,clock=Date.now){
 const total=Math.max(...Object.values(index).map(x=>x[1]))
 const rates=new Map()
 async function exchange(path){
  let r=rates.get(path)
  if(!r||clock()-r.time>60000){
   const value=read(source,path).then(s=>{
    const n=Number(s.match(/CNY_TO_USD_RATE\s*=\s*([.0-9]+)/)?.[1])
    if(!Number.isFinite(n)||n<=0)throw Error('invalid exchange rate')
    return n
   }).catch(e=>{rates.delete(path);throw e})
   rates.set(path,r={time:clock(),value})
  }
  return r.value
 }
 async function refresh(db,pages,now){
  // Leases stop simultaneous tabs and isolates from repeatedly fetching the same page.
  const claims=await db.batch(pages.map(p=>db.prepare(
   'INSERT INTO price_pages(page,lease) VALUES(?,?) ON CONFLICT(page) DO UPDATE SET lease=excluded.lease WHERE lease<=? AND checked<=? RETURNING page'
  ).bind(p,now+26000,now,now-12000)))
  await Promise.all(claims.flatMap(({results})=>results.map(async ({page})=>{
   try{
    const {rows,script,next}=parse(await read(source,route(page)),page,index)
    const rate=await exchange(script)
    await db.prepare('UPDATE price_pages SET checked=?,lease=0,payload=?,rate=? WHERE page=? AND lease=?')
     .bind(now,JSON.stringify({rows,next}),String(rate),page,now+26000).run()
   }catch(e){console.warn('All Products',page,e.message)}
  })))
 }
 return async function feed(request,db,ctx){
  const url=new URL(request.url),now=clock(),ids=(url.searchParams.get('ids')||'').split(',').filter(Boolean)
  if(request.method!=='GET'||ids.length>32||ids.some(id=>!Object.hasOwn(index,id)))return new Response(null,{status:400})
  const since=Number(url.searchParams.get('since'))||0
  const records=(await db.prepare('SELECT * FROM price_pages').all()).results
  const meta=new Map(),loc=new Map(),updates=[]
  let last=total,rateTime=0,rate=null
  for(const r of records){
   meta.set(r.page,r)
   if(!r.checked)continue
   const {rows,next}=JSON.parse(r.payload)
   if(next)last=Math.max(last,r.page+1)
   if(r.checked>rateTime){rateTime=r.checked;rate=Number(r.rate)}
   for(const [id] of rows)if(!loc.has(id)||meta.get(loc.get(id)).checked<r.checked)loc.set(id,r.page)
   if(r.checked>=since-30000)updates.push([r.checked,rows])
  }
  const ready=(n,ttl)=>!(meta.get(n)?.lease>now)&&now-(meta.get(n)?.checked||0)>=ttl
  const priority=[...new Set(ids.map(id=>loc.get(id)||index[id][1]))].filter(n=>ready(n,12000))
   .sort((a,b)=>(meta.get(a)?.checked||0)-(meta.get(b)?.checked||0))
  const oldest=Array.from({length:last},(_,i)=>i+1).filter(n=>ready(n,65000)).sort((a,b)=>(meta.get(a)?.checked||0)-(meta.get(b)?.checked||0))
  const work=[...new Set([...priority.slice(0,3),...oldest,...priority])].slice(0,6)
  if(work.length)ctx.waitUntil(refresh(db,work,now))
  return Response.json({now,rate,rateTime,updates},{headers:{'Cache-Control':'no-store'}})
 }
}
