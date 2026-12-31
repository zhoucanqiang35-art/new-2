// One shared rotation across active visitors. Visible items are also refreshed
// directly by /api/prices. Never mix in pre-migration AllProducts data.
export function createFeed(quote,clock=Date.now){
 const ids=quote.ids,limit=6,known=new Set(ids)
 async function rotate(db,now){
  const claim=await db.prepare(
   'INSERT INTO detail_cursor(id,offset,lease) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET offset=(offset+?)%?,lease=excluded.lease WHERE lease<=? RETURNING offset'
  ).bind(limit%ids.length,now+4900,limit,ids.length,now).all()
  if(!claim.results.length)return
  const end=claim.results[0].offset
  const batch=Array.from({length:Math.min(limit,ids.length)},(_,i)=>ids[(end-Math.min(limit,ids.length)+ids.length+i)%ids.length])
  await quote.refresh(batch,db,15000)
 }
 return async function feed(request,db,ctx){
  if(request.method!=='GET')return new Response(null,{status:405})
  const now=clock(),since=Number(new URL(request.url).searchParams.get('since'))||0
  const item=new URL(request.url).searchParams.get('item')
  if(item&&!known.has(item))return new Response(null,{status:400})
  const threshold=Number.isFinite(since)?Math.max(0,since-30000):0
  const [changes,latest]=await db.batch([
   item?db.prepare('SELECT id,cny,checked FROM detail_prices WHERE id=? AND checked>=?').bind(item,threshold)
       :db.prepare('SELECT id,cny,checked FROM detail_prices WHERE checked>=?').bind(threshold),
   db.prepare('SELECT rate,checked FROM detail_prices ORDER BY checked DESC LIMIT 1')
  ])
  const updates=changes.results.map(r=>[r.checked,[[r.id,Number(r.cny)]]])
  const recent=latest.results[0]
  if(!item)ctx.waitUntil(rotate(db,now).catch(e=>console.warn('Detail refresh',e.message)))
  return Response.json({source:'FindspreadsheetDetail',now,rate:Number(recent?.rate)||null,rateTime:recent?.checked||0,updates},{headers:{'Cache-Control':'no-store'}})
 }
}
