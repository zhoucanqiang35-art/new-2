// Only request catalog paths. A listing can also contain unrelated cart buttons.
export function parsePrice(html,id,record){
 for(const [tag] of html.matchAll(/<button\b[^>]*\bdata-cart-add\b[^>]*>/gi)){
  const attr=k=>tag.match(new RegExp('data-cart-'+k+'="([^"]+)"'))?.[1]
  if(attr('id')!==record.id||attr('weidian')!==id)continue
  const price=Number(attr('price'))
  if(Number.isFinite(price)&&price>0)return price
 }
 throw Error('No matching price')
}
let products
export async function onRequestGet({request,env}){
 const url=new URL(request.url),id=url.searchParams.get('id')
 if(!/^\d{5,20}$/.test(id))return new Response(null,{status:400})
 try{
  if(!products){
   const rows=await (await env.ASSETS.fetch(new URL('/data/catalog.json',url).href)).json()
   products=new Map(rows.map(({weidianId,id,sourcePath})=>[weidianId,{id,sourcePath}]))
  }
  const row=products.get(id)
  if(!row)return new Response(null,{status:404})
  const upstream=new URL(row.sourcePath,'https://findspreadsheet.com')
  if(upstream.origin!=='https://findspreadsheet.com')throw Error()
  const res=await fetch(upstream.href,{redirect:'error',signal:AbortSignal.timeout(5500),cf:{cacheTtl:300,cacheEverything:true}})
  if(!res.ok)throw Error()
  return Response.json({id,price:parsePrice(await res.text(),id,row)},{headers:{'Cache-Control':'public, max-age=300'}})
 }catch{return new Response(null,{status:503})}
}
