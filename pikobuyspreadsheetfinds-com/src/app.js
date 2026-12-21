import routes from './routes.json'
const homeTitle='PikoBuy Spreadsheet Finds – 8,000+ Products & QC Photos'
const routeKey=()=>location.pathname.split('/')[1]
const landing=()=>Object.hasOwn(routes,routeKey())?routes[routeKey()]:{}
let compact=location.pathname==='/'&&!['item','all','cat','q','image','saved','qc','budget','featured','usd'].some(k=>new URLSearchParams(location.search).has(k))
let loading
async function fullCatalog(){
 if(!compact)return
 loading??=Promise.all([get('/data/list.json'),lang==='en'?null:get('/data/catalog-i18n/'+lang+'.json')]).then(([allItems,d])=>{
  items=allItems
  if(d)titles=d.titles
  byPath=new Map(items.map(x=>[x.path,x]))
  compact=false
  if(visible)$('#grid').innerHTML=visible.map(x=>card(byPath.get(x.path))).join('')
 }).catch(error=>{loading=null;throw error})
 return loading
}
import agents from './agents.json'
import languages from './lang.json'
import edits from './edits.json'
import icons from './icons.json'
import featured from './featured.json'
import {match} from './visual.js'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const main='https://findspreadsheet.com'
import cats from './categories.json'
const rates={USD:1/7.26,CNY:1,EUR:.13708,GBP:.11469,CAD:.21518,AUD:.22618,JPY:23.893,BRL:.88879}
function storedList(raw){
 try{const values=JSON.parse(raw);if(Array.isArray(values))return values.filter(x=>typeof x==='string')}catch{}
 return []
}
let saved=new Set(storedList(localStorage.pikoSaved)),lang=localStorage.pikoLang||'en',currency=localStorage.pikoCurrency||'USD',dict={},titles={},items=[],qc={},photos=[],current=[],byPath,chosen,visible
if(!languages.some(([code])=>code===lang))lang='en'
if(!Object.hasOwn(rates,currency))currency='USD'
const formatter=new Intl.NumberFormat(lang,{currency,style:'currency',minimumFractionDigits:2,maximumFractionDigits:2})
const amount=x=>Number((currency==='USD'?x.price/7.26:x.price*rates[currency]).toFixed(2))
const price=x=>formatter.format(amount(x))
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const tr=x=>Object.hasOwn(dict,x)?dict[x]:dict[x.replaceAll('PikoBuy','Pikobuy')]||x
function optionLabel(value){
 const v=String(value)
 if(lang==='en'||Object.hasOwn(dict,v))return tr(v)
 return v.replace(/\b(Black|White|Red|Blue|Pink|Brown|Orange|Green|Yellow|Purple|Navy|Gray|Grey|Gold|Silver|Beige|Size|One size)\b/gi,c=>tr(c[0].toUpperCase()+c.slice(1).toLowerCase()))
}
const title=x=>titles[x.path]||x.title
const src=x=>x.startsWith('/')&&!x.startsWith('/item/')?main+x:x
const buy=x=>'https://www.pikobuy.com/product/detail?'+new URLSearchParams({productUrl:'https://weidian.com/item.html?itemID='+x.id})
const get=async url=>{const res=await fetch(url);if(!res.ok)throw Error(url);return res.json()}
const standalone=document.querySelector('#productData')
const productPath=x=>'/product/'+x.id+'/'
const currentProduct=()=>location.pathname.match(/^\/product\/(\d+)\/?$/)?.[1]
const url=()=>{const p=new URLSearchParams(location.search);const key={products:'all',qc:'qc',saved:'saved'}[location.pathname.split('/')[1]];if(key)p.set(key,'');for(const [k,v] of Object.entries(landing()))if(!p.has(k))p.set(k,v);return p}
const record=(p,replace=false)=>{history[replace?'replaceState':'pushState']({},'',p.size?'/?'+p:'/')}
const showList=(p)=>{record(p);render();window.scrollTo?.({top:0,behavior:'instant'})}
function badge(){$('#counter').textContent=saved.size||''}
function card(x){
 const k=items.indexOf(x),on=saved.has(x.path)
 return `<div class="card"><a href="${productPath(x)}" data-k="${k}"><div class="photo">${qc[x.id]?.length?'<span class="qcMark">QC · '+qc[x.id].length+'</span>':''}<img loading="lazy" referrerpolicy="no-referrer" src="${esc(x.thumb||src(x.image))}" alt="${esc(title(x))}"></div><b title="${esc(title(x))}">${esc(title(x))}</b><span class="price">${price(x)}</span></a><button class="heart ${on?'loved':''}" data-save="${k}" aria-pressed="${on}" aria-label="${esc(tr(on?'Remove saved product':'Save product'))} ${esc(title(x))}" >${icons.heart}</button></div>`
}
const panel=$('#item')
function leaveItem(){
 panel.hidden=true;document.body.classList.remove('viewItem');chosen=null
}
function detail(x){
 const returning=chosen===x
 chosen=x
 const id=x.id,list=qc[id]||[],wd='https://weidian.com/item.html?itemID='+id,category=tr(cats.find(c=>c[0]===x.category)[1])
 document.title=title(x)+' | PikoBuy Spreadsheet'
 const root=document.createElement('div')
 panel.replaceChildren(root)
 panel.hidden=false;document.body.classList.add('viewItem')
 if(!returning)window.scrollTo(0,0)
 root.innerHTML=`<div class="crumb"><a href="/products/">${tr('Spreadsheet')}</a> / <a href="/?cat=${x.category}">${category}</a><button class="close" aria-label="${esc(tr('Close'))}">${icons.x}</button></div>
 <div class="detail"><div><div class="frame"><h1>${esc(title(x))}</h1><img class="big" referrerpolicy="no-referrer" alt="${esc(title(x))}"></div>
 <div class="galleryRail"><button aria-label="${esc(tr('Previous photo'))}">${icons['chevron-left']}</button><div class="thumbs"></div><button aria-label="${esc(tr('Next photo'))}">${icons['chevron-right']}</button></div><div class="imageCount"></div></div>
 <div class="order"><a class="pill" href="/?cat=${x.category}">${category}</a><p>${tr('Weidian item')} · <b>${id}</b></p>
 <div class="price">${price(x)}</div><a class="cta" target="_blank" rel="sponsored noopener" href="${buy(x)}">${tr('Buy on PikoBuy')}</a>
 <div class="orderActions"><details><summary>${tr('Other purchasing platforms')}</summary><div>${agents.map(([name,u,logo])=>`<a target="_blank" rel="noopener sponsored" href="${esc(u.replaceAll('IDHERE',id))}"><img src="${logo}" alt="">${esc(name)}</a>`).join('')}</div></details><button class="copyLink">${tr('Copy product link')}</button></div>
 <div class="variants"></div><p class="notice">${tr('Check the variant on PikoBuy')} · <a href="/guides/">${tr('How to buy')}</a></p>
 <div class="sources"><a href="${esc(main+x.path)}" target="_blank" rel="noopener">${tr('View on FindSpreadsheet')}</a><a href="${wd}" target="_blank" rel="noopener">${tr('View Weidian listing')}</a></div></div></div>
 <h3>${tr('Product photos')}</h3><div class="productPhotos warehouse"></div><h3>${tr('Warehouse QC photos')} (${list.length})</h3><div class="warehouse qcPhotos">${list.map(p=>`<a href="${p}" target="_blank"><img loading="lazy" src="${p}" alt="${esc(tr('QC Photos'))}"></a>`).join('')}</div>${list.length?'':'<p>'+tr('No warehouse photos available. The gallery shows seller photos.')+'</p>'}`
 const find=s=>root.querySelector(s)
 find('.copyLink').onclick=async e=>{
 const b=e.currentTarget
 try{await navigator.clipboard.writeText(wd);b.textContent=tr('Product link copied.')}
 catch{const t=document.createElement('input');t.value=wd;b.replaceWith(t);t.select()}
 }
 const image=find('.big'),thumbs=find('.thumbs'),counter=find('.imageCount')
 let pics=[],at=0,touched=false
 const safe=u=>typeof u==='string'&&/^(https:\/\/|\/(?!\/))/.test(u)
 function show(i){
 at=(i+pics.length)%pics.length
 image.hidden=false;delete image.dataset.failed;image.src=pics[at]
 counter.textContent=(at+1)+' / '+pics.length
 Array.from(thumbs.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===at))
 const b=thumbs.children[at];thumbs.scrollLeft=b.offsetLeft-thumbs.offsetLeft-(thumbs.clientWidth-b.offsetWidth)/2
 }
 function gallery(arr){
 if(x.coverSource)arr=[x.thumb,...arr.filter(u=>u!==x.coverSource)]
 pics=[...new Set(arr.filter(safe))]
 if(!pics.length)pics=[src(x.image)]
 const tiles=pics.map((p,i)=>`<button data-index="${i}"><img referrerpolicy="no-referrer" src="${esc(p)}" alt="${esc(tr('Photo'))} ${i+1}"></button>`).join('')
 thumbs.innerHTML=tiles;find('.productPhotos').innerHTML=tiles
 root.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{touched=true;show(+b.dataset.index);if(b.closest('.productPhotos'))image.scrollIntoView({block:'center'})})
 show(0)
 }
 root.querySelectorAll('.galleryRail>button').forEach((b,i)=>b.onclick=()=>{touched=true;show(at+(i?1:-1))})
 gallery([x.thumb,...(x.gallery||[x.image]).map(u=>u.startsWith('/item/')?u:src(u))])
 function variants(d){
 const styles=d.s||[],sizes=d.z||[]
 const box=find('.variants')
 box.innerHTML=(styles.length?`<h4>${tr('Style')}</h4><div>${styles.map(([v,u],i)=>`<button data-style="${i}" title="${esc(optionLabel(v))}">${safe(u)?`<img referrerpolicy="no-referrer" src="${esc(u)}" alt="${esc(optionLabel(v))}">`:esc(optionLabel(v))}</button>`).join('')}</div>`:'')+(sizes.length?`<h4>${tr('Size')}</h4><div>${sizes.map(s=>`<button>${esc(optionLabel(s))}</button>`).join('')}</div>`:'')
 box.onclick=e=>{const b=e.target.closest('button');if(!b)return;touched=true
 for(const t of b.parentElement.children)t.setAttribute('aria-pressed',t===b)
 if(b.dataset.style!==undefined){const [v,u]=styles[b.dataset.style];if(!safe(u))return
 if(pics.includes(u))show(pics.indexOf(u))
 else{image.hidden=false;delete image.dataset.failed;image.src=u;counter.textContent=optionLabel(v);for(const t of thumbs.children)t.setAttribute('aria-pressed',false)}}}
 }
 get('/specs/'+id.slice(-1)+'.json').then(async db=>{
 if(!root.isConnected)return
 const d=db[id]||{}
 if(d.g?.length){
  const prior=pics[at]
  x.gallery=d.g
  gallery(d.g)
  if(touched&&pics.includes(prior))show(pics.indexOf(prior))
 }
 variants(d)
 if(d.s?.length&&d.z?.length)return
 const v=await fetch(main+'/api/Goods/getSkuData?weidian_id='+id,{credentials:'omit',signal:AbortSignal.timeout(7500)}).then(r=>r.json())
 if(!root.isConnected||root.querySelector('.variants [aria-pressed=true]')||String(v.weidian_id)!==id)return
 for(const a of v.specifications?.attrs||[]){
 if(!a.attr_values?.length)continue
 if(/size/i.test(a.attr_title))d.z=a.attr_values.map(y=>String(y.attr_value))
 else if(!d.s?.length||a.attr_values.some(y=>safe(y.img)))d.s=a.attr_values.map(y=>[String(y.attr_value),y.img])}
 variants(d)
 }).catch(()=>{})
}
let issue=0
function showPicks(){
 $('#issue').textContent='0'+(issue+1)+' / 03'
 $('#picks').innerHTML=edits[issue].map((path,i)=>{
 const x=byPath.get(path)
 return `<a href="${productPath(x)}" data-pick="${esc(path)}"><span class="index">0${i+1}</span>${icons['arrow-up-right']}<img src="${esc(x.thumb)}" loading="lazy" alt="${esc(title(x))}"><div><strong>${esc(title(x))}</strong><b>${price(x)}</b></div></a>`
 }).join('')
}
function searchPredicate(q){
 const raw=decodeSafe(q.trim())
 const id=raw.match(/(?:itemID=|\/product\/)(\d{8,})/i)?.[1]||(/^\d{8,}$/.test(raw)?raw:null)
 if(id)return x=>x.id===id
 const path=raw.match(/^(?:https?:\/\/(?:www\.)?findspreadsheet\.com)?(\/[^?#]+\.html)/i)?.[1]
 if(path)return x=>x.path===(aliases[path]||path)
 const query=raw.normalize('NFKC')
 const words=query.toLowerCase().replace(/运动鞋|球鞋|鞋子|sneakers?/g,'shoes').replace(/卫衣|hoodies/g,'hoodie').replace(/耳机/g,'headphones').replace(/外套/g,'jacket').replace(/t-shirts?/g,'tshirt').split(/\s+/)
 return x=>{const name=[x.title,title(x),x.id,x.path,x.category,tr(cats.find(a=>a[0]===x.category)[1])].join(' ').replace(/t-shirt/gi,'tshirt').toLowerCase();return words.every(w=>name.includes(w))}
 }
let aliases={},legacy=[]
const field=$('#search input'),suggest=$('#suggest')
let cursor=-1
function clearSuggestions(){
 if(!suggest)return
 cursor=-1;suggest.hidden=true;suggest.replaceChildren()
 field.setAttribute('aria-expanded','false')
 field.removeAttribute('aria-activedescendant')
}
function complete(){
 clearSuggestions()
 const q=field.value.trim()
 if(!items.length||!q||(q.length<2&&!cats.some(([,label])=>tr(label)===q)))return
 const test=searchPredicate(q)
 for(const x of items){
  if(!test(x))continue
  const link=document.createElement('a')
  link.dataset.k=String(items.indexOf(x))
  link.href=productPath(x)
  link.id='match-'+link.dataset.k
  link.setAttribute('role','option')
  link.innerHTML=`<span>${esc(title(x))}<small>${esc(tr(cats.find(a=>a[0]===x.category)[1]))} · ${x.id}</small></span><b>${price(x)}</b>`
  suggest.append(link)
  if(suggest.childElementCount===5)break
 }
 if(suggest.childElementCount){suggest.hidden=false;field.setAttribute('aria-expanded','true')}
}
field?.addEventListener('input',async()=>{
 if(compact){try{await fullCatalog()}catch{return}}
 if(document.activeElement===field)complete()
})
field?.addEventListener('keydown',e=>{
 if(e.isComposing||suggest.hidden)return
 if(e.key==='Escape'){e.preventDefault();clearSuggestions();return}
 if(e.key==='Enter'&&cursor>=0){e.preventDefault();suggest.children[cursor].click();return}
 if(!['ArrowDown','ArrowUp'].includes(e.key))return
 e.preventDefault()
 const n=suggest.childElementCount
 cursor=cursor<0?(e.key==='ArrowDown'?0:n-1):(cursor+(e.key==='ArrowDown'?1:-1)+n)%n
 Array.from(suggest.children).forEach((el,i)=>el.setAttribute('aria-selected',String(i===cursor)))
 field.setAttribute('aria-activedescendant',suggest.children[cursor].id)
 suggest.children[cursor].scrollIntoView({block:'nearest'})
})
document.addEventListener('focusin',e=>{if(!e.target.closest('#search'))clearSuggestions()})
function render(){
 clearSuggestions()

 const id=currentProduct()
 if(id){const x=items.find(i=>i.id===id);if(x)detail(x);return}
 const p=url(),c=p.get('cat')||'',q=p.get('q')||'',isSaved=p.has('saved'),isQC=p.has('qc'),pic=p.has('image'),sort=Number(p.get('sort'))||0
 const budget=Number(p.get('budget'))||0
 const picks=p.has('featured')
 const screen=location.pathname.split('/')[1]||'home'
 document.body.dataset.screen=screen
 const pageLabel={home:'Home',products:'All products',qc:'QC Photos',categories:'Categories',search:'Search',guides:'Shopping Guide',faq:'FAQ',saved:'Saved products'}
 document.title=tr(pageLabel[screen]||'Home')+' | PikoBuy Spreadsheet'
 const home=screen==='home'&&!(p.has('usd')||picks||budget||c||q||isSaved||isQC||pic||p.has('all'))
 if(home)document.title=lang==='en'?homeTitle:'PikoBuy '+tr('Spreadsheet Finds')
 const dock=home?$('#heroSearch'):$('#lookupDock')
 if($('#lookup').parentElement!==dock)dock.append($('#lookup'))
 document.body.classList.toggle('results',!home)
 document.body.classList.toggle('featured',picks)
 if(!picks)$('#picks').replaceChildren()
 $('nav a').classList.toggle('active',home)
 all('nav a')[1].classList.toggle('active',!home&&!isQC&&!isSaved)
 all('nav a')[2].classList.toggle('active',isQC)
 if(['guides','faq'].includes(screen)&&!p.has('item')){all('nav a').forEach(a=>a.classList.toggle('active',a.pathname===location.pathname));leaveItem();badge();return}
 all('.floatProduct').forEach(a=>{const x=byPath.get(a.dataset.pick);a.querySelector('b').textContent=price(x);a.querySelector('img').alt=title(x)})
 if(['guides','categories','search','faq'].includes(screen)){
 all('nav a').forEach(a=>a.classList.toggle('active',a.pathname===location.pathname))
 if(!p.has('item')){leaveItem();badge();return}
 }
 $('#search input').value=q
 $('#cats').innerHTML=cats.map(([key,t,ic])=>`<button data-cat="${key}" class="${c===key?'active':''}">${icons[ic]}<span>${tr(t)}</span></button>`).join('')
 const active=$('#cats .active');if(active)$('#cats').scrollLeft=Math.max(0,active.offsetLeft-$('#cats').offsetLeft-40)
 $('#sort').hidden=home;$('.row .more').hidden=!home;$('#sort').value=sort;$('.switches').hidden=false
 all('[data-budget]').forEach(btn=>{
 const n=Number(btn.dataset.budget)
 btn.classList.toggle('on',n===budget)
 btn.setAttribute('aria-pressed',String(n===budget))
 if(p.has('usd')){const selected=n===30&&currency==='USD';btn.classList.toggle('on',selected);btn.setAttribute('aria-pressed',String(selected))}
 if(n)btn.textContent='< '+new Intl.NumberFormat(lang,{style:'currency',currency,maximumFractionDigits:0,minimumFractionDigits:0}).format(n)
 })
 let arr=home||picks?featured.map(path=>byPath.get(path)):pic?[...photos]:[...items]
 if(p.has('usd'))arr=arr.filter(x=>Number((x.price/7.26).toFixed(2))<30)
 if(budget)arr=arr.filter(x=>amount(x)<budget)
 if(isSaved)arr=arr.filter(x=>saved.has(x.path))
 if(isQC)arr=arr.filter(x=>qc[x.id]?.length)
 if(c)arr=arr.filter(x=>x.category===c)
 if(q)arr=arr.filter(searchPredicate(q))
 const compare=[null,(a,b)=>b.date-a.date,(a,b)=>b.views-a.views,(a,b)=>a.price-b.price,(a,b)=>b.price-a.price][sort];if(compare)arr.sort(compare)
 const n=Math.max(1,Math.ceil(arr.length/48)),page=Math.max(1,Math.min(n,parseInt(p.get('page'))||1))
 const label=p.has('usd')?'Under $30':home||picks?'Featured finds':isQC?'QC Photos':isSaved?'Saved products':pic?'Image search':q?'Search results':cats.find(a=>a[0]===c)?.[1]||'All products'
 if(!home)document.title=tr(label)+' | PikoBuy Spreadsheet Finds'
 if(!c&&!q&&p.has('all')&&(sort===1||sort===2))document.title=tr(sort===1?'New arrivals':'Popular picks')+' | PikoBuy Spreadsheet Finds'
 if(landing().cat)document.title='PikoBuy '+tr(label)+' | '+tr('Spreadsheet Finds')
 $('#heading').textContent=tr(!c&&!q&&p.has('all')&&(sort===1||sort===2)?(sort===1?'New arrivals':'Popular picks'):label)+(home?'':' · '+arr.length.toLocaleString(lang))
 visible=home?arr.slice(0,12):arr.slice((page-1)*48,page*48)
 $('#grid').innerHTML=visible.map(card).join('')
 $('#pages').innerHTML=home?`<a class="more" href="/pikobuy-finds/">${tr('Featured finds')} · 36 ${icons['arrow-right']}</a>`:n>1?`<button aria-label="${esc(tr('Previous'))}" data-page="${page-1}" ${page===1?'disabled':''}>${icons['chevron-left']}</button> ${page} / ${n} <button aria-label="${esc(tr('Next'))}" data-page="${page+1}" ${page===n?'disabled':''}>${icons['chevron-right']}</button>`:!arr.length?`<a class="more" href="?all">${tr('View all products')} ${icons['arrow-right']}</a>`:''
 if(!home&&!arr.length){
 const note=document.createElement('p')
 note.textContent=tr("No matches. Try a different name, link or category.")
 $('#pages').prepend(note)
 }
 badge()
 if(picks)showPicks()
 if(p.has('item')){
  const key=p.get('item'),id=key.length>=8?key:legacy[key]
  const target=items.find(x=>x.id===id)
  p.delete('item')
  if(target){openItem(target,true);return}
  record(new URLSearchParams({q:id||key||'unknown'}),true);render();return
 }
 leaveItem()
}
function decodeSafe(q){try{return decodeURIComponent(q)}catch{return q}}
document.addEventListener('error',e=>{
 const img=e.target;if(!(img instanceof HTMLImageElement))return
 if(img.closest('.variants')){img.replaceWith(document.createTextNode(img.alt));return}
 if(img.closest('.thumbs,.productPhotos,.qcPhotos,.orderActions'))return
 const x=items[img.closest('[data-k]')?.dataset.k]||chosen
 if(!x)return
 if(img.classList.contains('big')&&x.thumb&&img.src!==new URL(x.thumb,location.href).href&&!img.dataset.failed){img.dataset.failed='1';img.src=x.thumb;return}
 const a=[src(x.image),...(x.gallery||[]).slice(1,4).map(src)].filter(u=>u!==img.src)
 if(!img.dataset.failed){img.dataset.failed='1';if(a.length){img.src=a[0];return}}
 img.onerror=null;img.hidden=true;img.parentElement.style.background='#e0fcfb'
},true)
if(!standalone){
$('#uploadSearch').onclick=()=>$('#image').showModal()
$('#search').onsubmit=async e=>{e.preventDefault();const q=field.value.trim();try{await fullCatalog()}catch{location.assign('/?q='+encodeURIComponent(q));return}showList(new URLSearchParams(q?{q}:{all:''}))}
$('#sort').onchange=e=>{const p=url();if(!document.body.classList.contains('results'))p.set('all','');p.set('sort',e.target.value);p.delete('page');showList(p)}
}
function drawer(open){
 document.body.classList.toggle('drawer',open)
 $('#menu').setAttribute('aria-expanded',String(open))
}
$('#menu').onclick=()=>drawer(!document.body.classList.contains('drawer'))
document.addEventListener('keydown',e=>{if(e.key==='Escape')drawer(false)})
if(!standalone){
document.querySelector('.features a').onclick=e=>{e.preventDefault();document.querySelector('#image').showModal()}
$('#camera').onclick=()=>$('#image').showModal()
$('#image input').onchange=e=>searchImage(e.target.files[0])
$('#drop').ondragover=e=>e.preventDefault()
$('#drop').ondrop=e=>{e.preventDefault();searchImage(e.dataTransfer.files[0])}
}
async function searchImage(file){
 if(!file||$('#image').hasAttribute('aria-busy'))return
 $('#image').setAttribute('aria-busy','true')
 $('#msg').textContent=tr('Loading image search…')
 try{await fullCatalog();const results=await match(file,items);if(!$('#image').open)return;photos=results;sessionStorage.pikoPhotos=JSON.stringify(photos.map(x=>x.path));$('#image').close();$('#msg').textContent='';showList(new URLSearchParams({image:''}))}
 catch{$('#msg').textContent=tr('The photo could not be read. Try a different image.')}finally{$('#image').removeAttribute('aria-busy');if(!$('#image').open)$('#msg').textContent='';$('#image input').value=''}
}

function openItem(x,replace=false){
 const from=replace?'/products/':location.pathname+location.search+location.hash
 history[replace?'replaceState':'pushState']({from,listEntry:!replace},'',productPath(x))
 detail(x)
}
document.onclick=async e=>{
 const el=e.target.closest('button,a,dialog')
 all('header details[open]').forEach(d=>{if(!d.contains(e.target)||el?.tagName==='BUTTON')d.open=false})
 if(!e.target.closest('#menu'))drawer(false)
 if(!e.target.closest('.orderActions details'))all('.orderActions details[open]').forEach(el=>el.open=false)
 if(!e.target.closest('#search input'))clearSuggestions()
 if(!el)return
 const d=el.dataset,p=url()
 const queryLink=el.matches('a[href^="/?cat="],a[href^="?"]')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey
 if(!standalone&&compact&&(queryLink||d.cat!==undefined||d.budget!==undefined||d.page)){
  e.preventDefault()
  try{await fullCatalog()}catch{location.assign(el.href||'/products/');return}
 }
 if(el.classList.contains('close')){if(el.closest('dialog'))el.closest('dialog').close();else{
 if(history.state?.listEntry&&!standalone){history.back();return}
 const back=history.state?.from||'/products/'
 if(standalone){location.assign(back);return}
 history.replaceState({},'',back);render()
 }return}
 if(d.turn){issue=(issue+Number(d.turn)+edits.length)%edits.length;showPicks();return}
 if(d.pick&&byPath&&!e.ctrlKey&&!e.metaKey){e.preventDefault();const x=byPath.get(d.pick);openItem(x);return}
 if(d.cat!==undefined){
 if(!d.cat){showList(new URLSearchParams('all'));return}
 for(const k of ['cat','page','item','featured'])p.delete(k)
 p.set('cat',d.cat);showList(p)
 }
 if(d.budget!==undefined){if(!p.has('cat')&&!p.has('q')&&!p.has('featured')&&!p.has('saved')&&!p.has('qc')&&!p.has('image'))p.set('all','');if(p.has('usd')){p.delete('usd');p.set('all','')}p.delete('page');p.delete('budget');if(d.budget!=='0')p.set('budget',d.budget);showList(p)}
 if(d.save){const path=items[d.save].path;saved=new Set(storedList(localStorage.pikoSaved));saved.has(path)?saved.delete(path):saved.add(path);localStorage.pikoSaved=JSON.stringify([...saved]);render()}
 if(d.k&&!e.ctrlKey&&!e.metaKey){e.preventDefault();openItem(items[d.k])}

 if(d.page){p.set('page',d.page);record(p);render();$('#list').scrollIntoView()}
 if(d.lang||d.money){if(d.lang)localStorage.pikoLang=d.lang;if(d.money){localStorage.pikoCurrency=d.money;if(p.has('budget')){p.delete('budget');p.delete('page');record(p,true)}};location.reload()}
 if(!standalone&&items.length&&el.matches('a[href^="/?cat="]')&&!e.ctrlKey&&!e.metaKey){e.preventDefault();showList(new URLSearchParams(el.search));return}
 if(!standalone&&items.length&&el.matches('a[href^="?"]')&&!d.k&&!d.pick&&!e.ctrlKey&&!e.metaKey){e.preventDefault();showList(new URLSearchParams(el.getAttribute('href')))}
}
window.onpopstate=render
window.addEventListener('storage',e=>{
 if(e.key!=='pikoSaved'||!byPath)return
 saved=new Set(storedList(e.newValue))
 if(currentProduct())badge()
 else render()
})
function setupRails(){
 for(const [selector,count] of [['#collections',4],['#grid',2],['.walk',6]]){
  const rail=$(selector),bar=document.createElement('div')
  bar.className='railNav'
  bar.innerHTML=`<button aria-label="${esc(tr('Previous'))}">${icons['chevron-left']}</button><output dir="ltr"></output><button aria-label="${esc(tr('Next'))}">${icons['chevron-right']}</button>`
  rail.after(bar)
  const [prev,status,next]=bar.children
  const stride=()=>rail.clientWidth+parseFloat(getComputedStyle(rail).columnGap)
  let page=0
  function sync(){
   if(!rail.clientWidth||!bar.offsetWidth)return
   page=Math.round(Math.abs(rail.scrollLeft)/stride())
   prev.disabled=page===0;next.disabled=page>=count-1
   status.textContent=(page+1)+' / '+count
  }
  function move(delta){
   rail.scrollTo({left:(lang==='ar'?-1:1)*(page+delta)*stride(),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  prev.onclick=()=>move(-1);next.onclick=()=>move(1)
  rail.addEventListener('scroll',sync,{passive:true})
  if(window.ResizeObserver)new ResizeObserver(sync).observe(rail)
  sync()
 }
}
async function init(){
 const params=new URLSearchParams(location.search)
 const infoOnly=['faq','guides'].includes(document.body.dataset.screen)&&!params.has('item')
 const translations=lang==='en'?null:Promise.all(['languages','page-i18n',...(infoOnly?[]:['catalog-i18n'])].map(k=>get(compact&&k==='catalog-i18n'?'/data/landing-'+lang+'.json':'/data/'+k+'/'+lang+'.json'))).catch(()=>null)
 if(standalone){
  const product=JSON.parse(standalone.textContent)
  items=[product.item];qc=product.qc
 }else if(!infoOnly){
  const [catalog,warehouse,old,map]=await Promise.all([get(compact?'/data/landing.json':'/data/list.json'),get('/data/warehouse.json'),params.has('item')?get('/data/legacy.json'):[],get('/data/aliases.json')])
  legacy=old;aliases=map
  items=catalog;qc=warehouse
  saved=new Set([...saved].map(p=>aliases[p]||p))
  const keys=new Set(items.map(x=>x.path))
  if(!compact)saved=new Set([...saved].filter(p=>keys.has(p)));localStorage.pikoSaved=JSON.stringify([...saved])
 }
 byPath=new Map(items.map(x=>[x.path,x]))
 photos=storedList(sessionStorage.pikoPhotos).map(k=>byPath.get(k)).filter(Boolean)
 const localized=await translations
 if(localized){
 const [a,b,c]=localized
 dict={...a,...b};titles=c?.titles||{};document.documentElement.lang=lang
 document.documentElement.dir=lang==='ar'?'rtl':'ltr'
 all('[aria-label],[title],[data-operation]').forEach(el=>{for(const attr of ['aria-label','title','alt'])if(el.hasAttribute(attr))el.setAttribute(attr,tr(el.getAttribute(attr)))})
 all('[data-t]').forEach(n=>n.textContent=tr(n.textContent))
 }
 if(field){
  const prompt=()=>field.placeholder=tr(innerWidth<=600?'Name or ID':'Search sneakers, hoodies, item ID or link')
  prompt()
  window.addEventListener('resize',prompt)
 }
 all('[data-example]').forEach(link=>link.href='/?q='+encodeURIComponent(link.textContent))
 if(faqQuery){faqQuery.placeholder=tr('Search by item ID, QC, returns or shipping');faqQuery.setAttribute('aria-label',tr('Search questions and answers'));if(faqQuery.value)faqQuery.dispatchEvent(new Event('input'))}
 $('#locale').closest('summary').setAttribute('aria-label',tr('Language')+' '+lang)
 $('#money').closest('summary').setAttribute('aria-label',tr('Currency')+' '+currency)
 $('#locale').textContent=lang==='zh-Hans'?'中文':lang.toUpperCase();$('#money').textContent=currency
 all('[data-lang],[data-money]').forEach(el=>el.classList.toggle('on',el.dataset.lang===lang||el.dataset.money===currency))
 if(standalone){badge();detail(items[0]);return}
 setupRails()
 const pending=field.value
 render()
 if(pending&&document.activeElement===field){field.value=pending;await fullCatalog();complete()}
}
init().catch(e=>{if($('#heading'))$('#heading').textContent=tr('Catalog unavailable. Reload to try again.');console.error(e)})

const faqQuery=$('#faqQuery')
if(faqQuery){
 const groups=all('.helpGroup'),entries=all('#faq details'),tabs=all('#faq [data-topic]')
 const english=entries.map(d=>d.textContent)
 let topic='all'
 const norm=s=>s.toLowerCase().normalize('NFKC').replace(/[’']/g,'')
 function filterFAQ(){
  const words=norm(faqQuery.value.trim()).split(/\s+/)
  let n=0
  entries.forEach((d,i)=>{
   const group=d.parentElement
   const content=norm([d.textContent,english[i],group.querySelector('h2').textContent].join(' '))
   d.hidden=(topic!=='all'&&group.dataset.group!==topic)||!words.every(w=>content.includes(w))
   if(!d.hidden)n++
  })
  groups.forEach(g=>g.hidden=!g.querySelector('details:not([hidden])'))
  tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===topic)))
  $('#faq output').textContent=n+' / '+entries.length
  $('#faqEmpty').hidden=n>0
 }
 tabs.forEach(b=>b.onclick=()=>{topic=b.dataset.topic;faqQuery.value='';filterFAQ()})
 faqQuery.oninput=filterFAQ
 $('#faqEmpty button').onclick=()=>{topic='all';faqQuery.value='';filterFAQ();faqQuery.focus()}
 function revealAnswer(){
  const answer=entries.find(e=>'#'+e.id===location.hash)
  if(answer){topic='all';faqQuery.value='';filterFAQ();answer.open=true;answer.scrollIntoView({block:'start'})}
 }
 window.addEventListener('hashchange',revealAnswer)
 revealAnswer()
}
