// Same-origin endpoint on Cloudflare Pages. Only source URLs present in the catalog are allowed.
export async function onRequestGet({params,request,env}){
 if(!/^\d{1,7}$/.test(params.id))return new Response(null,{status:404})
 const catalog=await (await env.ASSETS.fetch(new URL('/catalog.json',request.url))).json()
 const p=catalog.find(p=>p.id===params.id)
 if(!p||!/^\/[a-z0-9-]+\/[a-z0-9_-]+\.html$/i.test(p.sourcePath))return new Response(null,{status:404})
 const root='https://findspreadsheet.com'
 const load=async path=>{
 const res=await fetch(root+path,{redirect:'manual',headers:{Accept:path.startsWith('/qcradar-')?'application/json':'text/html','User-Agent':'LitBuySpreadsheetPicks/1.0 (+https://litbuyspreadsheetpicks.com/)'},cf:{cacheTtl:900,cacheEverything:true},signal:AbortSignal.timeout(5000)})
 if(!res.ok)throw Error('upstream')
 return res.text()}
 const [html,photos]=await Promise.all([load(p.sourcePath).catch(()=>''),load('/qcradar-qc.php?item='+p.weidianId).then(JSON.parse).catch(()=>null)])
 const tag=html.match(new RegExp('data-cart-id="'+p.id+'"[^>]*>'))?.[0]||''
 const value=Number(html.match(/class="product-price">\s*([\d.]+)/)?.[1])
 const amount=tag.includes('data-cart-weidian="'+p.weidianId+'"')&&value===Number(tag.match(/data-cart-price="([\d.]+)"/)?.[1])?value:0
 const images=photos?.status==='ready'&&String(photos.itemId)===p.weidianId?photos.images.filter(i=>!i.isVideo&&i.display).map(i=>new URL(i.display,root)).filter(u=>u.protocol==='https:').map(String):[]
 return Response.json({cny:amount>0?amount:null,usd:amount>0?(amount/7.26).toFixed(2):null,images},{headers:{'Cache-Control':'public,max-age=300'}})
}
