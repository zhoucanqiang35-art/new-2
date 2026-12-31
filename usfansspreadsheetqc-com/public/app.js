const mergedIds={"5947": "5950", "5943": "5946", "5933": "5937", "5932": "5936", "5934": "5935", "2853": "2854", "2699": "2701"}
const primaryId=id=>Object.hasOwn(mergedIds,id)?mergedIds[id]:String(id)
function preference(key,fallback){
 try{return localStorage.getItem(key)||fallback}catch{return fallback}
}
const el=id=>document.getElementById(id),dialog=document.querySelector('dialog'),rates={"USD": 1, "EUR": 0.936496, "GBP": 0.784152, "CNY": 7.26, "CAD": 1.436984, "AUD": 1.538821, "JPY": 161.81486, "KRW": 1338.187166, "CHF": 0.865858, "NZD": 1.860891, "HKD": 7.835777, "SGD": 1.301187, "PLN": 4.151219, "SEK": 10.513272, "DKK": 7.001183, "NOK": 9.948703, "CZK": 22.916645, "HUF": 343.320446, "RON": 5.007959, "TRY": 51.581751, "AED": 3.6725, "SAR": 3.75};let currency=Object.hasOwn(rates,preference('hubCurrency'))?preference('hubCurrency'):'USD',rate=rates[currency],money=n=>currency==='USD'?'$'+n.toFixed(2):formatter.format(n*rate)
const paths={save:'M6 3h12v18l-6-4-6 4Z'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
function show(title,body){el('title').textContent=title;el('body').innerHTML=body;if(!dialog.open)dialog.showModal()}

const inactiveIds=new Set('102 1045 1110 1136 1189 1219 1223 1371 1436 1480 1656 1705 2457 2535 2644 2661 2717 2783 2795 4095 4540 455 4573 4815 487 4881 5176 5467 5551 5621 6225 6373 6754 6882 6893 6975 7030 7031 7032 7033 7034 7036 7039 7041 7042 7043 7044 7045 7046 7047 7048 7049 7050 7052 7053 7056 7058 7060 7062 7064 7065 7066 7069 7070 7071 7073 7074 7075 7076 7078 7079 7080 7082 7084 7085 7086 7089 7090 7091 7093 7095 7096 7099 7100 7105 7107 7108 7109 7110 7111 7113 7646 7682 8171 818 8296 8900 8998 945 986'.split(' '))
let saved=[]
function readSaved(){
try{
 const stored=JSON.parse(localStorage.getItem('savedUSFansItems')||'[]')
 if(Array.isArray(stored))saved=[...new Set(stored.filter(id=>!inactiveIds.has(String(id))&&/^\d{1,6}$/.test(id)).map(primaryId))]
}catch{}
}
readSaved()
function syncSaved(){
 const before=saved.join(',')
 readSaved()
 if(!dict||before===saved.join(','))return
 header()
 if(el('pin'))el('pin').outerHTML=pinButton(params.get('id'))
 if(dialog.open&&dialog.querySelector('.shelfTabs'))collection(shelf)
}
window.addEventListener('storage',e=>{if(!e.key||e.key==='savedUSFansItems')syncSaved()})
function saveItem(id){
 saved=saved.includes(id)?saved.filter(n=>n!==id):[id,...saved]
 try{localStorage.setItem('savedUSFansItems',JSON.stringify(saved))}catch{}
 header()
 if(el('pin'))el('pin').outerHTML=pinButton(params.get('id'))
 if(dialog.open)collection(shelf)
 if(typeof syncPins==="function")syncPins()
}
function pinButton(id){
 return `<button id="pin" aria-pressed="${saved.includes(id)}" onclick="saveItem('${id}')">${icon('save')}${T(saved.includes(id)?'Saved':'Save')}</button>`
}
const recentKey='usfansFitsRecent'
let shelf='saved',shelfRequest=0
function recentRows(){
 try{
  const data=JSON.parse(localStorage.getItem(recentKey)||'[]')
  return Array.isArray(data)?data.filter(r=>r&&!inactiveIds.has(r.id)&&typeof r.id==='string'&&/^\d{1,6}$/.test(r.id)).map(r=>({...r,id:primaryId(r.id)})).filter((r,i,all)=>all.findIndex(v=>v.id===r.id)===i).slice(0,30):[]
 }catch{return []}
}
function noteVisit(id,angle){
 const look=lookAt(id,angle)
 remember(recentKey,JSON.stringify([{id,angle:look?.angle||0},...recentRows().filter(r=>r.id!==id)].slice(0,30)))
}
if(typeof window!=="undefined"&&window.addEventListener){
 window.addEventListener("pageshow",refreshRecentBadge)
 window.addEventListener("storage",e=>{if(e.key===recentKey)refreshRecentBadge()})
}
function refreshRecentBadge(){
 const b=document.querySelector('.fitHome .returnShelf')
 if(!b?.dataset)return
 const count=recentRows().length
 b.dataset.count=count||''
 b.title=T('recentTitle')+(count?' · '+count:'')
 b.setAttribute('aria-label',b.title)
}
function forgetVisit(id){
 if(!id&&!confirm(T('clearRecent')+'?'))return
 remember(recentKey,JSON.stringify(id?recentRows().filter(r=>r.id!==id):[]))
 refreshRecentBadge()
 collection('recent')
}
async function collection(tab='saved'){
 const sameTab=tab===shelf
 const token=++shelfRequest,recent=tab==='recent',rows=recentRows()
 shelf=tab
 const entries=recent?rows:saved.map(id=>({id,angle:0}))
 const ids=new Set(entries.map(r=>r.id))
 const tabs=`<div class="shelfTabs"><button aria-pressed="${!recent}" onclick="collection()">${esc(T('Saved'))} · ${saved.length}</button><button aria-pressed="${recent}" onclick="collection('recent')">${esc(T('recentTitle'))} · ${rows.length}</button></div>`
 const heading=T(recent?'recentTitle':'Saved')
 if(['product','faq','how-to-buy'].includes(page)&&entries.some(({id})=>!by[id])){
  show(heading,tabs+'<progress></progress>')
  try{
   const [items,titles]=await Promise.all([catalogData(),get('/titles/'+lang+'.json')])
   if(token!==shelfRequest||!dialog.open)return
   items.forEach((x,i)=>{if(ids.has(x.id)&&!by[x.id])by[x.id]=restoreQuote({...x,title:localTitle(titles[i]||x.name)})})
  }catch{if(token===shelfRequest&&dialog.open)el('body').innerHTML=tabs+'<button onclick="collection(shelf)">↻</button>';return}
 }
 const items=entries.filter(r=>by[r.id])
 const first=recent&&items[0]
 const top=first?`<a class="resumeItem" href="${url(by[first.id])}${first.angle?'&look='+first.angle:''}">${esc(T('lastSeen'))} · ${esc(by[first.id].title)} →</a>`:items.length?`<div class="shelfSum">${esc(T('Subtotal'))} <b id="shelfTotal"></b><small>${esc(T('Price excludes shipping'))}</small></div>`:''
 const body=items.map(({id,angle})=>{
  const x=by[id],look=lookAt(id,angle),img=look?.src||x.img
  return `<div class="fav"><a href="${url(x)}${look?'&look='+look.angle:''}"><span class="favFrame"><img ${look?'class="recentLook"':coverAttrs(img)} loading="lazy" referrerpolicy="no-referrer" src="${esc(img)}" alt=""></span><span>${esc(x.title)}<br>${unit(x)} ${stat(x)}</span></a><div class="shelfActions">${recent?`<button onclick="saveItem('${id}')" aria-label="${esc(T(saved.includes(id)?'Saved':'Save'))}" aria-pressed="${saved.includes(id)}">${icon('save')}</button>`:''}<button aria-label="${esc(T('Remove'))}" onclick="${recent?'forgetVisit':'saveItem'}('${id}')">×</button></div></div>`
 }).join('')
 const scroll=sameTab&&dialog.open&&dialog.querySelector('.shelfRows')?.scrollTop
 show(heading,tabs+top+`<div class="shelfRows">${body||'<p>'+T('No items here yet.')+'</p>'}</div>`+(recent&&items.length?`<button class="clearRecent" onclick="forgetVisit()">${esc(T('clearRecent'))}</button>`:''))
 if(scroll&&dialog.querySelector('.shelfRows'))dialog.querySelector('.shelfRows').scrollTop=scroll
 watchSaved(items.map(r=>by[r.id]));subtotal()
}
