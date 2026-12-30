import {catalog,makeCard} from './browser.js'
let saved=new Set(),history={}
try{saved=new Set(JSON.parse(localStorage.dailySaved||'[]'));history=JSON.parse(localStorage.dailyAllProductsHistory||'{}')}catch{}
const item=document.querySelector('[data-product]')?.dataset.product
const mark=()=>document.querySelectorAll('[data-save]').forEach(b=>b.setAttribute('aria-pressed',String(saved.has(b.dataset.save))))
function decorate(root){
 const cards=root.matches('.card')?[root]:root.querySelectorAll('.card')
 for(const card of cards){
   if(card.closest('#recent')||card.querySelector('[data-save]'))continue
   const id=card.querySelector('[data-price-id]')?.dataset.priceId
   if(id)addHeart(card,id)
 }
}
function addHeart(host,id){
 const button=document.createElement('button')
 button.type='button';button.className='save-item';button.dataset.save=id
 button.setAttribute('aria-pressed',String(saved.has(id)))
 button.setAttribute('aria-label','Save '+(host.querySelector('h3,h1')?.textContent||id))
 button.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 5c-2.2-2.2-5.8-2-8 .5C9.8 3 6.2 2.8 4 5c-2.3 2.3-2.2 6 0 8.3L12 21l8-7.7c2.2-2.3 2.3-6 0-8.3Z"/></svg>'
 host.append(button)
}
if(item)addHeart(document.querySelector('.product-photo-frame'),item)
decorate(document.body)
new MutationObserver(rows=>{
 for(const row of rows)for(const node of row.addedNodes)if(node.nodeType===1)decorate(node)
}).observe(document.body,{childList:true,subtree:true})
function syncSaved(){
 try{saved=new Set(JSON.parse(localStorage.dailySaved||'[]'))}catch{}
 mark();if(document.querySelector('#saved-list'))renderList()
}
window.addEventListener('storage',e=>{if(!e.key||e.key==='dailySaved')syncSaved()})
window.addEventListener('pageshow',e=>{if(e.persisted)syncSaved()})
mark()
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-save]');if(!btn)return
 const id=btn.dataset.save
 saved.has(id)?saved.delete(id):saved.add(id);mark()
 try{localStorage.dailySaved=JSON.stringify([...saved])}catch{}
 if(document.querySelector('#saved-list'))renderList()
})
const graph=document.querySelector('#timeline')
function chart(){
 if(!graph)return
 const a=history[item]||[]
 graph.textContent=a.length?'Verified listing prices · CNY':'Waiting for a verified listing price.'
 if(!a.length)return
 const values=a.map(p=>p.cny),high=Math.max(...values),low=Math.min(...values)
 if(a.length>1&&high!==low){
 const range=document.createElement('div')
 range.textContent='↓ ¥'+low+'   ·   ↑ ¥'+high
 graph.append(range)
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 300 56');svg.style.width='100%'
 const line=document.createElementNS(svg.namespaceURI,'polyline')
 line.setAttribute('points',a.map((p,i)=>(4+292*i/(a.length-1))+','+(50-44*(p.cny-low)/(high-low||1))).join(' '))
 line.setAttribute('stroke','#ee392c');line.setAttribute('stroke-width','2');line.setAttribute('fill','none');svg.append(line);graph.append(svg)
 }
 for(const p of a.slice(-6).reverse()){const x=document.createElement('div');x.textContent=new Date(p.at).toLocaleString()+' · ¥'+p.cny+' / $'+p.usd;graph.append(x)}
}
function record(id,p){
 const a=history[id]??=[]
 if(!Number.isFinite(p.at)||!(p.cny>0)||a.some(x=>x.at===p.at))return
 a.push(p)
 a.sort((x,y)=>x.at-y.at)
 history[id]=a.filter((x,i)=>!i||x.cny!==a[i-1].cny||Math.floor(x.at/86400000)!==Math.floor(a[i-1].at/86400000)).slice(-60)
}
window.addEventListener('daily-price',({detail:{id,p}})=>{
 const before=history[id]?.at(-1)
 record(id,p)
 if(before!==history[id].at(-1))try{
   const device=JSON.parse(localStorage.dailyAllProductsHistory||'{}')
   device[id]=history[id]
   localStorage.dailyAllProductsHistory=JSON.stringify(device)
 }catch{}
 if(id===item)chart()
 if(location.pathname==='/under-30/')document.querySelectorAll('[data-item="'+id+'"]').forEach(el=>el.hidden=p.usd>=30)
})
async function renderList(){
 const container=document.querySelector('#saved-list,#drop-list')
 if(!container)return
 const drops=container.id==='drop-list'
 const {items}=await catalog()
 const matches=items.filter(p=>{let a=history[p.id];return drops?a?.length>1&&a.at(-1).cny<a.at(-2).cny:saved.has(p.id)})
 if(drops)matches.sort((a,b)=>{let ratio=p=>history[p.id].at(-1).cny/history[p.id].at(-2).cny;return ratio(a)-ratio(b)})
 container.className='cards';container.replaceChildren()
 for(const p of matches){
 const card=makeCard(p)
 if(drops){const a=history[p.id];card.append('¥'+a.at(-2).cny+' → ¥'+a.at(-1).cny)}
 container.append(card)
 }
 if(!matches.length)container.textContent=drops?'No verified price drops recorded on this device yet.':'Tap a heart to save a pick on this device.'
}
if(graph||document.querySelector('#drop-list'))fetch('/data/prices.json?v=allproducts32').then(r=>r.json()).then(data=>{for(const [id,a] of Object.entries(graph?{[item]:data[item]||[]}:data))for(const p of a)record(id,p)}).catch(()=>{}).finally(()=>{chart();renderList()})

if(document.querySelector('#saved-list'))renderList()
const recent=document.querySelector('#recent')
const key='dailyRecent'
function readRecent(){
 try{
  const ids=JSON.parse(localStorage.getItem(key)||'[]')
  return Array.isArray(ids)?[...new Set(ids.filter(v=>typeof v==='string'&&/^\d+$/.test(v)))].slice(0,20):[]
 }catch{return []}
}
function storeRecent(ids){
 try{if(ids.length)localStorage.setItem(key,JSON.stringify(ids));else localStorage.removeItem(key)}catch{}
}
if(item)storeRecent([item,...readRecent().filter(id=>id!==item)].slice(0,20))
if(recent){
 const list=recent.querySelector('.recent-items')
 let version=0
 async function refresh(){
  const request=++version,ids=readRecent()
  if(!ids.length){list.replaceChildren();recent.hidden=true;return}
  try{
   const {items}=await catalog()
   if(request!==version)return
   const byId=new Map(items.map(p=>[p.id,p]))
   list.replaceChildren(...ids.map(id=>byId.get(id)).filter(Boolean).map(p=>{
    const card=makeCard(p),btn=document.createElement('button')
    btn.type='button';btn.textContent='×';btn.setAttribute('aria-label','Remove')
    btn.onclick=()=>{storeRecent(readRecent().filter(id=>id!==p.id));refresh()}
    card.append(btn);return card
   }))
   recent.hidden=!list.childElementCount
  }catch{recent.hidden=true}
 }
 recent.querySelector('[data-clear]').onclick=()=>{storeRecent([]);refresh()}
 window.addEventListener('storage',e=>{if(!e.key||e.key===key)refresh()})
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()})
 refresh()
}
