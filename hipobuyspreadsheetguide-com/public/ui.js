import {collections,matchGroup,matchBrand,makeSearch} from './find.js'
import {observePrices,restorePrices,protectImages} from './updates.js'
import {translator,normalize} from './localize.js'
const $=s=>document.querySelector(s),page=document.body.dataset.page,params=new URLSearchParams(location.search),lang=[...document.querySelectorAll('#language-options [data-code]')].find(b=>b.dataset.code===localStorage.lang)?.dataset.code||'en',cur=[...document.querySelectorAll('#currency-options [data-code]')].find(b=>b.dataset.code===localStorage.currency)?.dataset.code||'USD',live=document.body.dataset.live==='1'
const kind=document.body.dataset.kind,brandPage=document.body.dataset.brandPage,num=Number(document.body.dataset.num||0)
const topButton=$('#back-top')
function showTop(){topButton.hidden=window.scrollY<600}
showTop();window.addEventListener('scroll',showTop,{passive:true})
topButton.onclick=()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
protectImages()
const amounts=[...document.querySelectorAll('.figures input')]
for(const field of amounts)field.oninput=()=>{
 const total=amounts.reduce((sum,el,i)=>sum+Math.max(0,Number(el.value)||0)*(i===4?-1:1),0)
 $('#total').value=Intl.NumberFormat(lang,{minimumFractionDigits:2,maximumFractionDigits:2}).format(Math.max(0,total))
}
const controls=document.querySelectorAll('.chooser')
function closePickers(skip){
 for(const box of controls) if(box!==skip){
  box.querySelector('.squarepanel').hidden=true
  box.querySelector('button').setAttribute('aria-expanded','false')
 }
}
for(const box of controls){
 const trigger=box.querySelector('button'),panel=box.querySelector('.squarepanel')
 if(trigger.id==='currency')for(const button of panel.querySelectorAll('[data-code]')){
  button.querySelector('small').textContent=new Intl.DisplayNames(lang,{type:'currency'}).of(button.dataset.code)
 }
 const key=trigger.id==='language'?'lang':'currency',value=key==='lang'?lang:cur
 trigger.querySelector('span').textContent=value.split('-')[0].toUpperCase()
 const buttons=[...panel.querySelectorAll('[data-code]')]
 for(const btn of buttons){
  btn.setAttribute('aria-pressed',String(btn.dataset.code===value))
  btn.onclick=()=>{closePickers();if(btn.dataset.code!==value){localStorage.setItem(key,btn.dataset.code);location.reload()}else trigger.focus()}
 }
 trigger.onclick=()=>{
  closePickers(box);panel.hidden=!panel.hidden
  trigger.setAttribute('aria-expanded',String(!panel.hidden))
  if(!panel.hidden){
   const r=trigger.getBoundingClientRect()
   panel.style.setProperty('--picker-y',(r.bottom+7)+'px')
   panel.style.right=Math.min(0,r.right-panel.offsetWidth-10)+'px'
   panel.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
  }
 }
 box.onkeydown=e=>{
  if(e.key==='Escape'){closePickers();trigger.focus()}
  const n=buttons.indexOf(e.target),d={ArrowDown:2,ArrowUp:-2,ArrowLeft:-1,ArrowRight:1}[e.key]
  if(d&&n>=0){e.preventDefault();buttons[n+d]?.focus()}
 }
 box.onfocusout=e=>{if(e.relatedTarget&&!box.contains(e.relatedTarget))closePickers()}
}
document.addEventListener('click',e=>{if(!e.target.closest('.chooser'))closePickers()})
window.addEventListener('resize',()=>closePickers())
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',String($('#nav').classList.toggle('open')))
const dict=lang==='en'?{}:await fetch('/lang/'+lang+'.json').then(r=>r.json()).catch(()=>({}))
const local=translator(lang,dict)
document.documentElement.lang=lang
const t=x=>Object.hasOwn(dict,x)?dict[x]:x, esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),name=p=>esc(local.product(p))
document.documentElement.dir=lang==='ar'?'rtl':'ltr'
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
while(walker.nextNode()){let n=walker.currentNode,k=n.data.trim();if(!n.parentElement.closest('.chooser,[data-brand],script,style')&&Object.hasOwn(dict,k))n.data=n.data.replace(k,()=>dict[k])}
for(const el of document.querySelectorAll('[aria-label],[title],[alt]')){
 for(const key of ['aria-label','title','alt'])if(el.hasAttribute(key))el.setAttribute(key,t(el.getAttribute(key)))
}
for(const el of document.querySelectorAll('[data-brand]')){
 const brand=el.dataset.brand
 el.textContent=local.brand(brand)
 el.title=t('Search')+' · '+brand
}
const searchField=$('input[type=search]')
if(searchField){
 const terms=page==='qc'?['7552531394','7609958711']:JSON.parse(searchField.dataset.examples).map(x=>local.phrases(x))
 document.querySelectorAll('#search-examples option').forEach((el,i)=>el.value=terms[i])
 const general=()=>window.innerWidth<=650?t('Search finds'):t('Search products, links or Weidian ID')
 let current=0
 const showHint=()=>{
  if(searchField.value||document.activeElement===searchField){searchField.placeholder=general();return}
  const term=terms[current]
  searchField.placeholder=lang==='en'?(term.match(/^\d+$/)?'Weidian ID: '+term:'Search '+term):t('Search')+' · '+term
 }
 showHint()
 searchField.addEventListener('focus',showHint)
 searchField.addEventListener('blur',showHint)
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
 setInterval(()=>{
  if(document.hidden||reduceMotion.matches||searchField.value||document.activeElement===searchField)return
  current=(current+1)%terms.length
  showHint()
 },3200)
}
const rates={USD:1/7.26,CNY:1,GBP:.1139,EUR:.13675,CAD:.21456,AUD:.22282,HKD:1.1769,CHF:.1264}
const converted=v=>cur==='USD'?Number((v/7.26).toFixed(2)):v*rates[cur]
const price=p=>p[4]===20028&&p[2].startsWith('NEW LINK')?t('Check listing'):new Intl.NumberFormat(lang,{style:'currency',currency:cur}).format(converted(p[4]))
const itemId=document.body.dataset.id||params.get('id')
const fetchRows=async file=>{try{let r=await fetch(file);if(!r.ok)throw Error();return await r.json()}catch{return []}}
let catalogPromise
const catalog=()=>catalogPromise??=fetchRows('/items.json')
const db=page==='item'?($('#item').dataset.product?[JSON.parse($('#item').dataset.product)]:/^\d{8,12}$/.test(itemId)?await fetchRows('/details/'+itemId.slice(-2)+'.json'):[]):$('#grid')?await catalog():[]
restorePrices(db)
const match=makeSearch(local,t)
const rawQuery=(params.get('q')||'').trim()
if(searchField)searchField.value=local.brand(local.canonical(rawQuery))

const url=p=>live?'/product/'+p[1]+'/':'/item/?id='+p[1],saved=new Set(JSON.parse(localStorage.guideSaved||'[]'))
const cat=$('#category'),sort=$('#sort'),grid=$('#grid'),more=$('#more'),id=document.body.dataset.id||params.get('id'),product=db.find(p=>p[1]===id)
const labels={shoes:'Sneakers','hoodies-sweaters':'Hoodies & Sweaters','t-shirts':'T-Shirts',jackets:'Jackets','pants-shorts':'Pants & Shorts',headwear:'Headwear',accessories:'Accessories',electronics:'Electronics',jersey:'Jerseys',ShortSets:'Matching Sets','other-stuff':'Other Finds'}
Object.assign(labels,collections,{shoes:'Sneakers & shoes'})
const link=(p,pic=p[5])=>'<a href="'+url(p)+'"><img loading="lazy" referrerpolicy="no-referrer" src="'+esc(pic)+'" alt="'+name(p)+'">'
const heart=p=>'<button aria-label="'+t('Save find')+'" aria-pressed="'+saved.has(p[1])+'" class="heart '+(saved.has(p[1])?'on':'')+'" data-save="'+p[1]+'">'+$('.fav').innerHTML+'</button>'
const card=p=>'<article class="card">'+link(p,page==="qc"?p[8][0]:p[5])+(p[8].length?'<span class="flag">QC · '+p[8].length+'</span>':'')+'<h3>'+name(p)+'</h3><b data-price="'+p[1]+'">'+price(p)+'</b></a>'+heart(p)+'</article>'
const tasks=[...document.querySelectorAll('[data-step]')]
function progress(){
 if(!tasks.length)return
 const done=tasks.filter(x=>x.checked).length
 $('#count').textContent=done+' / '+tasks.length
 $('progress').value=done
}
for(const task of tasks){
 const key='hipo-guide-task-'+task.dataset.step
 task.checked=localStorage.getItem(key)==='1'
 task.onchange=()=>{localStorage.setItem(key,task.checked?'1':'0');progress()}
}
progress()
let results=[],n=0
const empty='<div class="empty">'+t('Search Results')+' · 0<a class="link" href="/products/">'+t('All products')+'</a></div>'
function next(){
 let items=results.slice(n,n+(num?100:40))
 grid.insertAdjacentHTML('beforeend',items.map(card).join(''));n+=items.length;more.hidden=n>=results.length
 if(!n)grid.innerHTML=empty
}
function draw(){
 if(!grid)return
 results=db.slice();let heading='All Finds'
 if(page==='qc'){results=results.filter(p=>p[8].length);heading='Warehouse QC Photos'}
 if(page==='under-30'){results=results.filter(p=>Math.round(p[4]*100/7.26)<3000);heading='HipoBuy finds under $30'}
 if(page==='saved'){results=results.filter(p=>saved.has(p[1]));heading='Saved finds'}
 if(page==='products'||page==='qc'){
  const hint=JSON.parse(searchField.dataset.examples).find(w=>normalize(local.phrases(w))===normalize(rawQuery))
  if(kind){heading=labels[kind];results=results.filter(p=>matchGroup(p,kind))}
  else if(brandPage){heading=local.brand(brandPage);results=results.filter(p=>matchBrand(p,brandPage))}
  else if(num){results=results.slice((num-1)*100,num*100)}
  else if(page==='products'&&params.has('image')){results=JSON.parse(sessionStorage.matches||'[]').map(i=>db[i]).filter(Boolean);heading='Similar Finds'}
  else if(rawQuery){results=results.filter(match(hint||rawQuery));heading='Search Results'}
  else if(!cat.value&&page==='products')results.sort((a,b)=>b[7]-a[7])
 }
 if(cat){
 if(cat.value&&!kind)results=results.filter(p=>matchGroup(p,cat.value))
 if(+sort.value)results.sort((a,b)=>(a[4]-b[4])*(+sort.value===1?1:-1))
 $('#title').textContent=t(heading)+' · '+results.length.toLocaleString(lang)
 }
 grid.innerHTML='';n=0;next()
}
if(cat){
 cat.innerHTML='<option value="">'+t('All categories')+'</option>'+Object.entries(labels).filter(([k])=>page!=='qc'||db.some(p=>p[8].length&&matchGroup(p,k))).map(([k,v])=>'<option value="'+k+'">'+t(v)+'</option>').join('')
 cat.value=kind||params.get('cat')||'';sort.value=params.get('sort')||'0'
 cat.onchange=sort.onchange=()=>{if((kind||num)&&kind!==cat.value){location.assign(cat.value?'/category/'+cat.value.toLowerCase()+'/':'/products/');return}params.set('cat',cat.value);params.set('sort',sort.value);history.replaceState(null,'','?'+params);draw()}
}
if(more)more.onclick=next
const layout=$('#layout')
if(layout){
 const applyLayout=()=>{
  const list=localStorage.hipoList==='yes'
  grid.classList.toggle('listmode',list)
  layout.textContent=t(list?'Grid':'List')
 }
 layout.onclick=()=>{localStorage.hipoList=localStorage.hipoList==='yes'?'no':'yes';applyLayout()}
 applyLayout()
}
if(page==='item'){
 if(!product&&!live)$('#item').innerHTML=empty
 else if(product){const {renderItem}=await import('/product.js');renderItem({p:product,t,local,esc,name,price,saved,labels,live})}
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-save]');if(!b)return
 let i=b.dataset.save;saved.has(i)?saved.delete(i):saved.add(i);localStorage.guideSaved=JSON.stringify([...saved])
 if(page==='saved')draw()
 else if(b.classList.contains('heart')){b.classList.toggle('on',saved.has(i));b.setAttribute('aria-pressed',saved.has(i))}
 else b.textContent=t(saved.has(i)?'Saved':'Save find')
})
draw()
if($('#photo'))$('#photo').onchange=async e=>{
 let file=e.target.files[0];if(!file)return
 let btn=$('#search button');btn.textContent=t('Matching your photo…')
 try{
 const [img,buf]=await Promise.all([createImageBitmap(file),fetch('/visual.bin').then(r=>r.arrayBuffer())])
 const cv=document.createElement('canvas');cv.width=cv.height=8
 const c=cv.getContext('2d');c.fillStyle='white';c.fillRect(0,0,8,8);c.drawImage(img,0,0,8,8);img.close()
 let pix=c.getImageData(0,0,8,8).data.filter((_,i)=>i%4!==3),index=new Uint8Array(buf),scores=new Map()
 if(index.length%194)throw Error()
 for(let k=0;k<index.length;k+=194){let ix=index[k]+index[k+1]*256,s=0
 for(let j=0;j<192;j++)s+=(pix[j]-index[k+j+2])**2
 scores.set(ix,Math.min(scores.get(ix)??Infinity,s))}
 sessionStorage.matches=JSON.stringify([...scores].sort((a,b)=>a[1]-b[1]).slice(0,60).map(r=>r[0]))
 location.assign('/products/?image=1')
 }catch{btn.textContent=t('Search finds');alert(t('Try a JPG or PNG image.'))}
}

if(lang!=='en'&&page==='guide'){
 const example=document.querySelector('.lesson h2')
 if(example)example.textContent=local.product(['','7854796979','High Street Long Sleeve Top 1','t-shirts'])
}
if(lang!=='en'&&page!=='item'&&$('h1'))document.title=$('h1').textContent+' | HipoBuy'
let outfitItems
if(page==='home'){
 const narrow=matchMedia('(max-width:760px)')
 const sizeNotes=()=>{for(const note of document.querySelectorAll('.home-note'))note.open=!narrow.matches}
 sizeNotes();narrow.addEventListener('change',sizeNotes)
 for(const a of document.querySelectorAll('[data-feature]')){
  const label=local.product(JSON.parse(a.dataset.feature))
  a.title=label;a.querySelector('img').alt=label;a.querySelector('.pick-name').textContent=label
 }
 const rowMoney=new Intl.NumberFormat(lang,{style:'currency',currency:cur})
 for(const el of document.querySelectorAll('[data-row-price]'))el.textContent=rowMoney.format(converted(Number(el.dataset.rowPrice)))
 const itemsById=new Map(JSON.parse($('#outfits').dataset.items).map(p=>[p[1],p]))
 restorePrices(itemsById.values())
 outfitItems=itemsById
 for(const el of document.querySelectorAll('[data-gname]'))el.innerHTML=name(itemsById.get(el.dataset.gname))
 for(const el of document.querySelectorAll('[data-gprice]')){el.dataset.price=el.dataset.gprice;el.textContent=price(itemsById.get(el.dataset.gprice))}
 for(const p of itemsById.values()){
  const heading=document.querySelector('[data-gname="'+p[1]+'"]')
  if(heading)heading.previousElementSibling.alt=local.product(p)
 }
 const panels=[...document.querySelectorAll('[data-look-panel]')]
 for(const button of document.querySelectorAll('[data-look]'))button.onclick=()=>{
  for(const b of document.querySelectorAll('[data-look]'))b.setAttribute('aria-pressed',String(b===button))
  for(const panel of panels)panel.hidden=panel.dataset.lookPanel!==button.dataset.look
 }
 for(const panel of panels){
  const update=()=>{
   let total=0
   for(const x of panel.querySelectorAll('[data-pick]:checked'))total+=Math.round(converted(itemsById.get(x.dataset.pick)[4])*100)
   panel.querySelector('output').textContent=new Intl.NumberFormat(lang,{style:'currency',currency:cur}).format(total/100)
   panel.querySelector('[data-budget]').href='/guide/?subtotal='+(total/100).toFixed(2)+'&currency='+cur+'#budget'
  }
  panel.onchange=update;update()
 }
 $('#copycode').onclick=async()=>{
  try{await navigator.clipboard.writeText('C6D50RQOY');$('#copymsg').textContent=t('Copied')}
  catch{$('#copymsg').textContent=t('Select the code above to copy it.')}
 }
 $('a[href="#search"]').onclick=()=>$('#search input').focus()
}
if(page==='guide'&&params.has('subtotal')&&params.get('currency')===cur&&/^\d{1,7}\.\d{2}$/.test(params.get('subtotal'))){
 amounts[0].value=params.get('subtotal');amounts[0].oninput()
}

if(searchField){
 const list=$('#suggestions')
 let timer,focus=-1
 const hide=()=>{list.hidden=true;focus=-1;searchField.removeAttribute('aria-activedescendant')}
 function suggest(){
  clearTimeout(timer);hide()
  const value=searchField.value.trim()
  if(!value)return
  timer=setTimeout(async()=>{
   const source=await catalog()
   if(searchField.value.trim()!==value||document.activeElement!==searchField)return
   const test=match(value),hits=[]
   for(const p of source){
    if((page!=='qc'||p[8].length)&&test(p))hits.push(p)
    if(hits.length===5)break
   }
   list.innerHTML=hits.map((p,i)=>'<a id="hit-'+i+'" href="'+url(p)+'"><img src="'+esc(page==='qc'?p[8][0]:p[5])+'" referrerpolicy="no-referrer" alt=""><span>'+name(p)+'</span><b data-price="'+p[1]+'">'+price(p)+'</b></a>').join('')
   list.hidden=!hits.length
  },180)
 }
 searchField.addEventListener('input',suggest)
 searchField.addEventListener('focus',suggest)
 searchField.addEventListener('keydown',e=>{
  if(list.hidden)return
  if(e.key==='Escape')hide()
  if(e.key==='Enter'&&focus>=0){e.preventDefault();list.children[focus].click()}
  if(['ArrowUp','ArrowDown'].includes(e.key)){
   e.preventDefault();let len=list.children.length
   focus=focus<0?(e.key==='ArrowDown'?0:len-1):(focus+(e.key==='ArrowDown'?1:-1)+len)%len
   for(const a of list.children)a.classList.toggle('current',a===list.children[focus])
   searchField.setAttribute('aria-activedescendant','hit-'+focus)
   list.children[focus].scrollIntoView({block:'nearest'})
  }
 })
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#search'))hide()})
 $('#search').addEventListener('focusout',e=>{if(!$('#search').contains(e.relatedTarget))hide()})
}
const rows=new Map(db.map(p=>[p[1],p]))
observePrices({t,lang,format:v=>new Intl.NumberFormat(lang,{style:'currency',currency:cur}).format(converted(v)),update:(id,v)=>{
 const row=rows.get(id)
 if(row&&row[4]!==v){
  row[4]=v
  if(page==='under-30'&&v/7.26>=30)draw()
  else if(sort&&Number(sort.value)){
   const count=n
   results.sort((a,b)=>(a[4]-b[4])*(+sort.value===1?1:-1))
   grid.replaceChildren();n=0;while(n<count&&n<results.length)next()
  }
 }
 if(outfitItems?.has(id)){
  outfitItems.get(id)[4]=v
  for(const panel of document.querySelectorAll('[data-look-panel]'))panel.onchange()
 }
}})
if(page==='products'&&(brandPage||kind||num)){
 const title=brandPage?local.brand(brandPage):num?t('Catalog')+' · '+num:t(labels[kind])
 $('h1').textContent='HipoBuy '+title
 if(brandPage||num||collections[kind])$('.compact p').textContent=t('Search by photo or paste a Weidian ID to find a listing. Sort by price to compare options in the same category.')
}
