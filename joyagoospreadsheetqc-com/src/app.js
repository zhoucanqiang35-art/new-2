import {productLayout} from './offer.mjs'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const route=location.pathname.split('/')[1]||'home',query=new URLSearchParams(location.search),home=route==='home',pages=['spreadsheet','products','product','qc','saved'],base='https://findspreadsheet.com'
const labels={all:'All finds',shoes:'Sneakers', 'hoodies-sweaters':'Hoodies & sweaters','t-shirts':'T-shirts',jackets:'Jackets','pants-shorts':'Pants & shorts',accessories:'Accessories',headwear:'Headwear',jersey:'Jerseys',electronics:'Electronics',ShortSets:'Short sets','other-stuff':'Other'}
const langNames={en:'English','zh-Hans':'简体中文',es:'Español',fr:'Français',de:'Deutsch',it:'Italiano',pt:'Português',nl:'Nederlands',pl:'Polski',ru:'Русский',ja:'日本語',ko:'한국어',ar:'العربية',tr:'Türkçe',sv:'Svenska',da:'Dansk',no:'Norsk',fi:'Suomi',cs:'Čeština',hu:'Magyar',ro:'Română',uk:'Українська'}
const rates={USD:1.0935,EUR:1,GBP:.8373,CNY:7.2999,CAD:1.5591,AUD:1.6644,JPY:174.22,KRW:1471.19,HKD:8.5709,SGD:1.4129,CHF:.9085,SEK:11.2385,NOK:10.7778,DKK:7.4743,PLN:4.48,CZK:24.435,HUF:373.44,RON:5.343,BRL:6.4531,INR:100.859,THB:37.321,MYR:4.5047}
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let lang=localStorage.jlanguage||'en',currency=localStorage.jcurrency||'USD',saved=new Set(JSON.parse(localStorage.jsaved||'[]')),names=[],items=[],byId={},page=Math.max(1,parseInt(query.get('page'),10)||1),category=Object.hasOwn(labels,query.get('category'))?query.get('category'):'all',term=query.get('q')||'',matches=null,gallery,active,serial=0
const detail=$('#productPage'),grid=$('#grid'),search=$('#search input'),status=$('#status'),sort=$('#sort')
const usd=n=>currency==='USD'?Number((n/7.26).toFixed(2)):n*rates[currency]/rates.CNY
const price=x=>x.price>0?new Intl.NumberFormat(lang,{style:'currency',currency}).format(usd(x.price)):t('Check price')
const name=x=>names[x.index]||x.name
const get=async url=>{const res=await fetch(url,{signal:AbortSignal.timeout(12000)});if(!res.ok)throw Error();return res.json()}
import agents from './agents.json'
if(!Object.hasOwn(langNames,lang))lang='en'
if(!Object.hasOwn(rates,currency))currency='USD'
let strings={},changing=0,anchor
const chooser=$('#options')
const t=k=>strings[k]||k
const originals=new WeakMap()
function convert(value){
 const key=value.trim()
 if(!key)return value
 if(strings[key])return value.replace(key,t(key))
 const match=key.match(/^([0-9]+ )?(.+?)(\s*\([0-9,.]+\)| [→↗×♡♥·])?$/)
 if(match&&strings[match[2]])return value.replace(key,(match[1]||'')+t(match[2])+(match[3]||''))
 return value.replace(/^Photo (\d+)$/,(_,n)=>t('Photo')+' '+n)
}
function change(node,key,attr=false){
 const value=attr?node.getAttribute(key):node.nodeValue
 let rec=originals.get(node)||{}
 const source=rec[key]?.out===value?rec[key].src:value
 const out=convert(source)
 rec[key]={src:source,out};originals.set(node,rec)
 if(out!==value){if(attr)node.setAttribute(key,out);else node.nodeValue=out}
}
function localize(root=document.body){
 if(root.nodeType===3)root=root.parentElement
 if(!root||root.closest('script,style,#options,.name,.itemName,[data-price],.price,#lang,#currency'))return
 for(const key of ['placeholder','aria-label','title','alt'])if(root.hasAttribute(key))change(root,key,true)
 for(const child of root.childNodes){
 if(child.nodeType===3)change(child,'value')
 else if(child.nodeType===1)localize(child)
 }
}
new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)localize(n)}).observe(document.body,{childList:true,subtree:true})
const originalTitle=document.title,meta=$('meta[name=description]'),originalDesc=meta.content
async function prefs(){
 const rev=++changing
 const [dict,titles]=lang==='en'?[route==='product'?await get('/ui/en.json').catch(()=>({})): {},[]]:await Promise.all([get('/ui/'+lang+'.json'),pages.includes(route)?get('/lang/'+lang+'.json'):[]])
 if(rev!==changing)return
 strings=dict;names=titles
 document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr'
 $('#lang span').textContent=lang.slice(0,2).toUpperCase()
 $('#currency span').textContent=currency
 $('#lang').setAttribute('aria-label',t('Language'));$('#currency').setAttribute('aria-label',t('Currency'))
 const heading={spreadsheet:'Joyagoo Spreadsheet',guide:'How to Buy',faq:'FAQ',qc:'Warehouse QC Photos',saved:'Saved Finds',products:'All Products',product:'Product'}[route]
 document.title=heading?t(heading)+' | Joyagoo':t(originalTitle)
 meta.content=t(originalDesc)
 localize()
}
function hideOptions(){chooser.hidden=true;anchor?.setAttribute('aria-expanded','false');anchor=null}
function place(){
 if(!anchor)return
 const r=anchor.getBoundingClientRect()
 if(r.bottom<=0||r.top>=innerHeight){hideOptions();return}
 const up=r.bottom+256>innerHeight&&r.top>innerHeight-r.bottom
 chooser.style.left=Math.max(8,Math.min(innerWidth-chooser.offsetWidth-8,(anchor.id==='agents'?r.left:r.right-chooser.offsetWidth)))+'px'
 chooser.style.maxHeight=Math.min(250,Math.max(100,(up?r.top:innerHeight-r.bottom)-15))+'px'
 chooser.style.top=up?'auto':r.bottom+7+'px'
 chooser.style.bottom=up?innerHeight-r.top+7+'px':'auto'
}
function showOptions(button){
 if(anchor===button){hideOptions();return}
 setMenu(false);hideOptions();anchor=button;button.setAttribute('aria-expanded','true')
 let type=button.dataset.popup
 chooser.className=type
 if(type==='agents'){
 chooser.innerHTML=agents.map(([title,url,logo])=>'<a href="'+esc(url.replaceAll('IDHERE',active.id))+'" target="_blank" rel="noopener noreferrer"><img src="'+logo+'" alt="">'+title+'<span>↗</span></a>').join('')
 }else{
 const languages=type==='languages'
 let list=languages?Object.entries(langNames):Object.keys(rates).map(k=>[k,new Intl.DisplayNames([lang],{type:'currency'}).of(k)])
 chooser.innerHTML=list.map(([k,v])=>'<button data-choice="'+k+'" aria-pressed="'+(k===(languages?lang:currency))+'"><b>'+k.slice(0,languages?2:3).toUpperCase()+'</b>'+esc(v)+'</button>').join('')
 }
 chooser.hidden=false;place();chooser.scrollTop=0
 let selected=chooser.querySelector('[aria-pressed=true]')||chooser.firstElementChild
 selected.focus({preventScroll:true});chooser.scrollTop=Math.max(0,selected.offsetTop-85)
}
document.addEventListener('click',async e=>{
 const button=e.target.closest('[data-popup]')
 if(button){showOptions(button);return}
 const entry=e.target.closest('[data-choice]')
 if(entry&&anchor){
 const key=entry.dataset.choice,language=anchor.id==='lang',prev=lang
 anchor.focus({preventScroll:true})
 hideOptions()
 if(language){lang=key;try{await prefs();localStorage.jlanguage=lang}catch{lang=prev;await prefs()}}
 else{currency=localStorage.jcurrency=key;$('#currency span').textContent=currency}
 if(items.length)render();localize()
 }else if(!chooser.contains(e.target)||e.target.closest('a'))hideOptions()
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(anchor)anchor.focus({preventScroll:true});hideOptions();setMenu(false);return}
 if(!anchor||!chooser.contains(document.activeElement))return
 const rtl=document.documentElement.dir==='rtl'
 const shift={ArrowDown:2,ArrowUp:-2,ArrowRight:rtl?-1:1,ArrowLeft:rtl?1:-1}[e.key]
 if(shift){e.preventDefault();const i=[...chooser.children].indexOf(document.activeElement);chooser.children[i+shift]?.focus()}
})
document.addEventListener('focusin',e=>{if(anchor&&e.target!==anchor&&!chooser.contains(e.target))hideOptions()})
window.addEventListener('resize',place)
window.addEventListener('scroll',place,{passive:true})
function setMenu(on){$('#mainNav').classList.toggle('open',on);$('#menu').setAttribute('aria-expanded',String(on))}
$('#menu').onclick=()=>setMenu(!$('#mainNav').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu,#mainNav'))setMenu(false)})
$('nav [data-nav="'+route+'"]')?.classList.add('active')
for(const d of $$('dialog'))d.onclick=e=>{if(e.target.closest('[data-close]')||e.target===d&&e.target.tagName==='DIALOG')d.close()}
if(!home){$('#compact').append($('#search'));$('#hero').hidden=true;if($('#guide'))$('#guide').hidden=route!=='guide';if($('#faq'))$('#faq').hidden=route!=='faq';$('#catalog').hidden=!pages.includes(route);$('#all').hidden=true;sort.hidden=false;document.title=({spreadsheet:'Joyagoo Spreadsheet',guide:'How to Buy',faq:'FAQ',qc:'Warehouse QC Photos',saved:'Saved Finds',products:'All Products',product:'Product'})[route]+' | Joyagoo Spreadsheet'}
if(route==='product'){$('#catalog').hidden=true;detail.hidden=false}
if(route==='faq'||route==='guide')$('#compact').hidden=true
let qcOnly=['products','spreadsheet'].includes(route)&&query.get('qc')==='1',table=route==='spreadsheet'?query.get('view')!=='grid':route==='products'&&query.get('view')==='table',lookup=route==='qc'||home
const shelf=route==='products'||route==='spreadsheet'
let full=query.get('scope')==='all'
const heart=id=>'<button class="save '+(saved.has(id)?'liked':'')+'" data-save="'+id+'" aria-label="Save product" aria-pressed="'+saved.has(id)+'">'+$('#heart').innerHTML+'</button>'
function card(x,qc=false){return '<article class="card"><a href="/product/'+x.id+'/'+(qc?'?qc=1':'')+'" data-open="'+x.id+'" data-qc="'+qc+'"><div class="pic"><img loading="lazy" src="'+esc(qc?x.qc[0]:x.image)+'" alt="'+esc(name(x))+'">'+(x.qc.length?'<span class="badge">'+$('#qcicon').innerHTML+x.qc.length+' QC</span>':'')+'</div><span class="name" title="'+esc(name(x))+'">'+esc(name(x))+'</span><span class="price" data-price="'+x.id+'">'+price(x)+'</span></a>'+heart(x.id)+'</article>'}
document.addEventListener('error',e=>{let img=e.target;if(img.tagName!=='IMG')return;let x=byId[img.closest('[data-open]')?.dataset.open];if(x&&!img.dataset.tried&&img.closest('[data-open]').dataset.qc!=='true'){img.dataset.tried=1;gallery??=get('/data/gallery.json').catch(()=>({}));gallery.then(g=>{const src=g[x.id]?.find(u=>u!==x.image);if(src)img.src=src;else img.alt='Photo unavailable'});return}img.alt='Photo unavailable';img.style.objectFit='contain'},true)
function rememberList(){
 const url=new URL(location.href)
 const set=(key,v)=>v?url.searchParams.set(key,v):url.searchParams.delete(key)
 set('page',page>1?page:null)
 set('category',category==='all'?null:category)
 set('sort',sort.value==='featured'?null:sort.value)
 if(shelf){
  set('scope',full?'all':null)
  set('view',table===(route==='spreadsheet')?null:table?'table':'grid')
  set('qc',qcOnly?'1':null)
 }
 if(url.href!==location.href)history.replaceState(history.state,'',url)
}
function render(){
if(route==='product'){if(active){$('.itemName').textContent=name(active);$('.mainpic').alt=name(active);repaint(active);document.title=name(active)+' | Joyagoo';refreshSpecs()}return}

let list=matches||items
const curated=shelf&&!full&&!matches&&!term&&!qcOnly
if(curated)list=list.filter(x=>x.pick)
if(shelf){
 $('#range').hidden=!!(term||matches||qcOnly)
 for(const el of $$('#range button'))el.setAttribute('aria-pressed',String((el.dataset.scope==='all')===full))
}
if(route==='saved')list=list.filter(x=>saved.has(x.id))
if(route==='qc'||qcOnly)list=list.filter(x=>x.qc.length)
if(category!=='all')list=list.filter(x=>x.category===category)
if(term){let words=term.toLowerCase().split(/\s+/),id=term.match(/\d{9,13}/)?.[0];list=list.filter(x=>id?x.id===id:term.includes(x.path)||words.every(w=>(x.name+' '+name(x)+' '+labels[x.category]+' '+t(labels[x.category])+' '+x.path).toLowerCase().includes(w)))}
let cmp={low:(a,b)=>a.price-b.price,high:(a,b)=>b.price-a.price,popular:(a,b)=>b.views-a.views,latest:(a,b)=>b.date-a.date}[sort.value]
if(cmp)list=[...list].sort(cmp)
else if(!matches)list=[...list].sort((a,b)=>route==='qc'||qcOnly?a.qcRank-b.qcRank:a.order-b.order)
let size=home&&!term&&!matches?12:48,total=Math.ceil(list.length/size)
page=Math.min(page,total||1)
rememberList()
$('#title').textContent=matches?'Image matches':term?'Search results ('+list.length+')':route==='qc'?'Warehouse QC photos':route==='saved'?'Saved finds':route==='spreadsheet'?'Joyagoo Spreadsheet':(curated||home||qcOnly)?(qcOnly?'Finds with QC':'Joyagoo Finds'):'All products ('+list.length.toLocaleString('en-US')+')'
$('#tabs').innerHTML=Object.entries(labels).filter(([k])=>k==='all'||(route!=='qc'&&!qcOnly)||items.some(x=>x.category===k&&x.qc.length)).map(([k,l])=>'<button data-tab="'+k+'" class="'+(category===k?'active':'')+'">'+l+'</button>').join('')
if(table&&list.length){
grid.className='sheet'
grid.innerHTML='<table><thead><tr><th>Product</th><th>Price</th><th>QC photos</th><th>Weidian ID</th></tr></thead><tbody>'+list.slice((page-1)*size,page*size).map(x=>'<tr><td><a data-open="'+x.id+'" href="/product/'+x.id+'/"><img loading="lazy" alt="" src="'+esc(x.image)+'"><span>'+esc(name(x))+'</span></a></td><td data-price="'+x.id+'">'+price(x)+'</td><td>'+(x.qc.length?'<a data-open="'+x.id+'" data-qc="true" href="/product/'+x.id+'/?qc=1">'+x.qc.length+' photos ↗</a>':'—')+'</td><td>'+x.id+'</td></tr>').join('')+'</tbody></table>'
}else{
grid.className='grid'
grid.innerHTML=list.slice((page-1)*size,page*size).map(x=>card(x,route==='qc')).join('')||'<div class="empty">'+(route==='saved'?'Tap the heart on a product to save it here.':'No matching products.')+' <a href="/products/?scope=all">Browse all products →</a></div>'
}
$('#paging').innerHTML=home&&!matches&&!term&&total>1?(page===1?'<button data-page="1">More finds →</button>':'<button data-page="-1">Previous</button>'+page+' / '+total+'<button data-page="1" '+(page===total?'disabled':'')+'>Next</button>'):total>1?'<button data-page="-1" '+(page===1?'disabled':'')+'>Previous</button>'+page+' / '+total+'<button data-page="1" '+(page===total?'disabled':'')+'>Next</button>':''
}
if(shelf){
$('#qcOnly').setAttribute('aria-pressed',String(qcOnly))
for(const el of $$('#range button'))el.onclick=()=>{
 full=el.dataset.scope==='all'
 page=1
 render()
}
$('#rows').setAttribute('aria-pressed',String(table));$('#cards').setAttribute('aria-pressed',String(!table))
$('#qcOnly').onclick=()=>{qcOnly=!qcOnly;$('#qcOnly').setAttribute('aria-pressed',String(qcOnly));if(qcOnly&&!items.some(x=>x.category===category&&x.qc.length))category='all';page=1;render()}
for(let key of ['rows','cards'])$('#'+key).onclick=()=>{table=key==='rows';$('#rows').setAttribute('aria-pressed',String(table));$('#cards').setAttribute('aria-pressed',String(!table));render()}
}
if(!home){if(['low','high','popular','latest'].includes(query.get('sort')))sort.value=query.get('sort')
sort.onchange=()=>{page=1;render()}}
search.addEventListener('input',()=>{
 for(const el of $$('[data-mode]'))el.search=search.value.trim()?'?q='+encodeURIComponent(search.value.trim()):''
})
$('#search').onsubmit=async e=>{
 e.preventDefault()
 const q=search.value.trim()
 if(lookup){
 const id=q.match(/(?:[?&](?:itemID|id|weidian_id)=|\/product\/|^)([0-9]{10})(?![0-9])/i)?.[1]
 if(id){
 try{const data=items.length?byId:await get('/data/ids.json')
 if(Object.hasOwn(data,id)){location.href='/product/'+id+'/?qc=1';return}}catch{}
 }
 }
 location.href=(route==='qc'||qcOnly?'/qc/':home||route==='spreadsheet'?'/spreadsheet/':'/products/')+'?q='+encodeURIComponent(q)
}
search.value=term
$('#camera').onclick=()=>$('#file').click()
$('#file').onchange=async e=>{
const file=e.target.files[0];if(!file)return
e.target.value='';status.textContent='Finding similar products…'
try{const bitmap=await createImageBitmap(file),c=document.createElement('canvas');c.width=c.height=8;const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,8,8);ctx.imageSmoothingQuality='high';ctx.drawImage(bitmap,0,0,8,8);bitmap.close();const data=ctx.getImageData(0,0,8,8).data,pixels=Uint8Array.from({length:192},(_,i)=>data[Math.floor(i/3)*4+i%3])
const worker=new Worker('/worker.js');const ids=await new Promise((ok,fail)=>{worker.onmessage=e=>{worker.terminate();e.data.matches?ok(e.data.matches):fail()};worker.onerror=fail;worker.postMessage({pixels,id:1})})
sessionStorage.jImage=JSON.stringify(ids)
if(!shelf||qcOnly){location.href='/products/?image=1';return}
const imageURL=new URL(location.href)
imageURL.searchParams.delete('q');imageURL.searchParams.set('image','1')
history.replaceState(history.state,'',imageURL)
matches=ids.map(i=>items[i]).filter(Boolean);category='all';page=1;term=search.value='';sort.value='featured';render();status.innerHTML='<span>Visual matches by color and shape</span> · <a href="/products/">Clear search ×</a>';$('#catalog').scrollIntoView()
}catch{status.textContent='Could not compare this image. Try a JPG or PNG.'}}
function repaint(x){for(let el of $$('[data-price="'+x.id+'"]'))el.textContent=price(x)}
let refreshSpecs=()=>{}
function open(x,qc=false){
 const ticket=++serial;active=x
 document.title=name(x)+' | Joyagoo'
 const baked=$('#photoGrid')?[...$$('#photoGrid img')].map(i=>i.getAttribute('src')):[x.image]
 const photos=baked.length?baked:[x.image]
 detail.innerHTML=productLayout(x,esc(name(x)),labels[x.category],price(x),photos,esc)
 if(saved.has(x.id))$('#saveItem').textContent='Saved ♥'
 $('#copyProduct').onclick=async()=>{
  const url=location.origin+'/product/'+x.id+'/'
  try{await navigator.clipboard.writeText(url);$('#copyProduct').textContent='Link copied';setTimeout(()=>$('#copyProduct').textContent='Copy product link',1800)}
  catch{const field=$('#manualCopy');field.value=url;field.hidden=false;field.select()}
 }
 let list=photos,index=0,tab=false
 function select(i){
  index=(i+list.length)%list.length
  $('.mainpic').src=list[index]
  $$('.thumbs button').forEach((b,j)=>b.classList.toggle('active',j===index))
  const rail=$('.thumbs'),btn=rail.children[index]
  if(btn)rail.scrollLeft=btn.offsetLeft-(rail.clientWidth-btn.offsetWidth)/2
  $('#position').textContent=(index+1)+' / '+list.length
 }
 function zoom(src){$('#zoom img').src=src;$('#zoom').showModal()}
 $('.mainpic').onclick=()=>zoom($('.mainpic').src)
 $('#prevPic').onclick=()=>select(index-1)
 $('#nextPic').onclick=()=>select(index+1)
 function setTab(useQC){
  tab=useQC&&x.qc.length>0;list=tab?x.qc:photos
  $('#prevPic').disabled=$('#nextPic').disabled=list.length<2
  $('#listing').hidden=!tab;$('#warehouse').hidden=tab
  $('#warehouse').textContent='QC photos ('+x.qc.length+')'
  $('#photoHeading').textContent=tab?'QC photos':'Product photos'
  $('#explain').textContent=tab?'Warehouse photos from previous orders. Check the size tag and details against your chosen variant.':x.qc.length?'Listing images from the seller. Open QC photos to inspect previous orders.':'Seller photos only. No warehouse photos are loaded for this listing.'
  const markup=list.map((p,i)=>'<button data-pic="'+i+'" aria-label="Photo '+(i+1)+'"><img loading="lazy" alt="" referrerpolicy="no-referrer" src="'+esc(p)+'"></button>').join('')
  $('.thumbs').innerHTML=markup;$('#photoGrid').innerHTML=markup
  $('#prevPic').disabled=$('#nextPic').disabled=list.length===1
  select(0)
 }
 $('.thumbs').onclick=e=>{const b=e.target.closest('button');if(b)select(+b.dataset.pic)}
 $('#photoGrid').onclick=e=>{const b=e.target.closest('button');if(b){select(+b.dataset.pic);zoom(list[index])}}
 $('#listing').onclick=()=>setTab(false)
 $('#warehouse').onclick=()=>{if(x.qc.length)setTab(true);else $('#explain').textContent='No verified QC photos available here. Check your warehouse after ordering.'}
 setTab(qc)
 let data=JSON.parse($('#itemSpecs')?.textContent||'{}'),chosen={}
 const safePic=u=>typeof u==='string'&&/^(https:\/\/|\/item\/)/.test(u)
 refreshSpecs=()=>{
  const field=$('#variants')
  field.replaceChildren()
  if(!data.s?.length&&!data.z?.length){
   const check=document.createElement('a')
   check.className='confirmOptions';check.href=$('.buy').href;check.target='_blank';check.rel='noopener sponsored'
   check.innerHTML='<span>Style</span> / <span>Size</span> · Joyagoo ↗'
   field.append(check)
  }
  for(const [key,label] of [['s','Style'],['z','Size']]){
   if(!data[key]?.length)continue
   const group=document.createElement('div'),title=document.createElement('b')
   title.textContent=label;field.append(title,group)
   group.className=key==='s'?'swatches':'sizes'
   data[key].forEach((v,i)=>{
    const [raw,src]=Array.isArray(v)?v:[v,null]
    const text=strings.__variants?.[raw]||String(raw||i+1)
    const b=document.createElement('button');b.type='button';b.title=text;b.setAttribute('aria-label',text)
    b.setAttribute('aria-pressed',String(chosen[key]===i))
    if(safePic(src)){
     const img=document.createElement('img');img.alt=text;img.referrerPolicy='no-referrer';img.loading='lazy'
     img.onerror=()=>{b.textContent=text};img.src=src;b.append(img)
    }else b.textContent=text
    b.onclick=()=>{
     chosen[key]=i;for(const el of group.children)el.setAttribute('aria-pressed',String(el===b))
     if(safePic(src)&&b.firstElementChild){
      if(tab)setTab(false)
      if(!photos.includes(src)){photos.push(src);setTab(false)}
      select(photos.indexOf(src))
     }
    }
    group.append(b)
   })
  }
 }
 refreshSpecs()
 get(base+'/api/Goods/getSkuData?weidian_id='+x.id).then(d=>{
  if(ticket!==serial||String(d.weidian_id)!==x.id)return
  if(+d.price===x.price){$('#priceNote').textContent='Price checked on Findspreadsheet · Shipping excluded.'}
  for(const a of d.specifications?.attrs||[]){
   if(!a.attr_values?.length)continue
   if(/size|尺码|尺寸/i.test(a.attr_title))data.z??=a.attr_values.map(v=>v.attr_value)
   else data.s??=a.attr_values.map(v=>[v.attr_value,v.img])
  }
  refreshSpecs()
 }).catch(()=>{})
 if(!x.qc.length)get(base+'/qcradar-qc.php?item='+x.id).then(d=>{
  if(ticket!==serial||d.platform!=='weidian'||String(d.itemId)!==x.id||d.status!=='ready')return
  x.qc=d.images.filter(i=>!i.video&&/^https:\/\//.test(i.display)).map(i=>i.display)
  $('#warehouse').textContent='QC photos ('+x.qc.length+')'
  if(x.qc.length){if(qc)setTab(true);else $('#explain').textContent='Warehouse photos available. Open QC photos to inspect them.'}
 }).catch(()=>{})
}
document.addEventListener('click',e=>{
let el=e.target.closest('[data-page],[data-tab],[data-open],[data-save]');if(!el)return;let d=el.dataset
if(d.open)return
if(d.save){if(saved.has(d.save))saved.delete(d.save);else saved.add(d.save);localStorage.jsaved=JSON.stringify([...saved]);if(el.id==='saveItem')el.textContent=saved.has(d.save)?'Saved ♥':'Save ♡';render();return}
if(d.tab){category=d.tab;page=1;render();$('#tabs .active').scrollIntoView({block:'nearest',inline:'nearest'});return}
if(d.page){page+=Number(d.page);render();$('#catalog').scrollIntoView()}})
async function init(){if(!pages.includes(route)){await prefs();localize();return}
status.textContent='Loading products…'
try{
const embedded=route==='product'&&$('#productData')
const source=embedded?[JSON.parse(embedded.textContent)]:get('/data/items.json')
;[items]=await Promise.all([source,prefs()])
items.forEach((x,i)=>{byId[x.id]=x;x.index??=i;x.order=x.pick||100000+i});status.textContent='';
if(shelf&&query.has('image')&&sessionStorage.jImage){matches=JSON.parse(sessionStorage.jImage).map(i=>items[i]).filter(Boolean);status.innerHTML='<span>Visual matches by color and shape</span> · <a href="/products/">Clear search ×</a>'}
render()
if(route==='product'){const direct=location.pathname.split('/')[2],x=byId[direct||query.get('id')];if(x&&!direct){location.replace('/product/'+x.id+'/'+(query.get('qc')==='1'?'?qc=1':'')+location.hash);return}if(x)open(x,query.get('qc')==='1');else status.textContent='Product unavailable.'}
}catch{status.textContent='The catalog could not load. Refresh to try again.'}}
init().then(()=>localize())
window.addEventListener('pageshow',async e=>{
 if(!e.persisted)return
 saved=new Set(JSON.parse(localStorage.jsaved||'[]'))
 if(active)$('#saveItem').textContent=saved.has(active.id)?'Saved ♥':'Save ♡'
 lang=localStorage.jlanguage||'en'
 currency=localStorage.jcurrency||'USD'
 await prefs()
 if(items.length)render()
})

// Official guide screenshots also work as ordinary image links without JS.
for(const link of $$('[data-enlarge]')){
 link.onclick=e=>{
  const box=$('#zoom')
  if(!box.showModal||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  const img=box.querySelector('img'),raw=$('#originalShot')
  img.src=raw.href=link.href
  img.alt=link.querySelector('img').alt
  raw.hidden=false
  box.classList.add('reading')
  box.showModal()
  box.scrollTop=0
 }
}
const shot=$('#zoom img')
shot.addEventListener('click',()=>{
 if($('#zoom').classList.contains('reading'))shot.classList.toggle('actual')
})
$('#zoom').addEventListener('close',()=>{shot.classList.remove('actual');$('#zoom').classList.remove('reading');$('#originalShot').hidden=true})

// On small screens open one FAQ topic at a time. Direct links reveal both levels.
if(home){
 const toggles=$$('.groupToggle')
 function showTopic(selected){
  for(const el of toggles)el.setAttribute('aria-expanded',String(el===selected))
 }
 for(const button of toggles)button.onclick=()=>{
  const opening=button.getAttribute('aria-expanded')!=='true'
  showTopic(opening?button:null)
  if(button.getBoundingClientRect().top<0)button.scrollIntoView({block:'start'})
 }
 function revealQuestion(){
  const question=document.getElementById(location.hash.slice(1))
  const button=question?.closest('.qaGroup')?.querySelector('.groupToggle')
  if(!button)return
  showTopic(button)
  if(question.matches('details'))question.open=true
  question.scrollIntoView({block:'start'})
 }
 document.querySelector('#faq').classList.add('grouped')
 if(window.matchMedia?.('(max-width: 375px) and (max-height: 700px)').matches)showTopic(null)
 window.addEventListener('hashchange',revealQuestion)
 revealQuestion()
}
