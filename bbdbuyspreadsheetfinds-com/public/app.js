const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],page=document.body.dataset.page,params=new URLSearchParams(location.search),cards=$('#cards'),statusBox=$('#status')
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const json=async file=>{let r=await fetch('/'+file+'.json');if(!r.ok)throw Error();return r.json()}
function readSaved(){
 try{
  const data=JSON.parse(localStorage.getItem('bbd-finds')||'[]')
  return new Set(Array.isArray(data)?data.filter(id=>/^\d+$/.test(id)):[])
 }catch{return new Set()}
}
let saved=readSaved(),items=[],shown=[],pg=Math.max(1,parseInt(params.get('page'))||1)
const saveBtn=id=>`<button data-save="${id}" aria-label="Save find"><svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none"><path d="M20.8 4.6a5.6 5.6 0 0 0-8 0l-.8.9-.9-.9a5.6 5.6 0 0 0-8 8L12 21.5l8.8-8.9a5.6 5.6 0 0 0 0-8Z"/></svg></button>`
function sync(){
 all('[data-save]').forEach(el=>{let on=saved.has(el.dataset.save);el.setAttribute('aria-pressed',on);el.setAttribute('aria-label',translate(on?'Remove from saved':'Save find'))})
 $('sup').hidden=!saved.size;$('sup').textContent=saved.size
}
sync()
function syncSaved(){
 saved=readSaved()
 sync()
 if(page==='saved'&&items.length)showSaved()
}
window.addEventListener('pageshow',syncSaved)
window.addEventListener('storage',e=>{if(!e.key||e.key==='bbd-finds')syncSaved()})
document.addEventListener('click',e=>{
 let btn=e.target.closest('[data-save]');if(!btn)return
 saved=readSaved()
 let id=btn.dataset.save;saved.has(id)?saved.delete(id):saved.add(id)
 localStorage.setItem('bbd-finds',JSON.stringify([...saved]));sync();if(page==='saved')showSaved()
})
$('.menu').onclick=()=>$('.menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
document.addEventListener('error',e=>{
 const im=e.target;if(im.tagName!=='IMG'||!im.closest('main'))return
 if(im.dataset.fallback){let f=im.dataset.fallback;delete im.dataset.fallback;im.src=f;return}
 if(im.closest('.album')){im.parentElement.remove();return}
 if(im.closest('#thumbs')){im.closest('button').hidden=true;return}
 if(im.closest('#big')){
  const a=im.parentElement
  a.removeAttribute('href');im.hidden=true
  if(!a.querySelector('span'))a.insertAdjacentHTML('beforeend','<span>Photo unavailable</span>')
  return
 }
 if(im.closest('.pic')){im.parentElement.innerHTML='<small>Photo unavailable</small>'}
},true)
function render(list){
 cards.innerHTML=list.map(x=>`<article><a href="/product/?id=${x.id}"><div class="pic">${x.qc.length?'<small class="qcTag">QC</small>':''}<img src="${safe(x.image)}" alt="${safe(x.name)}" loading="lazy" referrerpolicy="no-referrer"></div><h3 data-name="${safe(x.name)}" data-kind="${x.category}">${safe(x.name)}</h3><b data-money="${x.usd}">$${x.usd}</b></a>${saveBtn(x.id)}</article>`).join('');sync()
}
function showSaved(){render(items.filter(i=>saved.has(i.id)));statusBox.innerHTML=cards.children.length?'':'No saved items yet. <a href="/finds"><u>Browse finds</u></a>'}
const featured=[2600,1807,3936,380,1816,5476,4781,1814,1330,1797,1900,4240,1780,950,1787,3806,1794,2090,1804,1779,1798,1710,7512,3196]
function catalog(){
 let q=(params.get('q')||'').trim(),cat=params.get('category')||''
 $('.search input').value=q
 const parsed=parseItem(q)
 if(parsed?.source==='WEIDIAN')q=parsed.id
 let words=!q?[]:q.toLowerCase().split(/\s+/),qc=$('#qc').checked,sort=$('#sort').value
 let tier=Number(params.get('tier'))||0
 all('[data-tier]').forEach(btn=>{const on=Number(btn.dataset.tier)===tier;btn.classList.toggle('on',on);btn.setAttribute('aria-pressed',on)})
 const brand=params.get('brand')
 if(brand && !$('#brandFilter'))$('.results').insertAdjacentHTML('afterbegin','<div id="brandFilter"><b data-brand="'+safe(brand)+'"><span class="brandName">'+safe(brand)+'</span><small class="originalName" hidden lang="en">'+safe(brand)+'</small></b> <a href="/finds/"><span>Clear brand</span> ×</a></div>')
 shown=items.filter(i=>(!brand||i.brands.includes(brand))&&(!tier||(tier===1?+i.usd<30:tier===2?+i.usd>=30&&+i.usd<=60:+i.usd>60))&&(!qc||i.qc.length)&&(!cat||cat===i.category)&&words.every(w=>(i.name+' '+localizedName(i.name,i.category)+' '+i.id+' '+i.path.replaceAll('-',' ')).toLowerCase().includes(w)||i.brands.some(b=>brandSearch.get(b)?.includes(foldBrand(w)))))
 shown.sort((a,b)=>({latest:b.date-a.date,popular:b.views-a.views,low:a.detailPrice-b.detailPrice,high:b.detailPrice-a.detailPrice}[sort]||b.date-a.date))
 if(sort==='featured')shown=[...featured.map(n=>items[n]).filter(i=>shown.includes(i)),...shown.filter(i=>!featured.includes(i.n))]
 const hot=!cat&&sort==='popular'
 $('.hot').classList.toggle('chosen',hot)
 $('.hot').setAttribute('aria-current',hot?'true':'false')
 all('[data-cat]').forEach(a=>{a.classList.toggle('chosen',!hot&&a.dataset.cat===cat);a.setAttribute('aria-current',!hot&&a.dataset.cat===cat?'true':'false');let f=new URLSearchParams(params);f.set('category',a.dataset.cat);f.delete('page');a.href='/finds?'+f})
 let total=Math.ceil(shown.length/36);pg=Math.min(pg,total||1)
 const heading=$('#heading')
 if(!page&&!cat&&!qc&&!tier&&sort==='featured'){heading.removeAttribute('data-count');heading.textContent='Featured Finds'}
 else {heading.dataset.count=shown.length.toLocaleString('en-US');heading.textContent=heading.dataset.count+' finds'}
 if(!page){
 render(shown.slice(0,24));let f=new URLSearchParams(params);f.set('sort',sort==='featured'?'latest':sort);f.set('qc',qc?'1':'0')
 $('.more').href='/finds/?'+f;$('.more').hidden=shown.length<=24;statusBox.textContent=shown.length?'':'No matching items.';return
 }
 statusBox.innerHTML=total?'':'No matching items. <a href="/finds"><u>Clear filters</u></a>'
 render(shown.slice((pg-1)*36,pg*36));$('.pager').hidden=total<=1;$('#prev').disabled=pg<=1;$('#next').disabled=pg>=total;$('#count').textContent=pg+' / '+total
 params.set('page',pg);params.set('sort',sort);params.set('qc',qc?'1':'0');history.replaceState(null,'','?'+params)
}
async function detail(){
 const x=items.find(i=>i.id===params.get('id')),root=$('#product')
 if(!x){root.innerHTML='<a href="/finds"><span>No matching items.</span> <u>Browse finds</u> →</a>';return}
 document.title=x.name+' | BBDBuy Spreadsheet'
 const buy='https://www.bbdbuy.com/goods/WEIDIAN/'+x.id+'?from=search'
 const photo=u=>typeof u==='string'&&/^(https:\/\/|\/jacket\/|\/p\/)/.test(u)
 const album=arr=>arr.map((u,i)=>`<a target="_blank" rel="noopener" href="${safe(u)}"><img referrerpolicy="no-referrer" loading="lazy" src="${safe(u)}" alt="Photo ${i+1}"></a>`).join('')
 root.innerHTML=`<div class="crumb"><a href="/finds/">Spreadsheet</a> / <a href="/finds/?category=${encodeURIComponent(x.category)}">${safe(documentCategory(x.category))}</a></div>
 <div class="productLayout"><div><div class="frame"><h1 data-name="${safe(x.name)}" data-kind="${safe(x.category)}">${safe(x.name)}</h1><a id="big" target="_blank" rel="noopener" href="${safe(x.image)}"><img src="${safe(x.image)}" alt="${safe(x.name)}" referrerpolicy="no-referrer"></a></div>
 <div class="strip"><button aria-label="Previous">‹</button><div id="thumbs"></div><button aria-label="Next">›</button></div><div id="position"></div></div>
 <div class="info"><strong class="pill">${safe(documentCategory(x.category))}</strong><div>Weidian item <b>${x.id}</b></div><div class="priceLine"><strong class="amount" data-money="${x.usd}">$${x.usd}</strong><button type="button" id="toEuro"><span aria-hidden="true">⇄</span> <b>Convert to EUR</b></button></div>
 <a id="purchase" target="_blank" rel="sponsored noopener" href="${buy}">Buy on BBDBuy</a>
 <div class="actionPair"><button id="links" aria-expanded="false" aria-controls="agents"><span>More purchase links</span><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg></button>
 <div id="agents" class="agentMenu" hidden><div class="choices agentLinks" role="group" aria-labelledby="links"></div></div>
 <button id="copyLink">Copy product link</button></div>
 <div id="options">Check available options on BBDBuy.</div>
 <div class="helpBuy"><a href="/how-to-buy/"><span>How to Buy</span> ↗</a>${saveBtn(x.id)}</div>
 <p>Choose the final options on BBDBuy.</p>
 <p class="loginHint" hidden>BBDBuy may require sign-in first. Sign in on the official site, then return here and reopen Buy on BBDBuy. Check the item number before paying.</p>
 <div class="sources"><a target="_blank" rel="noopener" href="https://findspreadsheet.com${safe(x.path)}">Findspreadsheet</a><a target="_blank" rel="noopener" href="https://weidian.com/item.html?itemID=${x.id}">Open Weidian listing</a><button id="copySource" type="button">Weidian · <span>Copy link</span></button></div></div></div>
 ${x.qc.length?'<h2>Warehouse photos</h2><div class="photoList album">'+album(x.qc)+'</div>':''}
 <h2>Product photos</h2><div class="photoList album" id="photos"></div>`
 sync()
 $('#purchase').addEventListener('click',()=>{$('.loginHint').hidden=false})
 $('.productLayout').after($('.offers'))
 $('#toEuro').onclick=()=>{
  const next=currency==='EUR'?previousUnit:'EUR'
  if(currency!=='EUR')previousUnit=currency
  document.querySelector('#currencies button[value="'+next+'"]').click()
 }
 const trigger=$('#links'),panel=$('#agents'),grid=panel.querySelector('.choices')
 grid.append($('#agentTemplate').content.cloneNode(true))
 for(const a of grid.children)a.href=a.getAttribute('href').replaceAll('{id}',x.id)
 function toggleAgents(open){
  panel.hidden=!open
  trigger.setAttribute('aria-expanded',String(open))
  if(!open)return
  const r=trigger.getBoundingClientRect()
  const above=r.top>innerHeight-r.bottom&&innerHeight-r.bottom<340
  panel.classList.toggle('above',above)
  grid.style.maxHeight=Math.min(274,Math.max(90,(above?r.top:innerHeight-r.bottom)-50))+'px'
  grid.scrollTop=0
 }
 trigger.onclick=()=>toggleAgents(panel.hidden)
 document.addEventListener('click',event=>{if(!panel.hidden&&!trigger.contains(event.target)&&!panel.contains(event.target))toggleAgents(false)})
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden){toggleAgents(false);trigger.focus({preventScroll:true})}})
 document.addEventListener('focusin',event=>{if(!panel.hidden&&!trigger.contains(event.target)&&!panel.contains(event.target))toggleAgents(false)})
 $('#copySource').onclick=async()=>{
  const link=$('.sources a[href^="https://weidian.com/"]').href
  const label=$('#copySource span')
  try{await navigator.clipboard.writeText(link);label.textContent='Link copied';setTimeout(()=>label.textContent='Copy link',2000)}
  catch{prompt(translate('Copy this link'),link)}
 }
 $('#copyLink').onclick=async()=>{
  const link=location.origin+'/product/?id='+x.id
  try{await navigator.clipboard.writeText(link);$('#copyLink').textContent='Link copied';setTimeout(()=>$('#copyLink').textContent='Copy product link',2000)}
  catch{prompt(translate('Copy this link'),link)}
 }
 let images=[x.image],pos=0
 function show(i,u){
  pos=(i+images.length)%images.length
  $('#big span')?.remove();$('#big img').hidden=false
  $('#big img').src=$('#big').href=u||images[pos]
  const buttons=all('#thumbs button')
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',!u&&k===pos))
  if(!u) $('#thumbs').scrollLeft=buttons[pos].offsetLeft-$('#thumbs').clientWidth/2+30
  $('#position').textContent=u?'Style':(pos+1)+' / '+images.length
 }
 function gallery(){
  $('#photos').innerHTML=album(images)
  $('#thumbs').innerHTML=images.map((u,k)=>`<button><img referrerpolicy="no-referrer" src="${safe(u)}" alt="Photo ${k+1}"></button>`).join('')
  all('#thumbs button').forEach((b,k)=>b.onclick=()=>show(k))
  $('.strip').hidden=images.length<2;show(pos)
 }
 $('.strip>button').onclick=()=>show(pos-1);$('.strip>button:last-child').onclick=()=>show(pos+1)
 gallery()
 async function specs(){
  if((await json('sku/index')).includes(x.id))return json('sku/'+x.id)
  const data=await (await fetch('https://findspreadsheet.com/api/Goods/getSkuData?weidian_id='+x.id,{credentials:'omit',signal:AbortSignal.timeout(8000)})).json()
  if(String(data.weidian_id)!==x.id)return {}
  return {images:data.images,groups:data.specifications?.attrs?.map(g=>({name:g.attr_title,options:g.attr_values.map(o=>({label:o.attr_value,image:o.img}))}))}
 }
 const sku=specs().catch(()=>({}))
 if(x.id!=='7857789312'){
  const data=await json('albums').catch(()=>({}))
  const list=data[x.path.match(/-(\d+)\.html/)?.[1]]||[]
  images=[...new Set([...images,...list.map(u=>u.startsWith('/')?'https://findspreadsheet.com'+u:u).filter(photo)])];gallery()
 }
 const {groups,images:extra}=await sku
 if(Array.isArray(extra)&&extra.some(photo)){images=[...new Set([...images,...extra.filter(photo)])];gallery()}
 if(!groups?.length)return
 $('#options').innerHTML=groups.map(g=>`<h3>${safe(/size|尺码|尺寸/i.test(g.name)?'Size':/color|颜色|款式|style/i.test(g.name)?'Style':g.name)}</h3><div class="variants">${g.options.map(o=>`<button aria-pressed="false" title="${safe(o.label)}">${photo(o.image)?'<img loading="lazy" referrerpolicy="no-referrer" alt="'+safe(o.label)+'" src="'+safe(o.image)+'">':safe(o.label)}</button>`).join('')}</div>`).join('')
 all('.variants').forEach((row,i)=>Array.from(row.children).forEach((b,k)=>{
  const o=groups[i].options[k]
  if(b.firstChild.tagName==='IMG')b.firstChild.onerror=()=>b.textContent=o.label
  b.onclick=()=>{for(let el of row.children)el.setAttribute('aria-pressed',el===b);if(photo(o.image))show(pos,o.image)}
 }))
}
function documentCategory(key){return ({'hoodies-sweaters':'Hoodies','t-shirts':'T-Shirts','pants-shorts':'Pants',ShortSets:'Sets',jersey:'Jerseys','other-stuff':'Other'})[key]||key[0].toUpperCase()+key.slice(1)}
let task=0,photoIndex
function loadIndex(){
 if(!photoIndex)photoIndex=fetch('/index.bin').then(async response=>{
  if(!response.ok)throw Error()
  const buf=await response.arrayBuffer()
  if(!buf.byteLength||buf.byteLength%194)throw Error()
  return buf
 }).catch(error=>{photoIndex=null;throw error})
 return photoIndex
}
async function match(file){
 if(!file)return
 let seq=++task;statusBox.textContent='Comparing catalog photos…';cards.replaceChildren();$('#heading').textContent=''
 try{
 const bitmap=await createImageBitmap(file),c=document.createElement('canvas');c.width=c.height=8
 if(seq!==task){bitmap.close();return}
 let ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,8,8);ctx.imageSmoothingQuality='high';ctx.drawImage(bitmap,0,0,8,8);bitmap.close()
 let raw=ctx.getImageData(0,0,8,8).data,px=Uint8Array.from({length:192},(_,j)=>raw[Math.floor(j/3)*4+j%3])
 let sample=$('#sample');if(sample.src)URL.revokeObjectURL(sample.src);sample.src=URL.createObjectURL(file);sample.hidden=false
 const buf=await loadIndex(),bytes=new Uint8Array(buf),view=new DataView(buf),dist=new Float64Array(items.length).fill(Infinity)
 if(seq!==task)return
 for(let offset=0;offset<bytes.length;offset+=194){let n=view.getUint16(offset,true),sum=0;for(let j=0;j<192;j++){let d=px[j]-bytes[offset+2+j];sum+=d*d}if(sum<dist[n])dist[n]=sum}
 render([...items].sort((a,b)=>dist[a.n]-dist[b.n]).slice(0,24));$('#heading').textContent='Similar Finds';statusBox.textContent='';$('#heading').scrollIntoView({behavior:'smooth'})
 }catch{
 if(seq!==task)return
 const sample=$('#sample')
 if(sample.src)URL.revokeObjectURL(sample.src)
 sample.removeAttribute('src');sample.hidden=true
 statusBox.textContent='Could not compare this photo. Try a JPG or PNG, or reload the page.'}
}
async function start(){
 if(!['','finds','product','saved','image-search'].includes(page))return
 if(statusBox&&page)statusBox.textContent='Loading finds…'
 items=await json('catalog')
 watchPrices(items,page==='finds'||!page?()=>{
  if(Number(params.get('tier'))||['low','high'].includes($('#sort').value))catalog()
 }:null)
 if(statusBox)statusBox.textContent=''
 if(page==='saved')showSaved()
 if(page==='product')detail()
 if(page==='finds'||!page){
 $('#qc').checked=params.get('qc')==='1';$('#sort').value=params.get('sort')||(page?'latest':'featured')
 $('#qc').onchange=$('#sort').onchange=()=>{pg=1;catalog()}
 all('[data-tier]').forEach(b=>b.onclick=()=>{pg=1;params.set('tier',b.dataset.tier);catalog()})
 $('.hot').onclick=e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();pg=1;params.delete('category');$('#sort').value='popular';catalog()}
 all('[data-cat]').forEach(b=>b.onclick=e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();pg=1;if($('.hot').classList.contains('chosen'))$('#sort').value=page?'latest':'featured';params.set('category',b.dataset.cat);catalog()})
 if(page)for(let id of ['prev','next'])$('#'+id).onclick=()=>{pg+=id==='next'?1:-1;catalog();$('.rail').scrollIntoView()}
 if(page||$('#sort').value!=='featured'||$('#qc').checked)catalog()
 const rail=$('.rail'),current=rail.querySelector('.chosen')
 if(current&&params.get('category'))rail.scrollLeft=current.getBoundingClientRect().left-rail.getBoundingClientRect().left-8
 }
 if(page==='image-search'){
 const input=$('#upload')
 input.onchange=()=>{const file=input.files[0];input.value='';match(file)}
 if(input.files.length)input.onchange()
 document.onpaste=e=>match(e.clipboardData?.files[0])
 }
}
start().catch(()=>{(statusBox||$('#product')).textContent='Catalog unavailable. Please reload this page.'})

if($('#brands')){
 const input=$('#brandQuery'),toggle=$('#expandBrands'),links=all('#brands [data-brand]')
 let open=false
 const smallHome=typeof matchMedia==='function'?matchMedia('(max-width:700px) and (max-height:740px)'):null
 smallHome?.addEventListener('change',filterBrands);if(smallHome?.matches)filterBrands()
 function filterBrands(){
  const q=input.value.trim().toLowerCase()
  let count=0
  links.forEach((a,i)=>{a.hidden=q?!(brandSearch.get(a.dataset.brand)||foldBrand(a.dataset.brand)).includes(foldBrand(q)):!open&&i>=(smallHome?.matches?4:12);if(!a.hidden)count++})
  $('#emptyBrands').hidden=!!count;toggle.hidden=!!q;toggle.textContent=open?'Show fewer':'All brands';toggle.setAttribute('aria-expanded',open)
 }
 toggle.onclick=()=>{open=!open;filterBrands()};input.oninput=filterBrands
}
if(params.get('walkthrough')==='search'&&$('.search input'))$('.search input').value='7857789312'
for(const frame of all('.demo iframe')){
 new ResizeObserver(([entry])=>{frame.style.transform='scale('+entry.contentRect.width/1200+')'}).observe(frame.parentNode)
}

if($('#faqTools')){
 const field=$('#faqTools input'),topics=all('#faqTools button'),sections=all('.answerGroup')
 function filterQuestions(selected){
  let matches=0
  const query=field.value.trim().toLowerCase()
  topics.forEach((button,i)=>button.setAttribute('aria-pressed',i===selected))
  sections.forEach((section,i)=>{
   let found=0
   for(const entry of section.querySelectorAll('details')){
    entry.hidden=!!(selected&&selected!==i+1)||!entry.textContent.toLowerCase().includes(query)
    if(!entry.hidden)found++
   }
   section.hidden=!found
   matches+=found
  })
  $('#faqTools output').textContent=matches
  $('#noQuestions').hidden=matches>0
 }
 field.oninput=()=>filterQuestions(0)
 topics.forEach((button,i)=>button.onclick=()=>{field.value='';filterQuestions(i)})
 $('#noQuestions button').onclick=()=>{field.value='';filterQuestions(0);field.focus()}
 new MutationObserver(records=>{if(records.some(r=>r.oldValue!==document.documentElement.lang)){field.value='';filterQuestions(0)}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang'],attributeOldValue:true})
}

// Compact home grids stay fully rendered for swiping and keyboard navigation.
if(!page && typeof matchMedia==='function'){
 const mobile=matchMedia('(max-width:700px)')
 const short=matchMedia('(max-height:740px)')
 for(const [grid,cols] of [[cards,2],[$('.steps'),2],[$('.pickGuide .guides'),1]]){
  const nav=document.createElement('div')
  nav.className='flipNav'
  const arrow=(label,path)=>'<button type="button" aria-label="'+label+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="'+path+'"/></svg></button>'
  nav.innerHTML=arrow('Previous','M15 5l-7 7 7 7')+'<span aria-live="polite"></span>'+arrow('Next','M9 5l7 7-7 7')
  grid.after(nav)
  const [prev,counter,next]=nav.children
  let pages=1,stride=0
  function syncPage(){
   if(nav.hidden||!stride)return
   const current=Math.max(0,Math.min(pages-1,Math.round(grid.scrollLeft/stride)))
   const text=(current+1)+' / '+pages
   if(counter.textContent!==text)counter.textContent=text
   prev.disabled=current===0;next.disabled=current===pages-1
  }
  function layout(){
   const size=grid===cards&&!short.matches?4:cols
   pages=Math.ceil(grid.children.length/size)
   const active=mobile.matches&&pages>1
   nav.hidden=!active
   grid.classList.toggle('flipGrid',active)
   if(grid===cards)grid.style.setProperty('--lastColumn',pages*cols)
   if(!active)return
   const gap=parseFloat(getComputedStyle(grid).columnGap)||0
   grid.style.setProperty('--cardWidth',cols===1?'100%':'calc(50% - '+gap/2+'px)')
   stride=grid.clientWidth+gap
   Array.from(grid.children).forEach((item,i)=>{
    item.style.setProperty('--slot',1+Math.floor(i/size)*cols+i%cols)
    item.style.setProperty('--line',1+Math.floor((i%size)/cols))
    item.classList.toggle('snapStart',i%size===0)
   })
   syncPage()
  }
  function move(dir){
   const index=Math.round(grid.scrollLeft/stride)+dir
   grid.scrollTo({left:index*stride,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
  }
  prev.onclick=()=>move(-1);next.onclick=()=>move(1)
  grid.addEventListener('scroll',syncPage,{passive:true})
  new ResizeObserver(layout).observe(grid)
  if(grid===cards)new MutationObserver(()=>{grid.scrollLeft=0;layout()}).observe(grid,{childList:true})
  short.addEventListener('change',layout)
  mobile.addEventListener('change',layout)
  layout()
 }
}
