const key='sg-checked-prices'
let cache={}
try{cache=JSON.parse(sessionStorage.getItem(key)||'{}')||{}}catch{}
export function latest(id,fallback){
 const row=cache[id]
 return row?.expires>Date.now()&&Number.isFinite(row.price)&&row.price>0?String(row.price):fallback
}
export async function checkPrice(id){
 if(!import.meta.env.PUBLIC_LIVE_API || import.meta.env.PUBLIC_LIVE_API!=='true')return
 try{
  const res=await fetch('/api/price?id='+id,{signal:AbortSignal.timeout(7000)})
  if(!res.ok)return
  const data=await res.json()
  if(data.id!==id||!Number.isFinite(data.price)||data.price<=0)return
  cache[id]={price:data.price,expires:Date.now()+300000}
  window.dispatchEvent(new Event('sg-price'))
  sessionStorage.setItem(key,JSON.stringify(cache))
 }catch{}
}
