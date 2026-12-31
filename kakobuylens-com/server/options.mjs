export async function readOptions(request,allowed,source=(...args)=>fetch(...args)){
 const id=new URL(request.url).searchParams.get('id')
 if(request.method!=='GET'||!allowed.includes(id))return new Response('Invalid item',{status:400})
 const respond=(state,groups=[])=>Response.json({id,state,groups},{headers:{'Cache-Control':'private,no-store'}})
 try{
 const r=await source('https://findspreadsheet.com/api/Goods/getSkuData?weidian_id='+id,{redirect:'manual',headers:{Accept:'application/json'},signal:AbortSignal.timeout(12000)})
 if(!r.ok)return respond('HTTP '+r.status)
 const obj=await r.json(),d=obj?.data?.weidian_id?obj.data:obj
 if(String(d.weidian_id)!==id)return respond('unconfirmed')
 const groups=(d.specifications?.attrs||[]).map(a=>[String(a.attr_title||'Style').slice(0,70),(a.attr_values||[]).map(v=>[String(v.attr_value??'').trim().slice(0,180),/^https:\/\/si\.geilicdn\.com\/[a-zA-Z0-9.\/_-]+$/.test(v.img)?v.img:'']).filter(x=>x[0])]).filter(g=>g[1].length)
 return respond(groups.length?'verified':'no options',groups)
 }catch(e){return respond(e.name==='TimeoutError'?'timeout':'unavailable')}
}

