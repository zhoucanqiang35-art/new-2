import {setup,t,localize,price,choiceName} from './locale.js'
import {createIcons,ArrowUpRight,Globe,Heart,ChevronDown,ChevronLeft,ChevronRight,Search,ArrowRight,ShoppingBag} from 'lucide'
import agents from './agents.json'
const $=s=>document.querySelector(s),ui=id=>document.getElementById(id)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const {productId,pictures,count}=$('.productpage').dataset
const sources=JSON.parse(pictures),pics=sources.slice(sources.length-Number(count))
let index=(/^#qc(-[0-9]+)?$/.test(location.hash)&&pics.length)?sources.indexOf(pics[Number(location.hash.slice(4))]||pics[0]):0,touch=0
 const rail=$('.minis'),main=ui('mainpic')
 function render(){
  const many=sources.length>1
  $('.rail').hidden=!many;$('.next').hidden=$('.prev').hidden=ui('index').hidden=!many
  rail.innerHTML=sources.map((s,i)=>`<button data-pic="${i}"><img src="${esc(s)}" alt="${pics.includes(s)?'QC':t('Photo')} ${i+1}"></button>`).join('')
  ui('strip').innerHTML=rail.innerHTML;ui('strip').closest('.album').hidden=!many
  for(const b of ui('strip').children)b.onclick=()=>{go(+b.dataset.pic);main.scrollIntoView({block:'center'})}
  for(const btn of rail.children){
   const pos=+btn.dataset.pic
   btn.onclick=()=>go(pos)
   btn.firstChild.onerror=()=>{
    if(!btn.isConnected)return
    if(sources.length===1){main.alt=$('h1').textContent;return}
    const [removed]=sources.splice(pos,1)
    if(pics.includes(removed))pics.splice(pics.indexOf(removed),1)
    syncQC();if(pos<index)index--;render()
   }
  }
  go(index)
 }
 function go(n){
  index=(n+sources.length)%sources.length
  main.src=sources[index]
  ui('index').textContent=(index+1)+' / '+sources.length
  ui('caption').dataset.key=pics.includes(sources[index])?'Warehouse QC':'Seller photos';ui('caption').textContent=t(ui('caption').dataset.key)
  for(const b of rail.children)b.setAttribute('aria-pressed',+b.dataset.pic===index)
  const b=rail.children[index];rail.scrollLeft=b.offsetLeft-(rail.clientWidth-b.offsetWidth)/2;rail.scrollTop=b.offsetTop-(rail.clientHeight-b.offsetHeight)/2
 }
 $('.prev').onclick=()=>go(index-1);$('.next').onclick=()=>go(index+1)
 function syncQC(){
 ui('viewQC').hidden=!pics.length;ui('qtotal').textContent=pics.length;ui('qcMissing').hidden=!!pics.length
}
if(ui('viewQC'))ui('viewQC').onclick=()=>{const n=sources.findIndex(s=>pics.includes(s));if(n>=0){go(n);main.scrollIntoView({block:'center'})}}
 document.onkeydown=e=>{if(e.target.tagName!=='INPUT'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1))}}
 main.ontouchstart=e=>touch=e.touches[0].clientX
 main.ontouchend=e=>{const delta=e.changedTouches[0].clientX-touch;if(Math.abs(delta)>32)go(index+(delta<0?1:-1))}
const list=ui('platforms'),toggle=ui('agents')
list.innerHTML=agents.map(a=>`<a rel="noopener sponsored" target="_blank" href="${esc(a.template.replaceAll('{productId}',productId))}"><img src="${a.logo}" alt=""><span translate="no">${a.name}</span><i data-lucide="arrow-up-right"></i></a>`).join('')
function expand(open){
 list.hidden=!open;toggle.setAttribute('aria-expanded',open)
 if(open){list.scrollTop=0;list.classList.toggle('above',innerHeight-toggle.getBoundingClientRect().bottom<275&&toggle.getBoundingClientRect().top>350)}
}
toggle.onclick=()=>expand(list.hidden)
document.addEventListener('click',e=>{if(!e.target.closest('.agents'))expand(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')expand(false)})
const fav=ui('favorite'),saved=new Set(JSON.parse(localStorage.hipofaves||'[]'))
function sync(){
 fav.setAttribute('aria-pressed',saved.has(fav.dataset.save));ui('saved').classList.toggle('on',saved.size>0)
}
window.addEventListener('pageshow',e=>{if(e.persisted){saved.clear();for(const id of JSON.parse(localStorage.hipofaves||'[]'))saved.add(id);sync()}})
fav.onclick=()=>{const k=fav.dataset.save;saved.has(k)?saved.delete(k):saved.add(k);localStorage.hipofaves=JSON.stringify([...saved]);sync()}
createIcons({icons:{ArrowUpRight,Globe,Heart,ChevronDown,ChevronLeft,ChevronRight,Search,ArrowRight,ShoppingBag}})
sync();render();setup()

for(const id of ['copy','sourceCopy']){
 const control=ui(id),label=control.textContent
 let timer
 control.onclick=async()=>{
 const url=id==='copy'?ui('hipo').href:'https://weidian.com/item.html?itemID='+productId
 const manual=ui('manual')
 try{
  await navigator.clipboard.writeText(url)
  manual.hidden=true
  control.dataset.labelKey='Copied';control.textContent=t('Copied')
  clearTimeout(timer)
  timer=setTimeout(()=>{delete control.dataset.labelKey;control.textContent=t(label)},1800)
 }catch{manual.value=url;manual.hidden=false;manual.focus();manual.select()}
}
}
const options=ui('variants')
function choices(attrs){
 if(!Array.isArray(attrs))return
 let groups=0
 for(const attr of attrs){
  if(!Array.isArray(attr.attr_values)||!attr.attr_values.length)continue
  const title=document.createElement('h3'),value=document.createElement('small'),row=document.createElement('div')
  title.textContent=/size|尺码|尺寸/i.test(attr.attr_title)?'Size':'Style'
  title.append(value);row.className='choices'
  for(const v of attr.attr_values){
   const name=String(v.attr_value||v.name||'').trim()
   if(!name)continue
   const button=document.createElement('button'),url=v.img||v.image||''
   button.dataset.choice=name;button.title=name;button.setAttribute('aria-pressed','false')
   if(/^https:\/\/|^\/gallery\//.test(url)){
    const image=new Image();image.loading='lazy';image.alt=name
    image.onerror=()=>button.textContent=choiceName(name)
    image.src=url;button.append(image)
   }else button.textContent=name
   button.onclick=()=>{
    for(const opt of row.children)opt.setAttribute('aria-pressed',String(opt===button))
    value.dataset.labelKey=name;value.textContent=choiceName(name)
    if(button.querySelector('img')){
     if(!sources.includes(url)){sources.push(url);index=sources.length-1;render()}
     else go(sources.indexOf(url))
    }
   }
   row.append(button)
  }
  if(row.children.length){groups++;options.append(title,row)}
 }
 ui('checkOptions').hidden=groups>0
 localize()
}
const initial=JSON.parse(options.dataset.initial)
if(initial.length)choices(initial)

function sellerPhotos(urls){
 const extra=urls.filter(u=>typeof u==='string'&&/^https:\/\/([a-z0-9-]+\.)*geilicdn\.com\//i.test(u)&&!sources.includes(u)).slice(0,10)
 if(extra.length){
  const active=sources[index]
  sources.splice(sources.length-pics.length,0,...new Set(extra))
  index=sources.indexOf(active);render()
 }
}
const priceBox=$('.info .price')
async function loadDetails(){
 if(!initial.length||sources.length-pics.length<2){
  try{
   const r=await fetch('https://findspreadsheet.com/api/Goods/getSkuData?weidian_id='+productId,{signal:AbortSignal.timeout(10000)})
   const d=await r.json()
   if(r.ok&&String(d.weidian_id)===productId){
    if(!initial.length)choices(d.specifications?.attrs)
    if(sources.length-pics.length<2&&Array.isArray(d.images))sellerPhotos(d.images)
   }
  }catch{/* Keep the catalog and the direct variant link. */}
 }
}
async function verify(){
 if(location.hostname!=='hipobuyspreadsheetfinds.com'&&location.hostname!=='www.hipobuyspreadsheetfinds.com')return
 const r=await fetch('/api/item/'+productId,{signal:AbortSignal.timeout(11500)})
 if(!r.ok)return
 const d=await r.json()
 if(d.id!==productId)return
 if(!pics.length&&Array.isArray(d.qc)&&d.qc.length){
  pics.push(...d.qc);sources.push(...pics);syncQC();render()
  if(location.hash==='#qc')go(sources.indexOf(pics[0]))
 }
}
function recent(){
 const store='hipoRecent',prior=JSON.parse(localStorage.getItem(store)||'[]').filter(x=>/^\d+$/.test(x.id)&&x.id!==productId).slice(0,12)
 const current={id:productId,name:$('h1').dataset.product,category:$('h1').dataset.category,image:sources[0],value:ui('listQuote').querySelector('b').dataset.price}
 localStorage.setItem(store,JSON.stringify([current,...prior].slice(0,13)))
 const section=ui('recent')
 for(const item of prior){
  const a=document.createElement('a')
  a.className='tile';a.href='/product/'+item.id+'/'
  a.innerHTML='<span class="thumb"><img loading="lazy" /></span><span class="name"></span><span class="price"></span>'
  a.querySelector('img').src=item.image
  Object.assign(a.querySelector('.name').dataset,{product:item.name,category:item.category})
  a.querySelector('.price').dataset.price=item.value
  section.lastElementChild.append(a)
 }
 section.hidden=!prior.length
 if(prior.length)localize()
}
recent();loadDetails();verify().catch(()=>{})
new IntersectionObserver(([entry])=>{
 $('.mobileBuy').hidden=entry.isIntersecting
}).observe(ui('hipo'))
