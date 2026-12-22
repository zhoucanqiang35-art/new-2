import {price} from './preferences.js?v=live25'
const quotes=new Map(),visible=new Set(),watched=new WeakSet(),attempts=new Map()
const selector='[data-item-price],[data-outfit]'
let products,active=0,scheduled
export function priceCatalog(rows){
 products=new Map(rows.map(x=>[x.id,x]))
 try{
  for(let i=0;i<sessionStorage.length;i++){
   const key=sessionStorage.key(i)
   if(!key.startsWith('us-quote:'))continue
   const id=key.slice(9),q=JSON.parse(sessionStorage.getItem(key))
   if(q?.usd>0&&q.cny>0&&Date.now()-q.at<86400000&&(!quotes.has(id)||quotes.get(id).at<q.at))quotes.set(id,q)
  }
 }catch{}
 for(const [id,q] of quotes)update(id,q)
 return rows
}
function update(id,q){
 const item=products?.get(id)
 if(item)Object.assign(item,{d:q.usd,u:q.usd,cn:q.cny,detail:q.cny})
}
function ids(e){return (e.dataset.itemPrice||e.dataset.outfit).split(',')}
function apply(e){
 const q=quotes.get(e.dataset.itemPrice)
 if(!q)return
 e.dataset.usd=q.usd;e.dataset.cny=q.cny
 const text=price(q.usd,q.cny)
 if(e.textContent!==text)e.textContent=text
 e.dataset.checked=q.at
}
function render(){
 document.querySelectorAll('[data-item-price]').forEach(apply)
 for(const el of document.querySelectorAll('[data-outfit]')){
  const lines=el.closest('.lookSlide').querySelectorAll('.fitItem [data-item-price]')
  const sum=k=>Array.from(lines).reduce((n,e)=>n+Number(e.dataset[k]),0).toFixed(2)
  el.dataset.usd=sum('usd');el.dataset.cny=sum('cny')
  const text=price(el.dataset.usd,el.dataset.cny)
  if(el.textContent!==text)el.textContent=text
 }
}
function schedule(){clearTimeout(scheduled);scheduled=setTimeout(poll,55)}
function poll(){
 if(document.hidden||active>=2)return
 const desired=new Set()
 for(const e of visible){
  if(!e.isConnected){visible.delete(e);continue}
  for(const id of ids(e))if(Date.now()-(attempts.get(id)||0)>=29000)desired.add(id)
 }
 const batch=[...desired].slice(0,5)
 if(!batch.length)return
 active++
 const started=Date.now(),missing=new Set(batch)
 batch.forEach(id=>attempts.set(id,started))
 fetch('/api/prices?ids='+batch.join(','),{cache:'no-store',signal:AbortSignal.timeout(10500)}).then(async res=>{
  if(!res.ok)return
  const {prices}=await res.json()
  let changed=false
  for(const id of batch){
   const q=prices?.[id]
   if(!q||!(q.usd>0&&q.cny>0&&q.at>0)||q.at<quotes.get(id)?.at)continue
   const x=products?.get(id)
   if(x&&x.d!==q.usd)changed=true
   missing.delete(id);quotes.set(id,q);update(id,q)
   try{sessionStorage.setItem('us-quote:'+id,JSON.stringify(q))}catch{}
  }
  render()
  if(changed)document.dispatchEvent(new Event('pricesupdated'))
 }).catch(()=>{}).finally(()=>{
  active--
  for(const id of missing)if(attempts.get(id)===started)attempts.set(id,Date.now()-19000)
  schedule()
 })
 if(desired.size>5)schedule()
}
export function watch(){
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(isIntersecting)visible.add(target)
   else visible.delete(target)
  }
  schedule()
 },{rootMargin:'180px'})
 function scan(root){
  const nodes=root.matches(selector)?[root]:root.querySelectorAll(selector)
  for(const e of nodes){
   if(watched.has(e))continue
   watched.add(e)
   const id=e.dataset.itemPrice
   if(id&&!quotes.has(id))try{
    const q=JSON.parse(sessionStorage.getItem('us-quote:'+id))
    if(q&&q.usd>0&&q.cny>0&&Date.now()-q.at<86400000){quotes.set(id,q);update(id,q)}
   }catch{}
   apply(e);observer.observe(e)
  }
 }
 scan(document.body);render()
 new MutationObserver(changes=>{
  for(const c of changes)for(const n of c.addedNodes)if(n.nodeType===1)scan(n)
 }).observe(document.body,{childList:true,subtree:true})
 setInterval(poll,2000)
 function resume(){if(!document.hidden){attempts.clear();schedule()}}
 document.addEventListener('visibilitychange',resume)
 window.addEventListener('pageshow',e=>{if(e.persisted)resume()})
 window.addEventListener('online',resume)
}
