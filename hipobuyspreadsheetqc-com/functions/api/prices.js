import paths from '../../src/links.json' with {type:'json'}
export async function onRequestGet({request}){
 const ids=[...new Set(new URL(request.url).searchParams.get('ids')?.split(',')||[])]
 if(ids.length>6||!ids.length||ids.some(id=>!/^\d{7,15}$/.test(id)||!paths[id]))return new Response('Invalid listing',{status:400})
 const prices={}
 await Promise.all(ids.map(async id=>{
 try{
 const url=new URL(paths[id],'https://findspreadsheet.com')
 if(url.origin!=='https://findspreadsheet.com')return
 const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(7500)})
 if(!r.ok)return
 const html=await r.text(),amount=Number(html.match(/property="product:price:amount" content="([0-9.]+)"/)?.[1])
 if(html.match(/class="product-id">\s*ID:\s*(\d+)/)?.[1]===id&&amount>0&&amount<5808)prices[id]={usd:Number((amount/7.26).toFixed(2)),cny:amount}
 }catch{}
 }))
 return Response.json(prices,{headers:{'Cache-Control':'private, max-age=15'}})
}
