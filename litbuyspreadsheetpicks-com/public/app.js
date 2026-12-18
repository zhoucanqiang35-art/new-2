import {shippingLabel} from './offer.js?v=32'
import {brandLabel,brandTitle,canonicalQuery,displayQuery} from './brands.js'
import {initCurrency,updateQuote} from './currency.js?v=32'
import {productName,optionLabel} from './localize.js'
import {productView} from './product.js?v=32'
import {watchGallery} from './gallery.js'
import {loadStyles} from './variants.js'
import {selectedCategory} from './categories.js'
import {card,esc,pic,buy,url,svg} from './shared.js'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],path=document.body.dataset.path,[area,key]=path.split('/'),params=new URLSearchParams(location.search),read=async s=>{let r=await fetch(s);if(!r.ok)throw Error(s);return r.json()},json=s=>read('/'+s+'.json'),get=k=>JSON.parse(localStorage.getItem('lb-'+k)||'[]'),set=(k,v)=>localStorage.setItem('lb-'+k,JSON.stringify(v))
let lang='en',request=0,currentProduct
const originalTitle=document.title
const siteTitle=()=>['LitBuy',t('Spreadsheet'),t('Picks')].join(' ')
const choices=all('#languages [data-l]')
function languageMenu(open){
 $('#languages').hidden=!open
 $('#lang').setAttribute('aria-expanded',String(open))
}
async function switchLanguage(code){
 const token=++request
 $('#lang').setAttribute('aria-busy','true')
 try{
  const next=await json('lang/'+code)
  if(token!==request)return
  dict=next;lang=code
  if(lang==='zh')dict.cats['hoodies-sweaters']='卫衣'
  $('#lang span').textContent=lang.toUpperCase()
  for(const b of choices)b.setAttribute('aria-pressed',String(b.dataset.l===lang))
  translate()
  if($('#results')&&catalog.length){$('#total').textContent=$('#total').textContent.split(' ')[0]+' '+t('items');all('#pager button').forEach((b,i)=>b.textContent=t(i?'Next':'Previous'))}
  if($('#matches .card')){
 $('#status').textContent=$('#matches').dataset.count+' '+t('items')
 all('#pager button').forEach((b,i)=>b.textContent=t(i?'Next':'Previous'))
}
  sync()
  try{localStorage.setItem('lbLang',code)}catch{}
 }finally{if(token===request)$('#lang').removeAttribute('aria-busy')}
}
let dict={},catalog=[],by={},qc={},meta={},saved=get('saved'),comp=get('compare'),page=1
const t=k=>dict.ui?.[k]||k,name=p=>brandTitle(productName(p,dict),lang)
let noticeTimer
function notify(s,link){
 const n=$('#notice')
 clearTimeout(noticeTimer)
 n.textContent=s
 if(link){const a=document.createElement('a');a.href=link;a.textContent=s;n.replaceChildren(a)}
 n.hidden=false
 noticeTimer=setTimeout(()=>n.hidden=true,link?5500:2600)
}
function track(event,id){window.gtag?.('event',event,/^\d+$/.test(id)?{item_id:id}:{})}
$('#menu').onclick=()=>$('#nav').classList.toggle('show')
$('#lang span').textContent=lang.toUpperCase()
$('#lang').onclick=()=>languageMenu($('#languages').hidden)
document.addEventListener('keydown',e=>{if(e.key==='Escape')languageMenu(false)})
document.addEventListener('click',async e=>{
let a=e.target.closest('a'),btn=e.target.closest('button')
if(!e.target.closest('#languages,#lang'))languageMenu(false)
if(!e.target.closest('#nav,#menu'))$('#nav').classList.remove('show')
if(a?.href.startsWith('https://litbuy.com/'))track(a.matches('.join,.claim')?'click_register':'click_buy',a.href.split('/').pop())
if(!btn)return
if(btn.dataset.agent){showAgents(btn);return}
const {l,save,compare,layout,zoom,thumb}=btn.dataset
if(l){languageMenu(false);$('#lang').focus({preventScroll:true});try{await switchLanguage(l)}catch{notify(t('Language')+' · '+t('Please try again'))}return}
if(layout){let section=btn.closest('section');section.querySelector('.grid').classList.toggle('rows',layout==='rows');section.querySelectorAll('[data-layout]').forEach(b=>b.classList.toggle('chosen',b===btn))}
if(save||compare){
let arr=save?saved:comp,id=save||compare,idx=arr.indexOf(id)
if(idx<0){if(compare&&arr.length>=4){notify(t('Compare up to four items'));return}arr.push(id)}else arr.splice(idx,1)
if(compare&&idx<0&&area!=='compare')notify(t('Compare')+' →','/compare/')
set(save?'saved':'compare',arr);if(area==='saved'||area==='compare')render();sync()
}
if(zoom){$('dialog').classList.toggle('instructions',zoom.includes('/guide/'));$('dialog img').src=zoom;$('dialog').showModal();track('view_photo',zoom)}
if(btn.hasAttribute('data-share')){
 const url=location.href.split('#')[0]
 try{
  if(navigator.share){await navigator.share({title:document.title,url});return}
 }catch(error){if(error.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);notify(t('Link copied'))}
 catch{window.prompt(t('Copy link'),url)}
}
if(btn.dataset.move){
 const items=all('.thumbs button:not([hidden])')
 if(!items.length)return
 const cur=items.findIndex(x=>x.getAttribute('aria-pressed')==='true')
 const n=cur<0?(btn.dataset.move==='1'?0:items.length-1):(cur+Number(btn.dataset.move)+items.length)%items.length
 items[n].click()
 items[n].scrollIntoView({inline:'nearest',block:'nearest'})
}
if(thumb){
const linked=$('.film').hasAttribute('data-linked')
const style=btn.closest('.styles')?btn:linked?all('.swatches button').find(b=>b.dataset.thumb===thumb):null
const tile=btn.closest('.thumbs')?btn:linked?all('.thumbs button').find(b=>b.dataset.thumb===thumb&&!b.hidden):null
all('.thumbs button').forEach(b=>b.setAttribute('aria-pressed',String(b===tile)))
if(tile&&linked){
 const strip=tile.parentElement,area=strip.getBoundingClientRect(),r=tile.getBoundingClientRect()
 if(r.left<area.left||r.right>area.right)strip.scrollLeft+=r.left-area.left-(area.width-r.width)/2
}
if(style&&linked){
 const grid=style.parentElement,area=grid.getBoundingClientRect(),r=style.getBoundingClientRect()
 if(r.top<area.top||r.bottom>area.bottom)grid.scrollTop+=r.top-area.top-(area.height-r.height)/2
}
if(e.isTrusted||linked)$('.styles').dataset.used='1'
all('.swatches button').forEach(b=>b.setAttribute('aria-pressed',String(b===style)))
$('.styles output').textContent=style?.title||''
$('.mainPhoto img').referrerPolicy='no-referrer';$('.mainPhoto img').src=thumb;$('.mainPhoto').dataset.zoom=thumb}
})
$('dialog').onclick=()=>$('dialog').close()
function sync(){
for(let b of all('[data-save],[data-compare]')){let on=b.dataset.save?saved.includes(b.dataset.save):comp.includes(b.dataset.compare);b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))}
$('.saved b').hidden=!saved.length;$('.saved b').textContent=saved.length
}
function translate(){
for(const ticket of all('.parcelTicket')){
 ticket.setAttribute('aria-label',t('40% off shipping'))
 ticket.querySelector('.ticketShipping').textContent=shippingLabel[lang]||shippingLabel.en
 ticket.querySelector('.ticketValue b').hidden=lang!=='en'
}
for(const a of all('[data-brand]')){
 a.textContent=brandLabel(a.dataset.brand,lang)
 a.title=a.dataset.brand
}
const search=$('.search input'),q=params.get('q')
if(search&&q&&canonicalQuery(search.value)===canonicalQuery(q))search.value=displayQuery(q,lang)
document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr'
for(const e of all('[data-t]')){
 if(e.id==='status'&&e.dataset.failed){e.textContent=t('Image search')+' · '+t('Please try again');continue}
 if(e.id==='status'&&$('#preview')?.src)continue
 e.dataset.orig??=e.textContent
 e.textContent=t(e.dataset.orig)
}
for(const e of all('[data-cat]')){
 e.dataset.en??=e.textContent
 e.textContent=lang==='en'&&!e.closest('.compInfo,.sources')?e.dataset.en:dict.cats?.[e.dataset.cat]||t(e.dataset.en)
}
for(const e of all('[data-name]')){
 const id=e.dataset.name,card=e.closest('.card')
 e.dataset.en??=e.textContent
 const title=name(by[id]||{id,name:e.dataset.en,category:e.dataset.category})
 e.textContent=title;e.title=title
 if(!card)continue
 card.querySelector('img').alt=title
 card.querySelector('[data-save]').setAttribute('aria-label',t('Save')+' '+title)
}
for(const [selector,key] of [['#menu','Menu'],['#lang','Language'],['dialog>button','Close'],['#order','Sort'],['#limit','Price'],['[data-layout=grid]','Grid'],['[data-layout=rows]','List'],['.chapters','Buying guides'],['.offer','New user offer'],['.bag','Buy on LitBuy'],['.money [data-compare]','Compare'],['.search a','Image search'],['.saved','Saved finds'],['[data-move="-1"]','Previous photo'],['[data-move="1"]','Next photo'],['.extras [data-save]','Save']]){
 for(const e of all(selector)){e.setAttribute('aria-label',t(key));e.title=t(key)}
}
for(const e of all('.search input')){
 e.placeholder=lang==='en'&&innerWidth<701?'Name, brand or ID':t('Search products, brands or Weidian ID')
 e.setAttribute('aria-label',t('Search'))
}
for(const b of all('[data-variant]')){
 b.title=b.querySelector('img').alt=optionLabel(b.dataset.variant,t)
 if(b.getAttribute('aria-pressed')==='true')$('.styles output').textContent=b.title
}
for(const b of all('[data-size]'))b.textContent=optionLabel(b.dataset.size,t)
$('dialog img').alt=t('View larger image')
if(currentProduct){
 updateQuote(currentProduct,lang,t)
 const title=name(currentProduct)
 document.title=title+' | '+siteTitle()
 $('.crumbs > span:last-child').textContent=title
 $('.crumbs a:nth-of-type(2)').textContent=dict.cats[currentProduct.category]
 $('.order h1').firstChild.nodeValue=title+' '
 for(const img of all('.gallery img,.qc img'))img.alt=title
}else if(path)document.title=($('main h1')?.textContent||t(originalTitle.split(' | ')[0]))+' | '+siteTitle()
else document.title=lang==='en'?originalTitle:siteTitle()+' | '+t('QC photos')+' · '+t('Under $30')
for(const [i,step] of all('.walk article').entries()){
 for(const e of step.querySelectorAll('[aria-label]'))e.setAttribute('aria-label',dict.stepTitles[i])
 for(const img of step.querySelectorAll('img'))img.alt=dict.stepTitles[i]
}
for(const k of ['qa','post','step'])for(let e of all('[data-'+k+']')){let [i,j]=e.dataset[k].split('-');let s=k==='step'?dict.steps[i]:dict[k==='qa'?'faq':'posts'][i][j];if(s)e.textContent=s}
}
function render(){
if(!$('#results'))return
let a=catalog,term=canonicalQuery(params.get('q')||'')
if(area==='saved'||area==='compare')a=(area==='saved'?saved:comp).map(i=>by[i]).filter(Boolean)
if(area==='category')a=selectedCategory(a,key)
if(key==='sets')a=a.filter(p=>p.category==='ShortSets')
if(key==='sneakers')a=selectedCategory(a,key)
if(key==='new')a=meta.winter.map(i=>by[i])
if(key==='popular')a=meta.picks.map(i=>by[i])
if(key?.startsWith('under'))a=[...new Set([...meta.budget.map(i=>by[i]),...catalog])].filter(p=>p.usd<+key.slice(6))
if(term){let tokens=term.split(/\s+/);a=a.filter(p=>{const s=[p.id,p.name,p.weidianId,p.category,name(p),dict.cats?.[p.category]].join(' ').toLowerCase();return tokens.every(t=>s.includes(t))})}
if($('#only').checked||area==='qc')a=a.filter(p=>p.q)
let max=+$('#limit').value,sort=$('#order').value
if(max)a=a.filter(p=>p.usd<max)
if(sort!=='default')a=[...a].sort((p,b)=>(sort==='asc'?1:-1)*(p.usd-b.usd))
let per=innerWidth<=760?12:36,n=Math.ceil(a.length/per);page=Math.max(1,Math.min(n,page))
$('#total').textContent=a.length+' '+(lang==='en'&&a.length===1?'item':t('items'))
$('#results').innerHTML=a.slice((page-1)*per,page*per).map(p=>area==='compare'?'<div class="compInfo">'+card(p)+'<b data-cat="'+p.category+'">'+esc(dict.cats[p.category])+'</b><p>Weidian '+p.weidianId+'</p><p><span data-t>QC photos</span> · '+p.q+'</p></div>':card(p,area==='qc'?qc[p.id][0].url:null)).join('')
document.documentElement.classList.remove('queryPending');$('#empty').hidden=!!a.length
$('#pager').innerHTML=n>1?'<button '+(page===1?'disabled':'')+'>'+t('Previous')+'</button><b>'+page+' / '+n+'</b><button '+(page===n?'disabled':'')+'>'+t('Next')+'</button>':''
all('#pager button').forEach((b,i)=>b.onclick=()=>{page+=i?1:-1;render();$('.filters').scrollIntoView()})
translate();sync()
}
async function detail(){
const id=key||params.get('id'),p=by[id]||by[meta.aliases[id]]||catalog.find(p=>p.weidianId===id)
if(!p){$('#detail').innerHTML='<p><span data-t>Item unavailable</span> · <a class="link" href="/finds/" data-t>All finds</a></p>';translate();return}
const galleries=await json('g/'+(+p.id%40)).catch(()=>({})),photos=[...new Set([pic(p),...(galleries[p.id]||[]).filter(u=>u!==p.image&&/^https:\/\//.test(u))])],real=qc[p.id]||[],src=esc(pic(p))
currentProduct=p;document.title=name(p)+' | '+siteTitle()
$('#detail').innerHTML=productView(p,name(p),dict.cats[p.category],photos)+'<h2 data-t>'+(real.length?'QC photos':'Product photos')+'</h2><p data-t>'+(real.length?'Archived warehouse photos. Your order may differ.':'No warehouse QC available. These are listing photos.')+'</p><div class="qc">'+(real.length?real:photos.map(url=>({url}))).map(o=>'<button data-zoom="'+esc(o.url)+'"><img loading="lazy" src="'+esc(o.url)+'" alt="'+esc(name(p))+'">'+esc(o.agent||'')+'</button>').join('')+'</div>'

translate();if(real.length)track('view_qc',p.weidianId);sync();initCurrency(()=>updateQuote(p,lang,t));watchGallery();loadStyles(p,t,buy,photos);refreshDetail(p)
}
function imageSearch(){
let run=0
const drop=$('#drop');$('#sample').onclick=async()=>find(await (await fetch('/photos/3594.webp')).blob())
drop.ondragover=e=>e.preventDefault()
drop.ondrop=e=>{e.preventDefault();find(e.dataTransfer.files[0])}
$('#upload').onchange=e=>find(e.target.files[0])
async function find(file){
if(!file)return
const seq=++run,st=$('#status')
try{
const img=await createImageBitmap(file),preview=$('#preview')
if(preview.src)URL.revokeObjectURL(preview.src);preview.src=URL.createObjectURL(file);preview.hidden=false
const v=feature(img);img.close()
let next=0,done=0,best=new Map();$('#matches').innerHTML='';$('#pager').replaceChildren()
delete st.dataset.failed;st.textContent='0 / 23'
async function worker(){
while(next<23&&seq===run){
let chunk=await json('index/'+next++)
for(let [ids,code,u] of chunk){
let id=ids.map(i=>meta.aliases[i]).find(i=>by[i]);if(!id||code.length!==112)continue
let dist=0;for(let j=0;j<112;j++)dist+=(v[j]-'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.indexOf(code[j]))**2
if(!best.has(id)||best.get(id).dist>dist)best.set(id,{id,dist,u})
}
if(seq===run)st.textContent=++done+' / 23'
}}
await Promise.all([worker(),worker(),worker(),worker()])
if(seq!==run)return
let hits=[...best.values()].sort((a,b)=>a.dist-b.dist).slice(0,60)
let current=1,per=innerWidth<=760?12:60,last=Math.ceil(hits.length/per)
$('#matches').dataset.count=hits.length
function showMatches(){
$('#pager').innerHTML=last>1?'<button '+(current===1?'disabled':'')+'>'+t('Previous')+'</button><b>'+current+' / '+last+'</b><button '+(current===last?'disabled':'')+'>'+t('Next')+'</button>':''
all('#pager button').forEach((b,i)=>b.onclick=()=>{current+=i?1:-1;showMatches()})
$('#matches').innerHTML=hits.slice((current-1)*per,current*per).map(({id,u})=>card(by[id],u.startsWith('https://')?u:null)).join('')
st.textContent=hits.length+' '+t('items');translate();sync();$('#matches').scrollIntoView({behavior:'smooth'})
}
showMatches()
}catch(e){st.dataset.failed='1';st.textContent=t('Image search')+' · '+t('Please try again')}
}}
  function feature(bitmap) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.fillStyle = '#fff';
    context.fillRect(0, 0, 64, 64);
    const scale = Math.min(64 / bitmap.width, 64 / bitmap.height);
    const width = bitmap.width * scale;
    const height = bitmap.height * scale;
    context.drawImage(bitmap, (64 - width) / 2, (64 - height) / 2, width, height);

    const small = document.createElement('canvas');
    small.width = small.height = 8;
    const pixels = small.getContext('2d', { willReadFrequently: true });
    pixels.drawImage(canvas, 0, 0, 8, 8);
    const rgba = pixels.getImageData(0, 0, 8, 8).data;
    const values = [];
    for (let i = 0; i < 64; i++) {
      const offset = i * 4;
      values.push(Math.round(.299 * rgba[offset] + .587 * rgba[offset + 1] + .114 * rgba[offset + 2]) >> 2);
    }
    small.width = small.height = 4;
    pixels.drawImage(canvas, 0, 0, 4, 4);
    const rgb = pixels.getImageData(0, 0, 4, 4).data;
    for (let i = 0; i < 16; i++) {
      for (let j = 0; j < 3; j++) values.push(rgb[i * 4 + j] >> 2);
    }
    return values;
  }
document.addEventListener('error',e=>{let x=e.target;if(x.tagName!=='IMG')return
const p=by[x.closest('[data-id]')?.dataset.id]
if(p&&!x.dataset.retry){x.dataset.retry='1';json('g/'+(+p.id%40)).then(g=>{const next=g[p.id]?.find(u=>u!==x.src);if(next)x.src=next;else x.alt=name(p)});return}
if(x.closest('.mainPhoto')){
 const next=all('.thumbs img').find(img=>img.src!==x.src&&!img.parentElement.hidden&&img.naturalWidth)
 if(next)next.parentElement.click()
}
if(x.closest('.thumbs,.qc'))x.parentElement.hidden=true
},true)
sync()
async function start(){
const initial=localStorage.getItem('lbLang')
await switchLanguage(choices.some(b=>b.dataset.l===initial)?initial:'en').catch(()=>switchLanguage('en'))
if(path==='blog'&&location.hash){
 const dest=document.getElementById(location.hash.slice(1))
 if(dest){await document.fonts.ready;requestAnimationFrame(()=>dest.scrollIntoView({block:'start'}))}
}
if(!path||!$('#results,#detail,#matches'))return
;[catalog,meta,qc]=await Promise.all([json('catalog'),json('metadata'),json('qc')])
for(const p of catalog){by[p.id]=p;p.static=meta.featured.includes(p.id);p.q=qc[p.id]?.length||0}
if($('#detail'))await detail()
if($('#matches'))imageSearch()
if($('#results')){

$('.search input').value=params.get('q')||''
$('#only').checked=area==='qc';$('#only').disabled=area==='qc'
all('.filters input,.filters select').forEach(e=>e.onchange=()=>{page=1;render()})
render()
}}
start().catch(e=>{console.error(e);if(document.documentElement.classList.contains('queryPending')){
 $('#results').replaceChildren();$('#total').textContent=t('Please try again');document.documentElement.classList.remove('queryPending')
}notify(t('All finds')+' · '+t('Please try again'))})
async function refreshDetail(p){
 if(!['litbuyspreadsheetpicks.com','www.litbuyspreadsheetpicks.com'].includes(location.hostname)&&!location.hostname.endsWith('.pages.dev'))return
 try{
 const d=await read('/api/item/'+p.id)
 if(Number(d.usd)>0&&Number(d.cny)>0){p.price=d.cny;p.usd=Number(d.usd);updateQuote(p,lang,t)}
 if(d.images?.length){
 const g=$('.qc');g.previousElementSibling.removeAttribute('data-t');g.previousElementSibling.textContent='FindSpreadsheet · '+d.images.length;g.previousElementSibling.previousElementSibling.dataset.orig='QC photos';g.previousElementSibling.previousElementSibling.textContent=t('QC photos')
 g.innerHTML=d.images.map(u=>'<button data-zoom="'+esc(u)+'"><img loading="lazy" src="'+esc(u)+'" alt="QC"></button>').join('')
 }
 }catch{}
}

const platformBox=$('#platforms')

let agentList
let trigger
function dismiss(){
 platformBox.close()
 trigger?.setAttribute('aria-expanded','false')
 trigger=null
}
document.addEventListener('pointerdown',e=>{if(!platformBox.contains(e.target)&&!e.target.closest('[data-agent]'))dismiss()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&trigger){trigger.focus({preventScroll:true});dismiss()}})
window.addEventListener('resize',dismiss)
window.addEventListener('scroll',dismiss)
platformBox.onclick=e=>{if(e.target.closest('button,a'))dismiss()}
async function showAgents(button){
 const id=button.dataset.agent
 if(trigger===button){dismiss();return}
 dismiss();trigger=button
 if(!/^\d+$/.test(id))return
 const grid=platformBox.querySelector('.platformGrid')
 try{
 agentList??=await json('agents')
 if(trigger!==button)return
 const names=['Joyagoo','OopBuy','LoveGoBuy','HipoBuy','Sugargoo','KakoBuy','Superbuy','LoongBuy','USFans','MuleBuy','Hoobuy','OOTDBuy','OrientDig','EastMallBuy','PonyBuy','PikoBuy','LoloBuy','PanGlobalBuy']
 grid.innerHTML=agentList.map(([slug,template],i)=>'<a href="'+esc(template.replaceAll('{id}',id))+'" target="_blank" rel="noopener sponsored"><img src="/agents/'+slug+'.webp" alt=""/><span>'+names[i]+'</span></a>').join('')+'<a href="https://weidian.com/item.html?itemID='+id+'" target="_blank" rel="noopener">Weidian</a>'
 platformBox.querySelector('p').textContent='Weidian '+t('Product ID')+' · '+id
 platformBox.show();grid.scrollTop=0
 button.setAttribute('aria-expanded','true')
 const rect=button.getBoundingClientRect(),w=platformBox.offsetWidth,h=platformBox.offsetHeight
 platformBox.style.left=Math.max(8,Math.min(innerWidth-w-12,rect.right-w))+'px'
 platformBox.style.top=Math.max(8,Math.min(innerHeight-h-8,rect.bottom+6+h>innerHeight&&rect.top>h+6?rect.top-h-6:rect.bottom+6))+'px'
 platformBox.querySelector('button').focus({preventScroll:true})
 }catch{notify(t('No results'))}
}

if(path==='blog'){
 const chapters=all('.chapters a')
 const mark=()=>{
  const current=chapters.filter(a=>document.getElementById(a.hash.slice(1)).getBoundingClientRect().top<100).at(-1)||chapters[0]
  for(const a of chapters)if(a===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
 }
 window.addEventListener('scroll',mark,{passive:true})
 mark()
}
