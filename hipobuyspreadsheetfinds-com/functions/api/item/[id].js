// Cloudflare Pages only. Exact catalog IDs restrict requests to known listings.
import catalog from '../../../public/data/catalog.json' with {type:'json'}
import known from '../../../public/data/qc.json' with {type:'json'}
const paths=new Map(catalog.map(x=>[x.weidianId,x.sourcePath]))
const origin='https://findspreadsheet.com'
async function get(path){
 const response=await fetch(origin+path,{signal:AbortSignal.timeout(8000),redirect:'error',cf:{cacheTtl:300,cacheEverything:true}})
 if(!response.ok)throw Error('Upstream unavailable')
 return response
}
async function photos(id){
 if(known[id])return []
 const data=await (await get('/qcradar-qc.php?item='+id)).json()
 if(data.status!=='ready'||String(data.itemId)!==id||data.platform!=='weidian')return []
 return data.images.filter(x=>!x.isVideo&&/^https:\/\/[a-z0-9.-]+\.r2\.cloudflarestorage\.com\//.test(x.display)).map(x=>x.display).slice(0,12)
}
export async function onRequestGet({params:{id}}){
 if(!paths.has(id))return new Response(null,{status:404})
 const qc=await photos(id).catch(()=>[])
 return Response.json({id,qc},{headers:{'Cache-Control':'public,max-age=120,s-maxage=300'}})
}
