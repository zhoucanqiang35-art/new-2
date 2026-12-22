import catalog from '../../public/catalog.json' with {type:'json'}
const ids=new Set(catalog.map(x=>x.id))
export async function onRequestGet({request}){
 const id=new URL(request.url).searchParams.get('id')
 if(!ids.has(id))return new Response(null,{status:404})
 try{
  const r=await fetch('https://findspreadsheet.com/api/Goods/getSkuData?weidian_id='+id,{redirect:'error',signal:AbortSignal.timeout(9500)})
  if(r.ok){
   const data=await r.json()
   if(String(data.weidian_id)===id)return Response.json({weidian_id:id,images:data.images,specifications:data.specifications},{headers:{'Cache-Control':'public,max-age=120'}})
  }
 }catch{}
 return new Response(null,{status:503})
}
