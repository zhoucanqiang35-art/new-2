import {regions} from './regions.js'
await window.fitReady
for(const set of document.querySelectorAll('.set')){
 const get=s=>set.querySelector(s)
 const save=get('.save'),country=get('.country'),routes=get('.routes'),entry=get('.entry')
 const name=get('.routeName'),cost=get('.cost'),pack=get('.pack')
 const fields=[...set.querySelectorAll('.piece input,.pack,.country')]
 const selected=()=>[...set.querySelectorAll('[data-id]:checked')]
 get('.currency').textContent=unit
 for(const [label,code] of regions)country.add(new Option(label,code))
 const key='fit-manual-v1-'+get('[data-id]').dataset.id
 const version=fields.map(el=>el.defaultValue||'').join('|')
 const quotes=new Map()
 const update=()=>{
  const price=quotes.get(routes.value)
  if(Number.isFinite(price))set.dataset.freight=String(price)
  else delete set.dataset.freight
  set.dispatchEvent(new Event('fit-total',{bubbles:true}))
 }
 const refresh=()=>{
  const items=selected()
  save.disabled=!items.length
  for(const piece of set.querySelectorAll('.piece')){
   const off=!piece.querySelector('[data-id]').checked
   piece.querySelector('.mass input').disabled=off
   piece.classList.toggle('off',off)
  }
  const weights=[pack,...items.map(i=>i.closest('.piece').querySelector('.mass input'))]
  const grams=items.length&&weights.every(el=>el.validity.valid)?weights.reduce((n,el)=>n+el.valueAsNumber,0):null
  const params=new URLSearchParams()
  if(grams)params.set('g',grams)
  if(country.value)params.set('to',country.value)
  get('.official').href='/shipping-calculator/'+(params.size?'?'+params:'')
  get('.kg').textContent=grams?grams.toLocaleString(lang)+' g':'—'
  entry.reset()
  quotes.clear()
  routes.replaceChildren(new Option('—',''))
  routes.disabled=true
  get('.add').disabled=!items.length||!country.value
  save.textContent=tr('Save selected items')
  update()
 }
 let chosen
 try{
  const state=JSON.parse(sessionStorage.getItem(key))
  chosen=state?.route
  if(state)fields.forEach((el,i)=>{if(el.type==='checkbox')el.checked=state.fields[i];else el.value=state.fields[i]})
  if(state&&state.version!==version)for(const el of fields)if(el.defaultValue&&!el.value)el.value=el.defaultValue
  if(state?.unit===unit&&state.version===version)for(const [label,amount] of state.quotes)quotes.set(label,amount)
 }catch{}
 const persist=()=>{
  const values=fields.map(el=>el.type==='checkbox'?el.checked:el.value)
  try{sessionStorage.setItem(key,JSON.stringify({version,fields:values,unit,quotes:[...quotes],route:routes.value}))}catch{}
 }
 const display=label=>{
  routes.replaceChildren()
  for(const [k,v] of [...quotes].sort((a,b)=>a[1]-b[1]))routes.add(new Option(k+' · '+fmt.format(v),k))
  routes.disabled=false
  routes.value=label
  update()
  persist()
 }
 for(const field of fields)field.addEventListener('input',()=>{refresh();persist()})
 entry.onsubmit=e=>{
  e.preventDefault()
  const label=name.value.trim(),amount=cost.valueAsNumber
  if(!label||!Number.isFinite(amount)||amount<0||get('.add').disabled)return
  quotes.set(label,amount)
  display(label)
  entry.reset()
  routes.focus()
 }
 routes.onchange=()=>{update();persist()}
 get('.undo').onclick=()=>{
  for(const el of fields)if(el.type==='checkbox')el.checked=true;else el.value=el.defaultValue||''
  refresh()
  sessionStorage.removeItem(key)
 }
 save.onclick=()=>{
  const ids=readFavorites()
  selected().forEach(el=>ids.add(el.dataset.id));if(!writeFavorites(ids))return
  save.textContent=tr('Saved to favorites')
 }
 const stored=[...quotes]
 refresh()
 if(!get('.add').disabled&&stored.length){
  for(const [k,v] of stored)quotes.set(k,v)
  display(chosen)
 }else persist()
}
