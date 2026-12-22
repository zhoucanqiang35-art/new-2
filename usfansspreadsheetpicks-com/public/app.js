import {setup,local} from './preferences.js?v=live25'
import {watch,priceCatalog} from './live.js?v=live25'
import {suggestions} from './suggest.js?v=live25'
await setup()
watch()
suggestions(local)

function amount(x,tag='strong'){
 const e=document.createElement(tag)
 e.dataset.itemPrice=x.id;e.dataset.usd=x.d;e.dataset.cny=x.detail
 e.textContent='$'+Number(e.dataset.usd).toFixed(2)
 return e
}
const $=s=>document.querySelector(s),el=(tag,txt,cls)=>{let e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e}
const read=async path=>{const r=await fetch(path);if(!r.ok)throw Error();return r.json()}
let saved=new Set()
try{saved=new Set(JSON.parse(localStorage.getItem('us-saved')||'[]'))}catch{}
function sync(){
 $('#count').textContent=saved.size||''
 document.querySelectorAll('[data-save]').forEach(b=>b.setAttribute('aria-pressed',saved.has(b.dataset.save)))
}
sync()
if($('#menu')){
 const nav=$('nav'),menu=$('#menu')
 const set=open=>{nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open))}
 menu.onclick=()=>set(!nav.classList.contains('open'))
 document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))set(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false)})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-save]'),t=e.target.closest('[data-photo]')
 if(t&&!t.closest('#mediaStudio,#photoMirror')){
 $('#mainPic').src=t.dataset.photo
 document.querySelectorAll('[data-photo]').forEach(b=>b.setAttribute('aria-pressed',b===t))
 $('#origin').textContent=t.dataset.origin
 }
 if(!b)return
 const id=b.dataset.save
 if(saved.has(id))saved.delete(id);else saved.add(id)
 try{localStorage.setItem('us-saved',JSON.stringify([...saved]))}catch{}
 sync()
 if(location.pathname==='/saved/')location.reload()
})
if($('#copy'))$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('#copy').textContent='Copied'}catch{prompt(local('Copy this link'),location.href)}}
function fallback(img){
 if(img.closest('#mediaStudio,#photoMirror'))return
 if(img.src.includes('findspreadsheet.com')&&img.src.endsWith('.webp')&&img.dataset.failed)return
 if(img.closest('.thumbs')){img.closest('button').hidden=true;return}
 if(img.id==='mainPic'&&!img.dataset.failed){
 img.dataset.failed=1
 const t=[...document.querySelectorAll('.thumbs img')].find(t=>t.src!==img.src&&t.naturalWidth)
 if(t){img.src=t.src;return}
 }
 if(img.classList.contains('failed'))return
 if(img.closest('.pic')||img.id==='mainPic'){img.classList.add('failed');img.src='/brand.webp';img.style.objectFit='scale-down';img.alt='Photo unavailable'}
}
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement)fallback(e.target)},true)
for(let i of document.images)if(i.complete&&!i.naturalWidth)fallback(i)
function feature(img){
 const c=document.createElement('canvas');c.width=c.height=64
 const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';ctx.fillStyle='#fff';ctx.fillRect(0,0,64,64)
 const k=64/Math.max(img.width,img.height),w=k*img.width,h=k*img.height
 ctx.drawImage(img,(64-w)/2,(64-h)/2,w,h)
 const out=[]
 for(const size of [8,4]){
 const t=document.createElement('canvas');t.width=t.height=size;const g=t.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,size,size)
 const pixels=g.getImageData(0,0,size,size).data
 for(let j=0;j<pixels.length;j+=4){const [r,g,b]=pixels.slice(j,j+3);if(size===8)out.push(Math.round(.299*r+.587*g+.114*b));else out.push(r,g,b)}
 }
 return out
}
function distance(encoded,f){
 let bits=0,v=0,i=0,sum=0
 for(const c of atob(encoded)){
 v=v<<8|c.charCodeAt(0);bits+=8
 while(bits>=6){bits-=6;sum+=Math.abs(((v>>bits&63)*4+2)-f[i])*(i<64?.55/64:.45/48);i++}
 }
 return sum
}
if(innerWidth<701&&$('.finder input'))$('.finder input').placeholder='Product, ID or link'
if(innerWidth<701&&$('.search input')&&!$('.search input[type=hidden]'))$('.search input').placeholder='Product, ID or link'
if($('#catalog'))start().catch(()=>$('#status').textContent='Catalog unavailable. Please refresh.')
async function start(){
 const page=$('#catalog').dataset.page,params=new URLSearchParams(location.search),q=(params.get('q')||'').trim(),status=$('#status'),results=$('#results'),pager=$('#pages'),sort=$('#sort'),qc=$('#withQC'),input=$('.search input')
 let current=Math.max(1,parseInt(params.get('page'))||Number($('#catalog').dataset.current)||1),products=priceCatalog(await read('/catalog.json?v=live25')),rows=products,token=0,label=''
 if(input)input.value=q
 if(page.startsWith('category/'))rows=products.filter(x=>x.c===page.split('/')[1])
 if(page==='spreadsheet')rows=[...products].sort((a,b)=>(a.rank??99)-(b.rank??99)||b.v-a.v)
 if(['category/shoes-qc','category/watches','category/glasses'].includes(page)){const {families}=await import('/families.js');rows=products.filter(families[page.split('/')[1]][1])}
 if(page==='category/belts')rows=products.filter(x=>x.belt)
 if(page==='category/bags')rows=products.filter(x=>/bag|backpack|tote|purse/i.test(x.t))
 if(page==='category/shorts')rows=products.filter(x=>x.c==='pants-shorts'&&/shorts/i.test(x.t))
 if(page.startsWith('brands/'))rows=products.filter(x=>x.b.some(b=>b.toLowerCase().replaceAll('ü','u').replaceAll(' ','-')===page.split('/')[1]))
 if(page==='qc-finder')rows=[...products]
 if(page==='new-arrivals')rows=[...products].sort((a,b)=>a.n-b.n)
 if(page==='under-30')rows=products.filter(x=>x.d<30)
 if(page==='saved')rows=products.filter(x=>saved.has(x.id))
 if(page==='search'){
 const match=q.match(/(?:product\/(?:3\/)?|[?&]itemid=|^)(\d{7,})(?:[/?&#]|$)/i)
 const mainPath=q.match(/^(?:https?:[/][/])?(?:www[.])?findspreadsheet[.]com(\/[^?#]+)/i)?.[1]
 const words=q.toLowerCase().replace(/hoodies/g,'hoodie').replace(/sneakers/g,'sneaker').split(/\s+/)
 rows=products.filter(x=>match?x.id===match[1]:mainPath?x.s===mainPath:words.every(k=>[x.t,local(x.t),x.c,x.s,x.id,...x.b,...x.b.map(local)].join(' ').toLowerCase().includes(k)))
 if(params.has('qc')&&rows.length===1)label=rows[0].q.length?'Warehouse photos available · ':rows[0].qcState==='unknown'?'QC photos not verified · ':'No warehouse photos for this ID · '
 if(q)$('.inner h1').textContent='Results for “'+q.slice(0,70)+'”'
 }
 if(page.startsWith('category/')||page.startsWith('brands/')||['best-finds','qc-finder','under-30'].includes(page))rows=[...rows].sort((a,b)=>b.v-a.v)
 if(page==='qc-finder')rows.sort((a,b)=>Number(!!b.q.length)-Number(!!a.q.length))
 const originalRows=rows
 let comparing=false
 function draw(){
 if(page==='under-30'&&!comparing)rows=products.filter(x=>x.d<30)
 const list=rows.filter(x=>(!qc?.checked||x.q.length)&&(!$('#budget')?.value||x.d<Number($('#budget').value))&&(!$('#kind')?.value||($('#kind').value==='belts'?x.belt:x.c===$('#kind').value)))
 const fn={new:(a,b)=>a.n-b.n,popular:(a,b)=>b.v-a.v,low:(a,b)=>a.d-b.d,high:(a,b)=>b.d-a.d}[sort?.value]
 if(fn)list.sort(fn)
 const size=page==="home"?18:42;const num=Math.ceil(list.length/size)
 current=Math.max(1,Math.min(num,current))
 status.textContent=label+list.length.toLocaleString('en-US')+(list.length===1?' product':' products')
 const group=el('div','','grid')
 for(const x of list.slice((current-1)*size,current*size)){
 const art=el('article'),a=el('a'),pic=el('div','','pic'),im=el('img'),btn=el('button','','like')
 a.href='/product/'+x.id+'/'
 im.alt=x.t;im.referrerPolicy='no-referrer';im.loading=page==='home'&&group.childElementCount<6?'eager':'lazy';im.src=x.match||((page==='qc-finder'||page==='category/shoes-qc'||params.has('qc'))&&x.q.length?x.q[0]:x.i)
 if(x.match&&x.match!==x.i)im.addEventListener('error',()=>{im.classList.remove('failed');im.style.objectFit='cover';im.src=x.i;im.alt=x.t},{once:true})
 pic.append(im)
 if((page==='qc-finder'||params.has('qc')||comparing)&&!x.q.length)pic.append(el('span','Seller photo','badge sellerTag'))
 if(x.q.length)pic.append(el('span','QC · '+x.q.length,'badge'))
 a.append(pic,el('div',x.t,'name'),el('span',x.id,'itemId'),el('span',x.q.length?x.q.length+' QC photos':'Seller photos','photoInfo'),amount(x))
 btn.dataset.save=x.id;btn.setAttribute('aria-label','Save '+x.t);const quick=el('button','','quickview')
 quick.setAttribute('aria-label','Quick view '+x.t);quick.title='Quick view'
 quick.onclick=()=>peek(x)
 art.append(a,btn,quick)
 if(page==='home'){
 a.querySelector('.photoInfo').textContent=x.q.length?x.q.length+' QC':'—'
 a.querySelector('.photoInfo').before(el('span',x.v.toLocaleString('en-US'),'views'))
 const links=el('div','','cardLinks'),details=el('a','Product details'),open=el('a')
 details.href=a.href
 open.href='https://usfans.com/product/3/'+x.id
 open.target='_blank';open.rel='noopener sponsored'
 open.append(el('span','Open USFans'),' ↗')
 links.append(details,open);art.append(links)
 }
 group.append(art)
 }
 results.replaceChildren(list.length?group:el('p',page==='saved'?'Select a heart on a product to save it here.':'No matches. Try a shorter name, a Weidian item ID or another filter.'))
 pager.replaceChildren()
 if(num>1){
 for(const [text,step] of [['Previous',-1],[current+' / '+num,0],['Next',1]]){
 const linked=!comparing&&step&&current+step>=1&&current+step<=num&&page!=='home'&&!['saved','search','image-search'].includes(page)&&!qc?.checked&&!$('#budget')?.value&&!$('#kind')?.value&&sort?.value==='default'
 if(linked){
 const link=el('a',text)
 link.href='/'+page+'/'+(current+step===1?'':'page/'+(current+step)+'/')+'#catalog'
 link.rel=step>0?'next':'prev'
 pager.append(link);continue
 }
 const b=el(step?'button':'span',text)
 if(step){b.disabled=current+step<1||current+step>num;b.onclick=()=>{current+=step;const u=new URL(location.href);u.searchParams.set('page',current);history.replaceState({},'',u);draw();(page==='home'?$('.shelf'):status).scrollIntoView({block:'start'})}}
 pager.append(b)
 }}
 sync()
 }
 if(page==='home'){
 const cat=$('#catalog'),tabs=[...document.querySelectorAll('[data-list]')],departments=[...document.querySelectorAll('[data-aisle]')],preferred=cat.dataset.picks.split(',').map(Number)
 const priority=new Map(preferred.map((n,i)=>[n,i]))
 const popular=[...products].sort((a,b)=>b.v-a.v)
 const editorial=[...popular].sort((a,b)=>(priority.get(a.n)??(100+(a.rank??99)))-(priority.get(b.n)??(100+(b.rank??99))))
 let section=Number(params.get('feed'))||0,aisle=params.get('aisle')||''
 sort.value=params.get('sort')||'default'
 function refresh(reset=true){
 if(reset)current=1
 const active=departments.find(t=>t.dataset.aisle===aisle)
 if(!active||aisle==='all')aisle=''
 if(!tabs[section])section=0
 departments.forEach(t=>t.setAttribute('aria-current',(t===active||(!aisle&&t.dataset.aisle==='all'))?'true':'false'))
 tabs.forEach((t,i)=>t.setAttribute('aria-pressed',i===section))
 rows=section===4?products:section===1?popular:editorial
 if(section===2)rows=rows.filter(x=>x.d<30)
 if(section===3)rows=rows.filter(x=>x.q.length)
 if(aisle)rows=rows.filter(x=>aisle==='belts'?x.belt:aisle==='bags'?/bag|backpack|tote|purse/i.test(x.t):aisle==='shorts'?x.c==='pants-shorts'&&/shorts/i.test(x.t):aisle==='pants-shorts'?x.c===aisle&&!/shorts/i.test(x.t):x.c===aisle)
 $('.selectionInfo').hidden=!aisle&&section===0
 $('#resetAisle').textContent=(active?.textContent.trim()||tabs[section].textContent)+' ×'
 if(reset){
 const u=new URL(location.href)
 for(const [key,v] of Object.entries({aisle,feed:section,sort:sort.value==='default'?'':sort.value,page:''}))if(v)u.searchParams.set(key,v);else u.searchParams.delete(key)
 history.replaceState({},'',u)
 }
 draw()
 }
 tabs.forEach((t,i)=>t.onclick=()=>{section=i;sort.value='default';refresh()})
 departments.forEach(t=>t.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();aisle=aisle===t.dataset.aisle||t.dataset.aisle==='all'?'':t.dataset.aisle;section=0;sort.value='default';refresh()})
 $('#resetAisle').onclick=()=>{section=0;aisle='';sort.value='default';refresh()}
 sort.onchange=()=>refresh()
 refresh(false)
 const modes=[...cat.querySelectorAll('[data-mode]')]
 function changeMode(mode){mode=mode==='sheet'?'sheet':'grid';
 cat.classList.toggle('tableview',mode==='sheet')
 modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
 }
 modes.forEach(b=>b.onclick=()=>{changeMode(b.dataset.mode);try{sessionStorage.setItem('finds-view',b.dataset.mode)}catch{}})
 try{changeMode(sessionStorage.getItem('finds-view'))}catch{}
 const suggest=$('#suggest')
 input.oninput=()=>{
 const value=input.value.toLowerCase().trim()
 const pid=value.match(/(?:product\/3\/|itemid=)(\d{7,})/)?.[1]
 suggest.replaceChildren();suggest.hidden=value.length<2
 if(suggest.hidden)return
 const found=editorial.filter(x=>pid?x.id===pid:x.id.startsWith(value)||value.split(/\s+/).every(w=>(x.t+' '+local(x.t)+' '+x.b.map(local).join(' ')+' '+x.c).toLowerCase().includes(w))).slice(0,4)
 for(const item of found){
 const a=el('a'),img=el('img')
 img.alt='';img.src=item.i;img.referrerPolicy='no-referrer';a.href='/product/'+item.id+'/'
 a.append(img,el('span',item.t),amount(item,'b'));suggest.append(a)
 }
 const link=el('a','Search all products for “'+input.value.slice(0,45)+'”')
 link.href='/search/?q='+encodeURIComponent(input.value);suggest.append(link)
 }
 input.onfocus=()=>{if(input.value)input.oninput()}
 input.onkeydown=e=>{if(e.key==='Escape')suggest.hidden=true}
 document.addEventListener('click',e=>{if(!e.target.closest('.search'))suggest.hidden=true})
 return
 }
 if(sort){
 sort.value=params.get('sort')||'default';qc.checked=params.has('onlyqc')
 const kind=$('#kind'),budget=$('#budget')
 for(const opt of [...kind.options])if(opt.value&&!rows.some(x=>opt.value==='belts'?x.belt:x.c===opt.value))opt.remove()
 kind.value=params.get('type')||'';budget.value=params.get('max')||''
 $('#clear').onclick=()=>{kind.value=budget.value='';qc.checked=false;sort.value='default';sort.onchange()}
 const filter=$('.filterMenu')
 document.addEventListener('click',event=>{if(!filter.contains(event.target))filter.open=false})
 document.addEventListener('keydown',event=>{if(event.key==='Escape')filter.open=false})
 const toggle=$('#toggle')
 function view(mode){results.classList.toggle('ledger',mode);toggle.querySelector('img').src=mode?'/icons/grid-2x2.svg':'/icons/rows-3.svg';toggle.setAttribute('aria-label',mode?'Show grid':'Show list')}
 view(false)
 toggle.onclick=()=>view(!results.classList.contains('ledger'))
 sort.onchange=qc.onchange=kind.onchange=budget.onchange=()=>{current=1;const url=new URL(location.href);url.pathname='/'+page+'/';url.searchParams.delete('page');url.searchParams.set('type',kind.value);url.searchParams.set('max',budget.value);url.searchParams.set('sort',sort.value);if(qc.checked)url.searchParams.set('onlyqc',1);else url.searchParams.delete('onlyqc');history.replaceState({},'',url);draw()}
 document.addEventListener('pricesupdated',()=>{
  if(page==='under-30'||['high','low'].includes(sort.value)||budget.value)draw()
 })
 draw();if(page!=='qc-finder')return
 }
 async function compare(file){
 if(!file)return
 const seq=++token
 if(file.size>25*1024*1024||!['image/png','image/webp','image/jpeg'].includes(file.type)){status.textContent='Choose a JPG, PNG or WebP under 25 MB.';return}
 try{
 status.textContent='Reading photo…';results.replaceChildren();pager.replaceChildren()
 const image=await createImageBitmap(file),f=feature(image);image.close()
 if(seq!==token)return;const sample=$('#sample');if($('#queryPreview'))$('#queryPreview').hidden=false;if(sample.src)URL.revokeObjectURL(sample.src);sample.src=URL.createObjectURL(file);sample.hidden=false
 const [{shards},map,exact]=await Promise.all([read('/image-index.json'),read('/map.json'),read('/fingerprints.json').catch(()=>({}))]),scores=new Map()
 const digest=window.crypto?.subtle?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join(''):null
 let count=0
 for(let i=0;i<shards.length;i+=4){
 const batch=await Promise.all(shards.slice(i,i+4).map(s=>read(s.url)))
 if(seq!==token)return
 for(const [ids,h,u] of batch.flat()){
 const d=digest&&(exact[u]===digest||exact['preview:'+u]===digest)?-1:distance(h,f);count++
 for(const k of ids){const id=map[k];if(id&&(!scores.has(id)||scores.get(id).d>d))scores.set(id,{d,u})}
 }
 status.textContent='Compared '+count.toLocaleString('en-US')+' images…'
 }
 const index=new Map(products.map(x=>[x.id,x]))
 if(seq!==token)return
 if(sort){sort.value='default';qc.checked=false;$('#kind').value='';$('#budget').value='';history.replaceState({},'','/qc-finder/')}
 current=1;comparing=true
 rows=[...scores].filter(([id])=>index.has(id)).sort((a,b)=>a[1].d-b[1].d).slice(0,36).map(([id,v])=>({...index.get(id),match:/^\/(media|pics|p)\//.test(v.u)||v.u.startsWith('https://findspreadsheet.com/')?v.u:index.get(id).i}))
 label=count.toLocaleString('en-US')+' images compared · Closest matches · ';draw()
 }catch{if(seq!==token)return;status.textContent='Unable to read the picture or index. Please choose another photo or retry.'}
 }
 const drop=$('#drop'),file=$('#drop input')
 if(!file)return
 if($('#removePhoto'))$('#removePhoto').onclick=()=>{
 token++;comparing=false;rows=originalRows;label='';current=1
 const sample=$('#sample');URL.revokeObjectURL(sample.src);sample.removeAttribute('src');sample.hidden=true;$('#queryPreview').hidden=true
 $('#clear').click()
 }
 file.onchange=()=>{compare(file.files[0]);file.value=''};drop.ondragover=e=>e.preventDefault();drop.ondrop=e=>{e.preventDefault();compare(e.dataTransfer.files[0])};document.onpaste=e=>{if(e.clipboardData?.files?.length){e.preventDefault();compare(e.clipboardData.files[0])}}
 if(page==='qc-finder'){
 const area=$('#catalog')
 area.ondragover=e=>e.preventDefault()
 area.ondrop=e=>{e.preventDefault();if(!drop.contains(e.target))compare(e.dataTransfer.files[0])}
 }
}
function peek(x){
 const dialog=$('#peek'),body=$('#previewBody'),left=el('div'),right=el('div'),photo=el('img','','previewPic'),caption=el('p','Seller photo'),thumbs=el('div','','previews')
 photo.alt=x.t;photo.src=x.i;photo.referrerPolicy='no-referrer'
 for(const [i,u] of [x.i,...x.q].entries()){
 const btn=el('button'),thumb=el('img')
 thumb.src=u;thumb.alt=i?'QC photo '+i:'Seller photo';thumb.referrerPolicy='no-referrer';btn.append(thumb)
 btn.onclick=()=>{photo.src=u;caption.textContent=i?'Warehouse QC · '+i+' / '+x.q.length:'Seller photo';[...thumbs.children].forEach(p=>p.setAttribute('aria-pressed',p===btn))}
 btn.setAttribute('aria-pressed',!i);thumbs.append(btn)
 }
 left.append(photo,caption,thumbs)
 const buy=el('a','Buy on USFans','btn'),detail=el('a','View full details','detailLink'),like=el('button','','like'),bar=el('div','','links')
 buy.href='https://usfans.com/product/3/'+x.id;buy.target='_blank';buy.rel='noopener sponsored'
 detail.href='/product/'+x.id+'/'
 like.dataset.save=x.id;like.setAttribute('aria-label','Save product');bar.append(buy,like)
 right.append(el('small','Weidian · '+x.id),el('h2',x.t),amount(x),el('p','Shipping not included'),el('p',x.q.length?x.q.length+' warehouse photos available. Check the variant before ordering.':x.qcState==='unknown'?'QC photos not verified':'No warehouse photos for this item yet.'),bar,detail)
 body.replaceChildren(left,right);sync();dialog.showModal();dialog.scrollTop=0
}
if($('#dismiss'))$('#dismiss').onclick=()=>$('#peek').close()
if($('#peek'))$('#peek').onclick=e=>{if(e.target===$('#peek'))$('#peek').close()}

const rail=$('#categoryBox'),opener=$('#categoryToggle')
if(rail&&opener){
 const trigger=opener.parentElement,nav=$('nav')
 const show=open=>{rail.hidden=!open;opener.setAttribute('aria-expanded',String(open))}
 let timer
 const cancel=()=>clearTimeout(timer)
 const leave=()=>{cancel();timer=setTimeout(()=>{if(!rail.contains(document.activeElement))show(false)},220)}
 trigger.querySelector('a').onpointerenter=e=>{if(e.pointerType==='mouse'&&!nav.classList.contains('open')){cancel();show(true)}}
 for(const el of [trigger,rail]){el.onpointerleave=e=>{if(e.pointerType==='mouse'&&!nav.classList.contains('open'))leave()};el.onpointerenter=cancel}
 opener.onclick=()=>{cancel();show(rail.hidden)}
 opener.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();show(true);rail.querySelector('a').focus()}}
 document.addEventListener('click',e=>{if(!trigger.contains(e.target)&&!rail.contains(e.target))show(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!rail.hidden){show(false);opener.focus()}})
 trigger.addEventListener('focusout',e=>{if(e.relatedTarget&&!trigger.contains(e.relatedTarget))show(false)})
}
for(const strip of document.querySelectorAll('.pills')){
 if(strip.closest('#categoryBox'))continue
 const active=strip.querySelector('[aria-current]')
 if(active)strip.scrollLeft=active.offsetLeft-strip.offsetLeft-(strip.clientWidth-active.offsetWidth)/2
 strip.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.deltaX||!e.deltaY)return
  const before=strip.scrollLeft
  strip.scrollLeft+=e.deltaY
  if(before!==strip.scrollLeft)e.preventDefault()
 },{passive:false})
}
if($('#shoeArchive')){
 const form=$('#shoeArchive form'),field=form.elements.namedItem('q'),out=$('#shoeMatches'),viewer=$('#shoeViewer')
 const sets=[...document.querySelectorAll('.shoeSet')]
 const full=viewer.querySelector('.fullQC')
 let startTouch
 full.addEventListener('touchstart',e=>{
  startTouch=e.touches.length===1?e.touches[0]:null
 },{passive:true})
 full.addEventListener('touchcancel',()=>{startTouch=null})
 full.addEventListener('touchend',e=>{
  const start=startTouch
  startTouch=null
  if(!start||e.touches.length||!e.changedTouches.length)return
  const dx=e.changedTouches[0].clientX-start.clientX
  const dy=e.changedTouches[0].clientY-start.clientY
  if(Math.abs(dx)<45||Math.abs(dx)<1.5*Math.abs(dy))return
  e.preventDefault()
  viewer.querySelector(dx<0?'.row button:last-child':'.row button:first-child').click()
 },{passive:false})
 function bindPhotos(section){
  const photos=[...section.querySelectorAll('.shoeGallery a')]
  photos.forEach((a,i)=>a.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey)return
   e.preventDefault()
   const step=delta=>{
    i=(i+delta+photos.length)%photos.length
    full.href=photos[i].href
    full.querySelector('img').src=photos[i].href
    viewer.querySelector('span').textContent='QC '+(i+1)+' / '+photos.length
   }
   i=photos.indexOf(a);step(0)
   const [close,prev,next]=viewer.querySelectorAll('button')
   close.onclick=()=>viewer.close();prev.onclick=()=>step(-1);next.onclick=()=>step(1)
   viewer.onkeydown=event=>{if(event.key==='ArrowLeft')step(-1);if(event.key==='ArrowRight')step(1)}
   viewer.showModal()
  })
 }
 sets.forEach(bindPhotos)
 const live=$('#latestQC'),tabs=$('.qcTabs'),buttons=[...tabs.querySelectorAll('button')]
 const params=new URLSearchParams(location.search)
 let mode=buttons.find(b=>b.dataset.qc===params.get('status'))?.dataset.qc||'ready'
 tabs.hidden=false
 function navigate(){
  const url=new URL(location.href)
  if(field.value.trim())url.searchParams.set('q',field.value.trim())
  else url.searchParams.delete('q')
  if(mode==='ready')url.searchParams.delete('status')
  else url.searchParams.set('status',mode)
  history.replaceState({},'',url)
  filterShoes()
 }
 buttons.forEach(b=>b.onclick=()=>{field.value='';mode=b.dataset.qc;navigate()})
 const shoes=Promise.all([read('/catalog.json?v=live25'),import('/families.js')]).then(([rows,{isShoeListing}])=>rows.filter(isShoeListing))
 let seq=0
 async function filterShoes(){
  const token=++seq,value=field.value.trim().toLowerCase(),id=value.match(/(?:product\/(?:3\/)?|[?&]itemid=|^)(\d{7,})(?:[/?&#]|$)/)?.[1]
  const source=value.match(/^(?:https?:\/\/)?(?:www\.)?findspreadsheet\.com(\/shoes\/[^?#]+)/)?.[1]
  const hits=(await shoes).filter(x=>!value?x.qcState===mode:source?x.s.toLowerCase()===source:id?x.id===id:value.split(/\s+/).every(w=>[x.id,x.t,local(x.t),...x.b].join(' ').toLowerCase().includes(w)))
  if(seq!==token)return
  live.hidden=true
  live.querySelector('.shoeGallery').replaceChildren()
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(!value&&mode===b.dataset.qc)))
  const keys=new Set(hits.map(x=>x.id))
  sets.forEach(s=>s.hidden=!keys.has(s.dataset.id))
  const total=hits.reduce((n,x)=>n+x.q.length,0)
  $('#shoeCount').textContent=total===0&&hits.some(x=>x.qcState==='unknown')?'QC photos not verified':total+' QC photos'
  out.replaceChildren()
  if(!value){
   if(mode==='ready')return
   $('#shoeCount').textContent=hits.length.toLocaleString('en-US')+' products'
  }
  const reset=el('button','Clear filters','plain')
  reset.onclick=()=>{field.value='';form.requestSubmit()}
  out.append(reset)
  if(!hits.length)out.append(el('p','No matches. Try a shorter name, a Weidian item ID or another filter.'))
  if(hits.length===1&&value){
   const x=hits[0]
   const row=el('div','','qcRow'),link=el('a',x.t),note=el('span'),sourceLink=el('a','FindSpreadsheet QC ↗')
   link.href='/product/'+x.id+'/'
   sourceLink.href='https://findspreadsheet.com'+x.s+'#qcPhotosBadge'
   sourceLink.target='_blank';sourceLink.rel='noopener noreferrer'
   const status={unknown:'QC photos not verified',none:'No QC photos listed',ready:'Warehouse photos available'}
   note.textContent=status[x.qcState]
   row.append(link,el('small',x.id),note,sourceLink)
   out.append(row)
   row.setAttribute('aria-busy','true')
   try{
    const fresh=await read('/api/shoe-qc?id='+x.id)
    if(token!==seq||fresh.id!==x.id)return
    if(fresh.status!=='ready'){
     if(!x.q.length&&Object.hasOwn(status,fresh.status)){
      note.textContent=status[fresh.status]
      $('#shoeCount').textContent=fresh.status==='none'?'0 QC photos':status.unknown
     }
     return
    }
    if(!Array.isArray(fresh.images)||!fresh.images.length||fresh.images.length<=x.q.length)return
    const gallery=live.querySelector('.shoeGallery')
    for(const [i,url] of fresh.images.entries()){
     const a=$('#latestImage').content.firstElementChild.cloneNode(true)
     a.href=url;a.querySelector('img').src=url
     a.querySelector('span').textContent='QC '+(i+1)+' / '+fresh.images.length
     gallery.append(a)
    }
    live.querySelector('a').href=link.href;live.querySelector('a').textContent=x.t
    live.querySelector('small').textContent=x.id
    bindPhotos(live)
    sets.forEach(section=>section.hidden=true)
    live.hidden=false
    note.textContent=status.ready
    $('#shoeCount').textContent=fresh.images.length+' QC photos'
   }catch{}finally{row.removeAttribute('aria-busy')}
   return
  }
  const missing=hits.filter(x=>!x.q.length)
  let start=0
  function render(){
   for(const x of missing.slice(start,start+18)){
    const row=el('div','','qcRow'),link=el('a',x.t),source=el('a','FindSpreadsheet QC ↗')
    link.href='/category/shoes-qc/?q='+x.id;source.href='https://findspreadsheet.com'+x.s+'#qcPhotosBadge';source.target='_blank';source.rel='noopener'
    row.append(link,el('small',x.id),source);out.append(row)
   }
   start+=18
   if(start<missing.length){const more=el('button','Next','plain');more.onclick=()=>{more.remove();render()};out.append(more)}
  }
  if(!hits.some(x=>x.q.length))render()
  else if(missing.length){const other=el('button','FindSpreadsheet QC ↗','plain');other.onclick=()=>{other.remove();render()};out.append(other)}
 }
 form.onsubmit=e=>{e.preventDefault();mode='ready';navigate()}
 field.value=params.get('q')||''
 filterShoes()
 document.addEventListener('findslanguage',filterShoes)
}

const featured=document.querySelector('.fourPicks .grid')
if(featured){
 const cards=[...featured.children],small=matchMedia('(max-width:760px)')
 const controls=document.createElement('div')
 controls.className='pages25'
 const prev=el('button','‹'),next=el('button','›'),counter=el('span')
 prev.setAttribute('aria-label','Previous');next.setAttribute('aria-label','Next')
 counter.setAttribute('aria-live','polite')
 controls.append(prev,counter,next)
 featured.after(controls)
 const short=matchMedia('(max-height:700px)')
 let per=short.matches?2:4,pages=Math.ceil(cards.length/per)
 short.addEventListener('change',()=>{
  const offset=page*per
  per=short.matches?2:4;pages=Math.ceil(cards.length/per)
  turn(Math.floor(offset/per))
 })
 let page=0,touch
 function turn(n){
  page=(n+pages)%pages
  cards.forEach((card,i)=>card.hidden=small.matches&&Math.floor(i/per)!==page)
  counter.textContent=(page+1)+' / '+pages
 }
 prev.onclick=()=>turn(page-1);next.onclick=()=>turn(page+1)
 featured.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
 featured.addEventListener('touchend',e=>{
  if(!touch||!small.matches)return
  const x=e.changedTouches[0].clientX-touch.clientX,y=e.changedTouches[0].clientY-touch.clientY
  if(Math.abs(x)>50&&Math.abs(x)>Math.abs(y)*1.5)turn(page+(x<0?1:-1))
  touch=null
 },{passive:true})
 small.addEventListener('change',()=>turn(page))
 turn(0)
}
