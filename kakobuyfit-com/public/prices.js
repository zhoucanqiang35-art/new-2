const visible=new Set(),busy=new Set(),attempt=new Map()
const detail=location.pathname.startsWith('/product/'),period=detail?5000:15000
const known=new Map()
for(const id of Object.keys(localStorage).filter(k=>k.startsWith('fit-usd-'))){
 try{const row=JSON.parse(localStorage.getItem(id));if(row.usd>0&&Number.isFinite(row.at)&&Date.now()-row.at<86400000)known.set(id.slice(8),row)}catch{}
}
function render(el){
 const id=el.dataset.price,r=known.get(id)
 const fresh=r&&Date.now()-r.at<period*2&&(unit!=='CNY'||r.cny>0)
 const amount=r?.usd||Number(el.dataset.base)
 el.textContent=(fresh&&['CNY','USD'].includes(unit)?'':'≈ ')+money(amount,r?.cny||baseCNY[id])
 el.title=r?'FindSpreadsheet · '+new Date(r.at).toLocaleString():tr('Saved estimate')
 const input=el.parentElement.querySelector('input[data-id]')
 if(input)input.value=Math.round(amount*100)
 if(detail)document.getElementById('checked').textContent=fresh?'FindSpreadsheet · '+new Date(r.at).toLocaleTimeString(lang)+' · '+tr('Shipping excluded'):tr('Saved estimate')+' · FindSpreadsheet'

}
function total(){
 for(const board of document.querySelectorAll('.combo:not([hidden])')){
  const amount=[...board.querySelectorAll('[data-price]')].reduce((sum,el)=>{
   const id=el.dataset.price,item=known.get(id)
   return sum+(unit==='CNY'?(item?.cny||baseCNY[id]):(item?.usd||Number(el.dataset.base))*rates[unit]/rates.USD)
  },0)
  const output=board.querySelector('output'),value='≈ '+fmt.format(amount)
  if(output.textContent!==value)output.textContent=value
 }
 for(const set of document.querySelectorAll('.set')){
 const selected=[...set.querySelectorAll('input:checked')]
 const stale=selected.some(i=>i.parentElement.querySelector('[data-price]').textContent.includes('≈'))
 const multiplier=unit==='CNY'?7.26:rates[unit]/rates.USD
 const subtotal=selected.reduce((sum,i)=>sum+(unit==='CNY'?(known.get(i.dataset.id)?.cny||baseCNY[i.dataset.id]):Number(i.value)/100*multiplier),0)
 set.querySelector('output').textContent=(stale?'≈ ':'')+fmt.format(subtotal)
 const freight=Number.parseFloat(set.dataset.freight)
 set.querySelector('.freight').textContent=Number.isFinite(freight)?fmt.format(freight):'—'
 set.querySelector('.due').textContent=Number.isFinite(freight)?'≈ '+fmt.format(subtotal+freight):'—'
 }
}
async function batch(ids){
 for(const id of ids){busy.add(id);attempt.set(id,Date.now())}
 try{
 const r=await fetch('/api/prices?ids='+ids.join(','),{cache:'no-store',signal:AbortSignal.timeout(22000)})
 if(!r.ok)return
 const {prices}=await r.json()
 for(const id of ids){
 const item=prices[id]
 if(!(item?.usd>0&&Number.isFinite(item.usd)&&item.cny>0&&item.rate>0&&item.usd===Number((item.cny/item.rate).toFixed(2))&&item.at>0))continue
 if((known.get(id)?.at||0)>item.at)continue
 known.set(id,item)
 try{localStorage.setItem('fit-usd-'+id,JSON.stringify(item))}catch{}
 window.dispatchEvent(new CustomEvent('fit-price',{detail:{id,usd:item.usd}}))
 }
 }catch{}finally{for(const id of ids)busy.delete(id);for(const el of visible)render(el);total()}
}
function refresh(){
 if(document.hidden)return
 const ids=new Set()
 for(const el of visible){
 if(!el.isConnected){visible.delete(el);continue}
 render(el)
 const id=el.dataset.price
 if(!busy.has(id)&&Date.now()-(attempt.get(id)||0)>=period)ids.add(id)
 }
 total()
 const list=[...ids]
 while(list.length&&busy.size<12)batch(list.splice(0,Math.min(6,12-busy.size)))
}
const watch=new IntersectionObserver(entries=>{
 for(const e of entries){if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target)}
 refresh()
},{rootMargin:'150px'})
function attach(){
 for(const el of document.querySelectorAll('[data-price]:not([data-watch])')){
 el.dataset.watch='1';render(el)
 if(detail||el.closest('.set'))visible.add(el)
 else watch.observe(el)
 }
 refresh()
}
const grid=document.getElementById('grid')
if(grid)new MutationObserver(attach).observe(grid,{childList:true})
document.addEventListener('change',total)
document.addEventListener('fit-total',total)
document.addEventListener('visibilitychange',()=>{if(!document.hidden){attempt.clear();refresh()}})
window.addEventListener('pageshow',()=>{attempt.clear();refresh()})
window.addEventListener('storage',e=>{
 if(!e.key?.startsWith('fit-usd-')||!e.newValue)return
 const id=e.key.slice(8)
 try{
  const item=JSON.parse(e.newValue)
  if(!(item.usd>0&&item.at>(known.get(id)?.at||0)&&item.usd===Number((item.cny/item.rate).toFixed(2))))return
  known.set(id,item)
  window.dispatchEvent(new CustomEvent('fit-price',{detail:{id,usd:item.usd}}))
  refresh()
 }catch{}
})
setInterval(refresh,1000);attach()
