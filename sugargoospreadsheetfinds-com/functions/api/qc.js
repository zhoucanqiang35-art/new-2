export async function onRequestGet({request}){
 const id=new URL(request.url).searchParams.get('id')
 if(!/^\d{5,20}$/.test(id))return new Response(null,{status:400})
 try{
 const r=await fetch('https://findspreadsheet.com/qcradar-qc.php?item='+id,{signal:AbortSignal.timeout(6500)})
 if(!r.ok)throw Error()
 const data=await r.json()
 if(String(data.itemId)!==id||!['none','ready','pending'].includes(data.status))throw Error()
 return Response.json({status:data.status,images:(data.images||[]).filter(i=>!i.isVideo&&(i.display||i.url)).map(i=>new URL(i.display||i.url,'https://findspreadsheet.com').href).filter(s=>s.startsWith('https://'))},{headers:{'Cache-Control':'public, max-age=300'}})
 }catch{return new Response(null,{status:503})}
}
