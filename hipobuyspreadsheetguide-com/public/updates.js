const known=new Map(), freshFor=30000
const valid=r=>r&&/^\d{8,12}$/.test(r.id)&&Number.isFinite(r.price)&&r.price>0&&r.price<100000&&r.price!==20028&&Number.isFinite(r.time)&&r.time>Date.now()-86400000&&r.time<Date.now()+300000
function merge(rows){
 const changed=[]
 for(const r of rows){
  if(!valid(r))continue
  const old=known.get(r.id)
  if(!old||old.time<r.time||(old.time===r.time&&old.stale&&!r.stale)){
   known.set(r.id,r);changed.push(r)
  }
 }
 return changed
}
function stored(){
 try{return merge(JSON.parse(localStorage.hipoQuotes||'[]'))}catch{return []}
}
stored()
export function restorePrices(db){
 for(const p of db)if(known.has(p[1]))p[4]=known.get(p[1]).price
}
export function observePrices({t,lang,format,update}){
 const visible=new Set(),busy=new Set(),retry=new Map(),seen=new WeakSet(),failed=new Set()
 const amount=document.querySelector('.amount')
 const status=document.createElement('small')
 status.className='quote-state'
 if(amount){amount.after(status);status.textContent=t('Checking price…')}
 function paint(el,row,stale){
  if(row&&el.textContent!==format(row.price))el.textContent=format(row.price)
  el.title=row&&!stale?'FindSpreadsheet · '+new Date(row.time).toLocaleTimeString(lang):t('Reference price')
  el.classList.toggle('stale',stale)
  if(stale)el.dataset.note=t('Reference price')
  else delete el.dataset.note
  if(el===amount&&status.textContent!==el.title)status.textContent=el.title
 }
 function apply(id,row,stale){
  if(row)update(id,row.price)
  for(const el of document.querySelectorAll('[data-price="'+id+'"]'))paint(el,row,stale)
 }
 function receive(changes){
  for(const row of changes){
   const stale=!!row.stale||Date.now()-row.time>freshFor
   if(!stale)failed.delete(row.id)
   retry.set(row.id,stale?0:Math.min(Date.now()+freshFor,row.time+freshFor))
   apply(row.id,row,stale)
  }
 }
 window.addEventListener('storage',e=>{if(e.key==='hipoQuotes')receive(stored())})
 async function run(){
  if(document.hidden||busy.size)return
  const now=Date.now()
  const ids=[...new Set([...visible].filter(el=>el.isConnected&&el.getClientRects().length).map(el=>el.dataset.price))]
   .filter(id=>now>=(retry.get(id)||0)).sort((a,b)=>(retry.get(a)||0)-(retry.get(b)||0)).slice(0,5)
  if(!ids.length)return
  ids.forEach(id=>busy.add(id))
  let data=[]
  try{
   const r=await fetch('/api/prices?ids='+ids.join(','),{cache:'no-store',signal:AbortSignal.timeout(11500)})
   if(r.ok){const body=await r.json();if(Array.isArray(body))data=body}
  }catch{}
  receive(stored())
  for(const id of ids){
   const row=data.find(v=>valid(v)&&v.id===id)
   if(row)merge([row])
   const best=known.get(id)
   const stale=(!row||row.stale)&&!(best&&!best.stale&&best.time>now)
   if(stale)failed.add(id);else failed.delete(id)
   // A response may already have spent part of the interval in the Worker cache.
   retry.set(id,Date.now()+(stale?15000:Math.max(1500,freshFor-Math.max(0,Math.min(freshFor,Number(row?.ageMs)||0)))))
   busy.delete(id)
   apply(id,best,!!stale)
  }
  try{localStorage.hipoQuotes=JSON.stringify([...known.values()].sort((a,b)=>b.time-a.time).slice(0,800))}catch{}
  setTimeout(run,150)
 }
 const io=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)isIntersecting?visible.add(target):visible.delete(target)
  setTimeout(run,120)
 })
 const scan=()=>{
  for(const el of visible)if(!el.isConnected){visible.delete(el);io.unobserve(el)}
  for(const el of document.querySelectorAll('[data-price]')){
   if(seen.has(el))continue
   seen.add(el);io.observe(el)
   const row=known.get(el.dataset.price)
   if(row||failed.has(el.dataset.price))paint(el,row,failed.has(el.dataset.price)||!!row?.stale||Date.now()-row.time>freshFor)
  }
 }
 scan();new MutationObserver(scan).observe(document.querySelector('main'),{subtree:true,childList:true})
 setInterval(run,1000)
 const resume=()=>{if(!document.hidden){receive(stored());run()}}
 document.addEventListener('visibilitychange',resume)
 window.addEventListener('pageshow',resume)
 window.addEventListener('online',()=>{for(const id of failed)retry.delete(id);resume()})
}
export function protectImages(){
 const cache=new Map()
 async function recover(img){
  const src=img.getAttribute('src')
  if(!src||img.dataset.failed===src)return
  img.dataset.failed=src
  const id=img.dataset.item||img.closest('a')?.href.match(/(?:id=|product\/)(\d{8,12})/)?.[1]
  const backup=img.closest('.card')?.querySelector('[data-price]')?.dataset.price
  const key=id||backup
  const alternatives=[...document.querySelectorAll('#thumbs img')].map(i=>i.src)
  if(key&&!alternatives.length){
   if(!cache.has(key))cache.set(key,fetch('/variants/'+key.slice(-1)+'.json').then(r=>r.json()).then(x=>x[key]?.images||[]).catch(()=>[]))
   alternatives.push(...await cache.get(key))
  }
  if(img.getAttribute('src')!==src)return
  const alt=alternatives.find(s=>s&&s!==img.src&&s!==img.dataset.original&&/^(https:\/\/|\/)/.test(s))
  if(alt&&!img.dataset.original){img.dataset.original=img.src;img.src=alt;return}
  if(img.id==='big'&&img.dataset.original)img.dataset.original=''
  if(src!=='/unavailable.svg')img.src='/unavailable.svg'
 }
 document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement)recover(e.target)},true)
 for(const img of document.images)if(img.complete&&!img.naturalWidth&&img.src)recover(img)
}
