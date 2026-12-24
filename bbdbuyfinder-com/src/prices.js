const priceIndex=new Map(),failedPrices=new Set()
const livePrices=new Map(),requests=new Set(),lastAttempt=new Map()
function verifiedPrice(id){return Date.now()-(livePrices.get(id)||0)<25000&&!failedPrices.has(id)}
function priceText(id){
 const stamp=livePrices.get(id)||0
 const recent=verifiedPrice(id)
 const time=stamp?new Date(stamp).toLocaleString(lang,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'}):''
 if(requests.has(id))return translate('Checking Findspreadsheet…')
 if(!recent)return (lang==='zh-CN'?'参考价 · 主站暂未核实':lang==='en'?'Estimate · live price unconfirmed':siteTranslations[lang].estimate)+(time?' · '+time:'')
 return translate('Checked on Findspreadsheet')+' · '+time
}
function paintPrices(){
 for(const el of document.querySelectorAll('a.card')){
  const x=byID(itemFromLink(el))
  if(x){
   const price=el.querySelector('strong')
   if(price){price.textContent=money(x);price.title=priceText(x.id);price.classList.toggle('estimate',!verifiedPrice(x.id))}
  }
 }
 for(const el of document.querySelectorAll('[data-value]')){
  const x=byID(el.dataset.value)
  if(x){if(el.textContent!==money(x))el.textContent=money(x);el.title=priceText(x.id);el.classList.toggle('estimate',!verifiedPrice(x.id))}
 }
 const info=document.querySelector('dialog[open] .info')
 if(info){
  const x=byID(activeProduct())
  if(x){info.querySelector('strong').textContent=money(x);info.querySelector('.priceState').textContent=priceText(x.id)}
 }
}
function receivePrices(payload){
 let changed=false
 for(const r of payload.prices||[]){
  const x=priceIndex.get(r.id)
  if(!x||!Number.isFinite(r.cny)||r.cny<=0||!Number.isFinite(r.checked)||r.checked<=(livePrices.get(r.id)||0))continue
  if(r.cny!==x.detailPrice){x.detailPrice=r.cny;changed=true}
  livePrices.set(x.id,r.checked)
  if(Date.now()-r.checked<25000)failedPrices.delete(x.id)
 }
 if(changed&&isHome()){
  const budget=document.querySelector('#homeText a[href^="#budget/"]')?.closest('section')
  if(budget){
   const expanded=budget.classList.contains('expanded')
   budget.outerHTML=topicSection(4)
   if(expanded)document.querySelector('#homeText a[href^="#budget/"]')?.closest('section')?.classList.add('expanded')
   fitHome()
  }
 }else if(changed&&(limit||order==='high'||order==='low'||section==='finds-by-budget')){
  const search=document.querySelector('#search input')
  const draft=search?.value,focused=search&&document.activeElement===search
  const start=search?.selectionStart,end=search?.selectionEnd
  render()
  const next=document.querySelector('#search input')
  if(next&&draft!==undefined){
   next.value=draft
   if(focused){next.focus({preventScroll:true});next.setSelectionRange(start,end)}
  }
 }
 paintPrices()
}
async function refreshPrices(){
 if(window.embedded||document.hidden||!data.length)return
 const id=activeProduct()
 const cards=[...document.querySelectorAll('#shop:not([hidden]) a.card,#featuredRail:not([hidden]) a.card,#extraRails:not([hidden]) a.miniItem')]
 const nearby=dialog.open?[...dialog.querySelectorAll('.miniItem')].filter(el=>{const r=el.getBoundingClientRect();return r.right>0&&r.left<innerWidth&&r.bottom>=0&&r.top<=innerHeight}).map(itemFromLink):[]
 const ids=id?[id,...nearby]:cards.filter(e=>{const r=e.getBoundingClientRect();return r.right>0&&r.left<innerWidth&&r.bottom>=-100&&r.top<=innerHeight+180}).map(e=>itemFromLink(e))
 const tick=Date.now()
 const batch=[...new Set(ids)].filter(k=>priceIndex.has(k)&&!requests.has(k)&&tick-(lastAttempt.get(k)||0)>(k===id?4000:10000)&&tick-(livePrices.get(k)||0)>(k===id?4500:15000)).slice(0,4)
 if(id&&batch[0]===id)batch.length=1
 if(!batch.length)return
 if(!id&&requests.size)return
 for(const k of batch){requests.add(k);lastAttempt.set(k,tick)}
 paintPrices()
 try{
  const res=await fetch('/api/prices?ids='+batch.join(',')+(batch[0]===id?'&detail=1':''),{cache:'no-store',signal:AbortSignal.timeout(23000)})
  if(!res.ok)throw Error('Price check unavailable')
  const result=await res.json()
  for(const k of batch)result.missing.includes(k)?failedPrices.add(k):failedPrices.delete(k)
  receivePrices(result)
 }catch{for(const k of batch)failedPrices.add(k)}finally{
  for(const k of batch)requests.delete(k)
  paintPrices()
  setTimeout(refreshPrices,700)
 }
}
async function readShared(){
 if(window.embedded||document.hidden)return
 try{
  const r=await fetch('/api/catalog-prices',{cache:'no-store',signal:AbortSignal.timeout(8000)})
  if(r.ok)receivePrices(await r.json())
 }catch{}
}
function startPrices(){
 paintPrices()
 for(const row of data)priceIndex.set(row.id,row)
 if(window.embedded)return
 let timer
 const soon=()=>{clearTimeout(timer);timer=setTimeout(refreshPrices,90)}
 new MutationObserver(()=>{paintPrices();soon()}).observe(document.getElementById('grid'),{childList:true})
 document.addEventListener('scroll',soon,{passive:true,capture:true})
 window.addEventListener('hashchange',soon)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){readShared();soon()}})
 window.addEventListener('focus',soon)
 setInterval(refreshPrices,5000)
 setInterval(readShared,30000)
 readShared();soon()
}
