// Only request visible items. Use a verified amount in every view of the same item.
function watchPrices(items,refilter){
 if(!('IntersectionObserver' in window))return
 const index=new Map(items.map(x=>[x.id,x])),prefix='bbd-main-v1:',ttl=300000
 const seen=new Set(),waiting=new Set(),busy=new Set(),next=new Map()
 let refresh,stopped=0
 function apply(x,v){
  if(!v||v.id!==x.id||!Number.isFinite(v.cny)||v.cny<=0||v.usd!==(v.cny/7.26).toFixed(2)||!Number.isFinite(v.checked)||v.checked<(x.checked||0))return false
  const changed=v.usd!==x.usd
  x.usd=v.usd;x.price=x.detailPrice=v.cny;x.checked=v.checked
  next.set(x.id,v.checked+ttl)
  if(changed&&refilter){clearTimeout(refresh);refresh=setTimeout(refilter,180)}
  return true
 }
 try{
  for(let i=0;i<sessionStorage.length;i++){
   const key=sessionStorage.key(i)
   if(!key?.startsWith(prefix))continue
   const x=index.get(key.slice(prefix.length))
   if(x)apply(x,JSON.parse(sessionStorage.getItem(key)))
  }
 }catch{}
 function draw(el,x){
  el.dataset.money=x.usd
  el.dataset.cny=x.detailPrice
  el.dataset.priceState=x.checked&&Date.now()-x.checked<ttl?'verified':'estimate'
  if(el.dataset.priceState==='estimate')el.dataset.priceHint='Estimated price'
  else delete el.dataset.priceHint
 }
 function update(){
  for(const el of seen)draw(el,index.get(el.dataset.priceId))
  repaint()
 }
 async function verify(x){
  busy.add(x.id)
  try{
   const r=await fetch('/api/main-price?id='+x.id,{signal:AbortSignal.timeout(13000)})
   if(!r.ok){
    if(r.status===429)stopped=Date.now()+60000
    throw Error()
   }
   const v=await r.json()
   if(!apply(x,v))throw Error()
   try{sessionStorage.setItem(prefix+x.id,JSON.stringify(v))}catch{}
   update()
  }catch{next.set(x.id,Date.now()+60000)}
  finally{busy.delete(x.id);drain()}
 }
 function drain(){
  if(document.hidden||Date.now()<stopped)return
  for(const el of waiting){
   if(busy.size>=2)break
   waiting.delete(el)
   const id=el.dataset.priceId
   if(!el.isConnected||busy.has(id)||Date.now()<next.get(id))continue
   verify(index.get(id))
  }
 }
 const observer=new IntersectionObserver(entries=>{
  for(const e of entries){
   if(e.isIntersecting)waiting.add(e.target)
   else waiting.delete(e.target)
  }
  drain()
 })
 function bind(){
  for(const el of seen)if(!el.isConnected){observer.unobserve(el);seen.delete(el);waiting.delete(el)}
  let added=false
  for(const el of document.querySelectorAll('article [data-money],.priceLine .amount')){
   if(seen.has(el))continue
   const id=el.closest('article')?.querySelector('[data-save]')?.dataset.save||new URLSearchParams(location.search).get('id')
   if(!index.has(id))continue
   el.dataset.priceId=id;seen.add(el);observer.observe(el);added=true
  }
  if(added)update()
 }
 bind()
 new MutationObserver(bind).observe(document.querySelector('main'),{childList:true,subtree:true})
 function resume(){
  if(document.hidden)return
  for(const el of seen){
   const r=el.getBoundingClientRect()
   if(r.bottom>=0&&r.top<=innerHeight&&r.left<innerWidth&&r.right>0)waiting.add(el)
  }
  update();drain()
 }
 document.addEventListener('visibilitychange',resume)
 window.addEventListener('pageshow',resume)
 setInterval(resume,60000)
}
