// Hydrate both the first paint and the browser entry from the same verified record.
export async function storedDetail(db,id){
 if(!db)return null
 try{
  const row=await db.prepare('SELECT cny,checked,(SELECT rate FROM detail_prices ORDER BY checked DESC LIMIT 1) AS rate FROM detail_prices WHERE id=?').bind(id).first()
  if(!row)return null
  const cny=Number(row.cny),rate=Number(row.rate),at=Number(row.checked)
  const usd=+(cny/rate).toFixed(2)
  if(![cny,rate,at,usd].every(v=>Number.isFinite(v)&&v>0)||at>Date.now()+60000)return null
  return {cny,rate,usd,at}
 }catch{return null}
}
export function hydrateDetail(html,id,v){
 if(!v||!html)return html
 const entry=/<script type="application\/json" id="entry">([^<]+)<\/script>/
 const match=html.match(entry)
 if(!match)return html
 const item=JSON.parse(match[1])
 if(item.id!==id)return html
 item.u=v.usd;item.yuan=v.cny;item.verified=v
 const tag='<b class="price" data-price="'+id+'" data-usd="'+v.usd+'" data-yuan="'+v.cny+'">≈ $'+v.usd.toFixed(2)+'</b>'
 return html.replace(/<b class="price"[^>]*>[^<]*<\/b>/,()=>tag)
  .replace(entry,()=>'<script type="application/json" id="entry">'+JSON.stringify(item).replaceAll('<','\\u003c')+'</script>')
}
