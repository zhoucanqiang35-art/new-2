import {listUSD} from './shared.js'
const quotes=new Map(),unverified=new Set()
try {for(const [id,q] of JSON.parse(sessionStorage.getItem('daily-allproducts-16')||'[]'))if(Date.now()-q.time<3600000)quotes.set(id,q)}catch{}
export const dollar=item=>quotes.get(item.id)?.usd??listUSD(item.price)
export function watchPrices(paint){
 const selector='[data-price-id]', visible=new Set(), busy=new Set(),attempt=new Map()
 const detail=document.querySelector('[data-product]')?.dataset.product
 const lookPrices=document.querySelector('[data-look]')?.dataset.look!==undefined ? [...document.querySelectorAll('[data-look] [data-price-id]')] : []
 let jobs=0
 function update(el){
  const id=el.dataset.priceId,q=quotes.get(id)
  if(q){el.dataset.priceCny=q.cny;el.dataset.usd=q.usd}
  const fresh=q&&!unverified.has(id)&&Date.now()-q.time<(id===detail?20000:30000)
  el.dataset.current=fresh?'yes':'no'
  el.title=fresh?'Findspreadsheet · '+new Date(q.at).toLocaleTimeString():'≈ Last available price'
  paint(el)
 }
 async function load(ids){
  const pending=new Set(ids)
  jobs++
  for(const id of ids){busy.add(id);attempt.set(id,Date.now())}
  try{
   const res=await fetch('/api/prices/?ids='+ids.join(','),{cache:'no-store',signal:AbortSignal.timeout(21000)})
   if(!res.ok)return
   const {prices,source}=await res.json()
   if(source!=='AllProducts')return
   let changed=false
   for(const id of ids){
    const p=prices[id]
    if(!(p?.usd>0&&p.cny>0))continue
    pending.delete(id)
    unverified.delete(id)
    changed ||= quotes.get(id)?.usd!==p.usd
    quotes.set(id,{...p,time:Date.now()-Math.max(0,Date.parse(res.headers.get('Date'))-p.at||0)})
    window.dispatchEvent(new CustomEvent("daily-price",{detail:{id,p}}))
    document.querySelectorAll('[data-price-id="'+id+'"]').forEach(update)
   }
   if(changed)window.dispatchEvent(new Event('fits-price'))

  }catch{}finally{
   for(const id of pending){
    unverified.add(id)
    const old=quotes.get(id)
    if(old)old.time=0
    document.querySelectorAll('[data-price-id="'+id+'"]').forEach(update)
   }
   try{sessionStorage.setItem('daily-allproducts-16',JSON.stringify([...quotes]))}catch{}
   jobs--
   ids.forEach(id=>busy.delete(id))
   pump()
  }
 }
 function pump(){
  if(document.hidden)return
  const ids=new Set(detail?[detail]:[])
  if(detail&&quotes.has(detail)&&Date.now()-quotes.get(detail).time>=20000){
   document.querySelectorAll('[data-price-id="'+detail+'"]').forEach(el=>{if(el.dataset.current==='yes')update(el)})
  }
  for(const el of [...visible,...lookPrices]){
   if(!el.isConnected){visible.delete(el);continue}
   ids.add(el.dataset.priceId)
   if(el.dataset.current==='yes'&&Date.now()-quotes.get(el.dataset.priceId).time>=(el.dataset.priceId===detail?20000:30000))update(el)
  }
  const todo=[...ids].sort((a,b)=>(attempt.get(a)||0)-(attempt.get(b)||0)).filter(id=>!busy.has(id)&&Date.now()-(attempt.get(id)||0)>=(id===detail?9000:15000))
  while(jobs<2&&todo.length)void load(todo.splice(0,todo[0]===detail?1:6))
 }
 const io=new IntersectionObserver(entries=>{
  for(const e of entries)e.isIntersecting?visible.add(e.target):visible.delete(e.target)
  pump()
 })
 function track(el){update(el);io.observe(el)}
 document.querySelectorAll(selector).forEach(track)
 new MutationObserver(changes=>{
  for(const c of changes)for(const el of c.removedNodes||[])if(el.nodeType===1){
   const drop=node=>{io.unobserve(node);visible.delete(node)}
   if(el.matches(selector))drop(el)
   el.querySelectorAll(selector).forEach(drop)
  }
  for(const c of changes)for(const el of c.addedNodes)if(el.nodeType===1){
   if(el.matches(selector))track(el)
   el.querySelectorAll(selector).forEach(track)
  }
 }).observe(document.body,{childList:true,subtree:true})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){attempt.clear();pump()}})
 window.addEventListener('pageshow',e=>{if(e.persisted){attempt.clear();pump()}})
 window.addEventListener('online',()=>{attempt.clear();pump()})
 setInterval(pump,1000);pump()
}
