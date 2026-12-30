import {readFile,writeFile,rename} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
const base='https://findspreadsheet.com',dir=process.env.LISTING_SNAPSHOT
const file='public/products.json',catalog=JSON.parse(await readFile(file,'utf8'))
const routes={}
const items=new Map(catalog.map(d=>[d.i,d])),prices=new Map()
async function get(path,key){
 if(dir)return readFile(dir+'/'+key,'utf8')
 for(let n=0;n<3;n++){
  try{
   const response=await fetch(base+path,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000)})
   if(!response.ok)throw Error('HTTP '+response.status)
   return await response.text()
  }catch(e){if(n===2)throw e;await wait(1500*(n+1))}
 }
}
const route=p=>p===1?'/AllProducts/?page=1':'/AllProducts/list_42_'+p+'/'
const first=await get(route(1),1)
const script=first.match(/src="(\/template\/cnbuynew\/pc\/static\/js\/script\.js\?v=[.0-9]+)"/)?.[1]
assert(script,'Missing price conversion script')
const rate=Number((await get(script,'rate')).match(/CNY_TO_USD_RATE\s*=\s*([.0-9]+)/)?.[1])
assert(rate>0 && Number.isFinite(rate))
function parse(html,page){
 assert(html.includes('class="active"><a>'+page+'</a>')&&html.includes(script),'Unverified page '+page)
 for(const card of html.split(/<div\s+class="product-card\b[^"]*"/).slice(1)){
  const id=card.match(/^[^>]*data-id="(\d+)"/)?.[1],row=items.get(id)
  if(!row)continue
  const button=card.match(/<button\b[^>]*data-cart-id="\d+"[^>]*>/)?.[0]||''
  const price=Number(card.match(/class="product-price">\s*([.0-9]+)\s*</)?.[1])
  assert(button.includes('data-cart-id="'+id+'"')&&button.includes('data-cart-weidian="'+row.w+'"'),'Unverified ID '+id)
  assert(price>0&&Number.isFinite(price)&&Number(button.match(/data-cart-price="([.0-9]+)"/)?.[1])===price,'Bad price '+id)
  assert(!prices.has(id)||price===prices.get(id),'Conflicting prices '+id)
  prices.set(id,price);routes[id]=[row.w,page]
 }
 return html.includes('/list_42_'+(page+1)+'/"')
}
let next=parse(first,1),page=1
while(next&&page<300){
 const numbers=[page+1,page+2,page+3]
 const data=await Promise.allSettled(numbers.map(p=>get(route(p),p)))
 for(const row of data){
  if(row.status==='rejected')throw row.reason
  next=parse(row.value,++page)
  if(!next)break
 }
 if(!dir)await wait(240)
}
assert(!next&&prices.size===catalog.length,'Incomplete snapshot '+prices.size+'/'+catalog.length)
let changed=0
for(const d of catalog){if(d.p!==prices.get(d.i))changed++;d.p=prices.get(d.i)}
const rates=JSON.parse(await readFile('public/rates.json','utf8'));rates.CNY=rate
for(const [path,value] of [[file,catalog],['public/rates.json',rates]]){
 await writeFile(path+'.tmp',JSON.stringify(value))
 await rename(path+'.tmp',path)
}
await writeFile("public/list-rate.js","export const CNY_PER_USD="+rate+"\n")
console.log({page,rate,matched:prices.size,changed})

await writeFile('server/routes.json',JSON.stringify(routes))
