const el=id=>document.getElementById(id),dialog=document.querySelector('dialog'),rates={"USD": 1, "EUR": 0.936496, "GBP": 0.784152, "CNY": 7.26, "CAD": 1.436984, "AUD": 1.538821, "JPY": 161.81486, "KRW": 1338.187166, "CHF": 0.865858, "NZD": 1.860891, "HKD": 7.835777, "SGD": 1.301187, "PLN": 4.151219, "SEK": 10.513272, "DKK": 7.001183, "NOK": 9.948703, "CZK": 22.916645, "HUF": 343.320446, "RON": 5.007959, "TRY": 51.581751, "AED": 3.6725, "SAR": 3.75};let currency=Object.hasOwn(rates,localStorage.hubCurrency)?localStorage.hubCurrency:'USD',rate=rates[currency],money=n=>currency==='USD'?'$'+n.toFixed(2):formatter.format(n*rate)
const paths={save:'M6 3h12v18l-6-4-6 4Z'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
function show(title,body){el('title').textContent=title;el('body').innerHTML=body;if(!dialog.open)dialog.showModal()}

let saved=[]
try{
 const stored=JSON.parse(localStorage.getItem('savedUSFansItems')||'[]')
 if(Array.isArray(stored))saved=[...new Set(stored.filter(id=>/^\d{1,6}$/.test(id)).map(String))]
}catch{}
function saveItem(id){
 saved=saved.includes(id)?saved.filter(n=>n!==id):[id,...saved]
 try{localStorage.setItem('savedUSFansItems',JSON.stringify(saved))}catch{}
 header()
 if(el('pin'))el('pin').outerHTML=pinButton(params.get('id'))
 if(dialog.open)collection()
}
function pinButton(id){
 return `<button id="pin" aria-pressed="${saved.includes(id)}" onclick="saveItem('${id}')">${icon('save')}${T(saved.includes(id)?'Saved':'Save')}</button>`
}
async function collection(){
 if(['product','faq','how-to-buy'].includes(page)&&saved.some(id=>!by[id])){
  show(T('Saved'),'<progress></progress>')
  try{
   const [items,titles]=await Promise.all([catalogData(),get('/titles/'+lang+'.json')])
   items.forEach((x,i)=>{if(saved.includes(x.id)&&!by[x.id])by[x.id]={...x,title:titles[i]||x.name}})
  }catch{if(dialog.open)el('body').innerHTML='<button onclick="collection()">↻</button>';return}
  if(!dialog.open)return
 }
 show(T('Saved'),saved.map(id=>by[id]).filter(Boolean).map(x=>`<div class="fav"><a href="${url(x)}"><span class="favFrame"><img ${coverAttrs(x.img)} loading="lazy" referrerpolicy="no-referrer" src="${esc(x.img)}" alt=""></span><span>${esc(x.title)}<br>${unit(x)} ${stat(x)}</span></a><button aria-label="${T('Remove')}" onclick="saveItem('${x.id}')">×</button></div>`).join('')||'<p>'+T('No items here yet.')+'</p>')
 watchSaved(saved.map(id=>by[id]).filter(Boolean))
}
