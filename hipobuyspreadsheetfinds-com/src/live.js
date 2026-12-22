// Listed prices and detail prices are separate fields on FindSpreadsheet.
const quotes=new Map(),due=new Map(),inView=new Set()
let drawPrice,timer,active=0
export function valueFor(id,kind,fallback){
 const key=kind+id
 if(!quotes.has(key)){
  try{
   const pair=JSON.parse(localStorage.getItem('hipo:v2:'+key))
   if(pair&&Number.isFinite(pair[0])&&pair[0]>0&&pair[1]>0&&pair[1]<=Date.now()&&Date.now()-pair[1]<86400000)quotes.set(key,pair)
  }catch{}
 }
 return quotes.get(key)?.[0]??Number(fallback)
}
function owner(node){
 return node.closest('a')?.getAttribute('href')?.match(/^\/product\/(\d+)/)?.[1]||node.closest('.productpage')?.dataset.productId
}
function paint(node){
 const id=owner(node),kind=node.hasAttribute('data-detail-price')?'detail':'listing'
 const amount=id?valueFor(id,kind,node.dataset.price):Number(node.dataset.price)
 const text=drawPrice(amount)
 if(node.textContent!==text)node.textContent=text
}
function refresh(){
 document.querySelectorAll('[data-price]').forEach(paint)
 const main=document.querySelector('.productpage')
 if(!main)return
 const id=main.dataset.productId,box=document.getElementById('listQuote')
 box.hidden=valueFor(id,'listing',box.querySelector('b').dataset.price)===valueFor(id,'detail',main.querySelector('[data-detail-price]').dataset.price)
 document.getElementById('verified').hidden=!(Date.now()-quotes.get('detail'+id)?.[1]<60000)
}
function enqueue(){
 clearTimeout(timer)
 timer=setTimeout(run,90)
}
function run(){
 if(document.hidden)return
 const now=Date.now(),focus=document.querySelector('.productpage')?.dataset.productId
 const visible=new Set(focus?[focus]:[])
 for(const n of inView){
  if(!n.isConnected){inView.delete(n);continue}
  const id=owner(n)
  if(id)visible.add(id)
 }
 const ids=[...visible].filter(id=>(due.get(id)||0)<=now)
 while(active<2&&ids.length){
  const batch=ids.splice(0,6)
  for(const id of batch)due.set(id,Infinity)
  active++
  request(batch,batch.includes(focus)?focus:null).finally(()=>{
   for(const id of batch)due.set(id,Date.now()+30000)
   active--;enqueue()
  })
 }
}
async function request(ids,focus){
 try{
  const r=await fetch('/api/prices?ids='+ids.join(',')+(focus?'&detail='+focus:''),{cache:'no-store',signal:AbortSignal.timeout(14500)})
  if(!r.ok)throw Error('Unavailable')
  const {listing,details}=await r.json()
  for(const [kind,data] of [['listing',listing],['detail',details]]){
   for(const [id,pair] of Object.entries(data)){
    if(!/^\d+$/.test(id)||!Array.isArray(pair)||!(pair[0]>0)||!Number.isFinite(pair[0])||!Number.isFinite(pair[1]))continue
    const key=kind+id,prior=quotes.get(key)
    if(prior&&prior[1]>=pair[1])continue
    quotes.set(key,pair)
    if(ids.includes(id))try{localStorage.setItem('hipo:v2:'+key,JSON.stringify(pair))}catch{}
   }
  }
  document.dispatchEvent(new CustomEvent('hipo-listing',{detail:listing}))
 }catch{/* Leave the last confirmed value in place during an outage. */}
 refresh()
}
export function watchPrices(format){
 drawPrice=format
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(isIntersecting)inView.add(target);else inView.delete(target)
  }
  enqueue()
 },{rootMargin:'180px'})
 const scan=n=>{
  if(n.nodeType!==1)return
  if(n.matches('[data-price]'))observer.observe(n)
  n.querySelectorAll('[data-price]').forEach(el=>observer.observe(el))
 }
 scan(document.body)
 new MutationObserver(records=>{
  for(const r of records)for(const n of r.addedNodes)scan(n)
 }).observe(document.body,{childList:true,subtree:true})
 const resume=()=>{if(!document.hidden){due.clear();refresh();enqueue()}}
 document.addEventListener('visibilitychange',resume)
 window.addEventListener('online',resume)
 window.addEventListener('pageshow',e=>{if(e.persisted)resume()})
 setInterval(()=>{if(!document.hidden){refresh();run()}},5000)
 enqueue()
}
export function repaintPrices(format){drawPrice=format;refresh()}
