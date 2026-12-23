const pricesById=new Map(), priceChecks=new Map(), visibleItems=new Set()
let watched,checking=false,priceTimer
const refreshMs=15000
function setQuote(id,price,at){
 const x=pricesById.get(id)
 if(!x||!Number.isFinite(price)||price<=0||!Number.isFinite(at)||Date.now()-at>86400000||at>Date.now()+60000)return false
 if(x.at>=at)return false
 x.at=at
 const changed=x.cn!==price
 x.cn=price;x.u=+(price/7.26).toFixed(2)
 return changed
}
function initPrices(){
 for(const x of data)pricesById.set(x.id,x)
 try{for(const [id,p] of Object.entries(JSON.parse(localStorage.checkPricesV1||'{}')))setQuote(id,...p)}catch{}
 watched=new IntersectionObserver(entries=>{
  for(const e of entries){
   if(e.isIntersecting&&e.target.isConnected)visibleItems.add(e.target)
   else visibleItems.delete(e.target)
  }
  if(catalog)qcList()
  schedulePriceCheck()
 })
 function resume(){
  if(document.hidden)return
  priceChecks.clear()
  if(catalog)qcList()
  schedulePriceCheck()
 }
 window.addEventListener('pageshow',e=>{if(e.persisted)resume()})
 window.addEventListener('online',resume)
 document.addEventListener('visibilitychange',resume)
 window.addEventListener('storage',e=>{
  if(e.key!=='checkPricesV1'||!e.newValue)return
  let changed=false
  try{for(const [id,p] of Object.entries(JSON.parse(e.newValue)))if(setQuote(id,...p))changed=true}catch{}
  if(changed)redrawPrices()
  else priceBadges()
 })
 if(page==='product'||page==='how-to-buy')schedulePriceCheck()
}
function redrawPrices(){
 if(catalog)paint()
 for(const el of document.querySelectorAll('.similar [data-price-id]'))el.querySelector('.price').textContent=money(pricesById.get(el.dataset.priceId))
 if(page==='product')document.querySelectorAll('#pd .cost').forEach(el=>el.textContent=money(pricesById.get(params.get('id'))))
 if(page==='how-to-buy')document.querySelectorAll('.sampleItem strong').forEach(el=>el.textContent=money(pricesById.get('7857789312')))
}
function observePrices(){
 if(!watched)return
 priceBadges();watched.disconnect();visibleItems.clear()
 document.querySelectorAll('[data-price-id]').forEach(el=>watched.observe(el))
 schedulePriceCheck()
}
function schedulePriceCheck(delay=120){
 clearTimeout(priceTimer);priceTimer=setTimeout(verifyPrices,delay)
}
async function verifyPrices(){
 if(document.hidden||checking)return
 const ids=new Set()
 if(page==='product')ids.add(params.get('id'))
 if(isHome&&!$('setPanel')?.hidden)for(const [n] of styles)ids.add(data.find(x=>x.n===n)?.id)
 if(page==='how-to-buy')ids.add('7857789312')
 for(const el of visibleItems)if(el.isConnected)ids.add(el.dataset.priceId)
 const now=Date.now()
 const due=[...ids].filter(id=>pricesById.has(id)).sort((a,b)=>(priceChecks.get(a)||0)-(priceChecks.get(b)||0))
 if(!due.length)return
 const batch=due.filter(id=>now-(priceChecks.get(id)||0)>=refreshMs).slice(0,4)
 if(!batch.length){schedulePriceCheck(Math.max(100,priceChecks.get(due[0])+refreshMs-now));return}
 checking=true
 for(const id of batch)priceChecks.set(id,now)
 const confirmed=new Set()
 try{
  const r=await fetch('/api/prices?ids='+batch.join(','),{cache:'no-store',signal:AbortSignal.timeout(16500)})
  if(!r.ok||!r.headers.get('content-type')?.includes('application/json'))return
  let changed=false
  for(const [id,p] of Object.entries(await r.json()))if(batch.includes(id)&&Number.isFinite(p[0])&&p[0]>0){confirmed.add(id);if(setQuote(id,p[0],now))changed=true}
  try{let savedPrices=JSON.parse(localStorage.checkPricesV1||'{}');for(const id of batch){const x=pricesById.get(id);if(x.at)savedPrices[id]=[x.cn,x.at]}localStorage.checkPricesV1=JSON.stringify(savedPrices)}catch{}
  if(changed)redrawPrices()
 }catch{}finally{for(const id of batch)pricesById.get(id).failed=!confirmed.has(id)
 priceBadges();checking=false;schedulePriceCheck()}
}
