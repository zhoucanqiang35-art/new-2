// The time on each row comes from the server, so late responses and older pages cannot roll prices back.
export function applyFeed(data,byId,stamps,rates){
 const changed=new Set()
 let rateChanged=false
 if(Number.isFinite(data.rate)&&data.rate>0&&data.rateTime>(stamps.get('rate')||0)){
  stamps.set('rate',data.rateTime)
  rateChanged=rates.CNY!==data.rate
  rates.CNY=data.rate
 }
 for(const [time,rows] of data.updates){
  for(const [id,p] of rows){
   const d=byId.get(id)
   if(!d||!Number.isFinite(p)||p<=0||!(time>(stamps.get(id)||0)))continue
   stamps.set(id,time)
   if(d.p!==p){changed.add(id);d.p=p}
  }
 }
 return {changed,rateChanged}
}
export function startFeed({byId,rates,format,refresh,detail,lang}){
 const stamps=new Map()
 let busy=false,since=0,timer,offset=0
 const elements=()=>Array.from(document.querySelectorAll('[data-quote]'))
 const visible=e=>{const r=e.getBoundingClientRect();return r.width&&r.bottom>0&&r.top<innerHeight}
 const priority=()=>[...new Set([detail,...elements().filter(visible).map(el=>el.dataset.quote)].filter(id=>byId.has(id)))].slice(0,32)
 function paint(){
  for(const node of elements()){
   const id=node.dataset.quote,d=byId.get(id),time=stamps.get(id)
   if(!d)continue
   const text=format(d)
   if(node.textContent!==text)node.textContent=text
   node.classList.toggle('cachedQuote',!time||Date.now()+offset-time>90000)
   node.title='Findspreadsheet · All Products'+(time?' · '+new Date(time).toLocaleString(lang):' · ≈')
  }
 }
 async function poll(){
  clearTimeout(timer)
  if(document.hidden||busy)return
  busy=true
  try{
   const u=new URLSearchParams({ids:priority().join(','),since})
   const r=await fetch('/api/prices?'+u,{cache:'no-store',signal:AbortSignal.timeout(15000)})
   if(!r.ok)throw Error('price service '+r.status)
   const data=await r.json()
   if(!Array.isArray(data.updates)||!Number.isFinite(data.now))throw Error('invalid response')
   const {changed,rateChanged}=applyFeed(data,byId,stamps,rates)
   since=data.now;offset=data.now-Date.now()
   if(changed.size||rateChanged)refresh(changed,rateChanged)
  }catch(e){console.warn('All Products',e.message)}
  finally{busy=false;paint();if(!document.hidden)timer=setTimeout(poll,4000)}
 }
 document.addEventListener('visibilitychange',poll)
 window.addEventListener('online',poll)
 window.addEventListener('pageshow',e=>{if(e.persisted)poll()})
 paint();poll()
}
