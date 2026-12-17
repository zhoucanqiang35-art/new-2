const $=s=>document.querySelector(s),page=document.body.dataset.page,params=new URLSearchParams(location.search),grid=$('#grid'),item=$('#item')
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const icon=n=>'<svg class="ic" aria-hidden="true"><use href="#i-'+n+'"/></svg>'
const load=async url=>{let r=await fetch('/'+url+'.json');if(!r.ok)throw Error(url);return r.json()}
const temp=new Map()
function storeRead(k){try{return localStorage.getItem(k)??temp.get(k)}catch{return temp.get(k)}}
function storeWrite(k,v){temp.set(k,v);try{localStorage.setItem(k,v)}catch{}}
const key='picks-favorites'
function favorites(){try{const ids=JSON.parse(storeRead(key)||'[]');return Array.isArray(ids)?ids:[]}catch{return []}}
const saved=new Set(favorites())
const rateSource={"date": "2026-12-17", "rates": {"USD": 1, "EUR": 0.935267, "GBP": 0.783388, "CNY": 6.711881, "CAD": 1.446493, "AUD": 1.564214, "HKD": 7.835075, "JPY": 162.110275, "KRW": 1353.948196, "CHF": 0.872317, "PLN": 4.180322, "SEK": 10.644033, "NOK": 10.140036, "DKK": 6.9821, "CZK": 22.939775, "BRL": 5.765826, "MXN": 19.957727, "INR": 92.213571, "IDR": 18392.396345, "THB": 33.993527, "AED": 3.6725, "SAR": 3.75}}
const codes=Object.keys(rateSource.rates)
const fxKey='picks.currency'
let currency=codes.includes(storeRead(fxKey))?storeRead(fxKey):'USD'
function money(cny){
 if(!(cny>0))return 'Check price'
 const amount=currency==='CNY'?+cny:currency==='USD'?Number((+cny/7.26).toFixed(2)):+cny/7.26*rateSource.rates[currency]
 return new Intl.NumberFormat('en-US',{style:'currency',currency,currencyDisplay:currency==='USD'?'symbol':'code'}).format(amount)
}
const cost=p=>'<span data-money="'+Number(p.price)+'">'+money(p.price)+'</span>'
const fx=$('#fx'),rates=$('#rates'),finder=$('#finder'),field=$('#liveForm input'),results=$('#resultsList')
function syncPrices(){
 document.documentElement.dataset.priceCode=currency
 document.querySelectorAll('[data-money]').forEach(el=>el.textContent=money(el.dataset.money))
 document.querySelectorAll('[data-currency]').forEach(el=>el.textContent=currency)
 document.querySelectorAll('[data-fx]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.fx===currency))
 $('#fx time').textContent=rateSource.date
 window.refreshPriceText?.()
}
function buildRates(){
 const names=new Intl.DisplayNames([document.documentElement.lang],{type:'currency'})
 rates.innerHTML=codes.map(c=>'<button type="button" data-fx="'+c+'" translate="no" aria-pressed="'+(currency===c)+'"><b>'+c+'</b><span>'+esc(names.of(c))+'</span></button>').join('')
}
buildRates();syncPrices()
document.addEventListener('picks-language',buildRates)
let fxTrigger
document.addEventListener('click',e=>{
 const btn=e.target.closest('.fxBtn')
 if(!btn)return
 fxTrigger=btn
 const box=btn.getBoundingClientRect()
 fx.showModal()
 const h=fx.offsetHeight,w=fx.offsetWidth
 fx.style.left=Math.max(8,Math.min(innerWidth-w-8,box.right-w))+'px'
 fx.style.top=Math.max(8,Math.min(innerHeight-h-8,box.bottom+8+h<=innerHeight?box.bottom+8:box.top-h-8))+'px'
 btn.setAttribute('aria-expanded','true')
 rates.querySelector('[aria-pressed=true]').focus()
 if(currency==='USD')rates.scrollTop=0
})
fx.onclose=()=>fxTrigger?.setAttribute('aria-expanded','false')
rates.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 currency=b.dataset.fx;storeWrite(fxKey,currency);syncPrices();fx.close()
 if(currency!=='USD'&&currency!=='CNY')updateRates()
}
async function updateRates(){
 if(Date.now()-Date.parse(rateSource.date)<86400000)return
 try{
 const day=new Date().toISOString().slice(0,10),key='picks.dailyFX'
 let data=JSON.parse(storeRead(key)||'null')
 if(data?.date!==day){
 const r=await fetch('https://open.er-api.com/v6/latest/USD',{credentials:'omit',referrerPolicy:'no-referrer'})
 const next=await r.json()
 if(!r.ok||next.base_code!=='USD'||!codes.every(c=>Number.isFinite(next.rates[c])&&next.rates[c]>0))return
 data={date:new Date(next.time_last_update_unix*1000).toISOString().slice(0,10),rates:next.rates}
 storeWrite(key,JSON.stringify(data))
 }
 if(data.date>rateSource.date){Object.assign(rateSource,data);syncPrices()}
 }catch{}
}
if(currency!=='USD'&&currency!=='CNY')updateRates()
for(const dialog of [fx,finder])dialog.addEventListener('click',e=>{
 if(e.target!==dialog)return
 const b=dialog.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
})
let fastData
const catalogData=()=>fastData??=Promise.all([load('data/catalog'),load('meta')])
const tr=t=>window.picksTranslate?.(t)||t
let cursor=-1,seq=0
async function suggest(){
 const q=field.value.trim(),n=++seq
 cursor=-1
 $('#browseMore').href='/finds/'+(q?'?q='+encodeURIComponent(q):'')
 try{
 const [all,meta]=await catalogData()
 if(n!==seq)return
 const words=(q.match(/itemID=(\d+)/i)?.[1]||q).toLowerCase().split(/\s+/)
 const found=q?all.filter(p=>{
 const src=[p.weidianId,p.name,window.picksTranslate?.(p.name,p.weidianId),p.sourcePath.replaceAll('-',' '),p.category].join(' ').toLowerCase()
 return words.every(w=>src.includes(w))
 }).slice(0,9):meta.trend.slice(0,6).map(id=>all.find(p=>p.weidianId===id))
 results.innerHTML=(!q?'<b>Trending</b>':'')+(found.length?found.map(p=>'<a data-pid="'+p.weidianId+'" href="/item/'+p.weidianId+'/"><img referrerpolicy="no-referrer" src="'+esc(meta.local[p.weidianId]||p.image)+'" alt=""><h3>'+esc(p.name)+'</h3>'+cost(p)+'</a>').join(''):'<p>No matching products. Try another search.</p>')
 results.scrollTop=0
 }catch{results.textContent=tr('Catalog unavailable. Please refresh the page.')}
}
const inline=$('.search input')
function openSearch(){
 if(finder.open||fx.open)return
 field.value=inline?.value||''
 finder.showModal();field.focus();field.select();suggest()
}
$('#liveForm button').onclick=()=>finder.close()
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}
})
field.oninput=()=>{if(inline)inline.value=field.value;suggest()}
field.onkeydown=e=>{
 const links=results.querySelectorAll('a')
 if(!links.length)return
 if(e.key==='Enter'&&cursor>=0){e.preventDefault();links[cursor].click();return}
 if(!['ArrowDown','ArrowUp'].includes(e.key))return
 e.preventDefault()
 cursor=e.key==='ArrowDown'?(cursor+1)%links.length:cursor<=0?links.length-1:cursor-1
 links.forEach((a,i)=>a.classList.toggle('highlight',i===cursor))
 links[cursor].scrollIntoView?.({block:'nearest'})
}
if(inline){
 inline.onclick=openSearch
 inline.oninput=openSearch
 inline.onkeydown=e=>{if(e.key==='Enter'&&!inline.value){e.preventDefault();openSearch()}}
 $('.search').onsubmit=e=>{if(!inline.value.trim()){e.preventDefault();openSearch()}}
 const hints=['Shoes','Hoodies','Jackets','T-Shirts','Accessories']
 const initialHint='Search products, brands or Weidian ID'
 let hint=0
 document.addEventListener('picks-language',()=>{inline.placeholder=tr(initialHint)})
 if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{
 if(!document.hidden&&!finder.open&&!inline.value&&inline!==document.activeElement)inline.placeholder=tr('Search products')+' · '+tr(hints[hint++%hints.length])+'…'
 },3300)
}
const heart=id=>'<button class="fav '+(saved.has(id)?'liked':'')+'" data-save="'+id+'" aria-label="Save product" aria-pressed="'+saved.has(id)+'">'+icon('heart')+'</button>'
const menu=$('#menu')
menu.setAttribute('aria-expanded','false')
menu.onclick=()=>menu.setAttribute('aria-expanded',$('nav').classList.toggle('show'))
document.addEventListener('click',e=>{if(!e.target.closest('nav,#menu')){ $('nav').classList.remove('show');menu.setAttribute('aria-expanded','false')}})
if(!page&&window.matchMedia){
 const mobile=window.matchMedia('(max-width:740px)')
 const steps=[...document.querySelectorAll('.buyFlow li')].map((li,i)=>{
   const h=li.querySelector('h3'),p=li.querySelector('p'),btn=document.createElement('button')
   p.id='guideStep'+i;btn.type='button';btn.setAttribute('aria-controls',p.id)
   btn.append(...h.childNodes);h.append(btn)
   const expand=on=>{p.hidden=!on;btn.setAttribute('aria-expanded',String(on))}
   btn.onclick=()=>expand(p.hidden)
   return ()=>{
     if(mobile.matches&&!btn.parentNode){btn.append(...h.childNodes);h.append(btn)}
     if(!mobile.matches&&btn.parentNode)btn.replaceWith(...btn.childNodes)
     expand(!mobile.matches||(i===0&&innerHeight>800))
   }
 })
 const layout=()=>steps.forEach(update=>update())
 layout();mobile.addEventListener('change',layout)
 // Short screens keep every section and let the reader expand the longer lists.
 function foldList(title,list,query){
   const media=window.matchMedia(query)
   const btn=document.createElement('button')
   btn.type='button';btn.className='groupSwitch'
   list.id=title.id?title.id+'Items':'homeQuestions'
   btn.setAttribute('aria-controls',list.id)
   function show(open){list.hidden=!open;btn.setAttribute('aria-expanded',String(open))}
   function sync(){
     if(media.matches){
       if(!btn.parentNode){btn.append(...title.childNodes);title.append(btn)}
       show(false)
     }else{
       show(true)
       if(btn.parentNode)btn.replaceWith(...btn.childNodes)
     }
   }
   btn.onclick=()=>show(list.hidden)
   media.addEventListener('change',sync);sync()
 }
 foldList($('#flowTitle'),$('.buyFlow ol'),'(max-width:740px) and (max-height:800px)')
 foldList($('.help h2'),$('.help .faqgroup'),'(max-width:740px) and (max-height:625px)')

}
document.addEventListener('error',e=>{let img=e.target;if(img.tagName!=='IMG')return;if(img.dataset.backup){let src=img.dataset.backup;delete img.dataset.backup;img.src=src}else{img.classList.add('missing');img.alt='Photo unavailable'}},true)
async function start(){
 const [[catalog,meta],qc]=await Promise.all([catalogData(),load('data/qc')])
 const map=new Map(catalog.map(p=>[p.weidianId,p])),list=ids=>ids.map(id=>map.get(id)).filter(Boolean)
 const pic=p=>meta.local[p.weidianId]||p.image,ready=p=>!!qc[p.weidianId]?.images?.length
 const url=p=>'/item/'+p.weidianId+'/'
 function card(p){let id=p.weidianId
 return '<article data-pid="'+id+'"><a href="'+url(p)+'"><img loading="lazy" class="cover" referrerpolicy="no-referrer" src="'+esc(p.matchImage||pic(p))+'" alt="'+esc(p.name)+'">'+(ready(p)?'<small>QC</small>':'')+'<h3>'+esc(p.name)+'</h3><strong>'+cost(p)+'</strong></a>'+heart(id)+'</article>'}
 document.addEventListener('click',e=>{
 let b=e.target.closest('[data-save]');if(!b)return
 let id=b.dataset.save;saved.has(id)?saved.delete(id):saved.add(id)
 storeWrite(key,JSON.stringify([...saved]));b.classList.toggle('liked',saved.has(id));b.setAttribute('aria-pressed',saved.has(id))
 if(page==='saved')render()
 })
 function refreshSaved(){
   saved.clear()
   for(const id of favorites())saved.add(id)
   if(page==='saved')render()
   else document.querySelectorAll('[data-save]').forEach(b=>{
     const liked=saved.has(b.dataset.save)
     b.classList.toggle('liked',liked)
     b.setAttribute('aria-pressed',String(liked))
   })
 }
 window.addEventListener('pageshow',e=>{if(e.persisted)refreshSaved()})
 window.addEventListener('storage',e=>{if(e.key===key)refreshSaved()})
 if(item){
 let id=location.pathname.split('/')[2]||params.get('id'),p=map.get(id)
 if(!p){item.innerHTML='<a href="/finds/">Browse all finds</a>';return}
 const buy='https://item2.kakobuy.com/item/details?url='+encodeURIComponent('https://weidian.com/item.html?itemID='+id)
 document.querySelector('title').dataset.pid=id;item.dataset.pid=id;document.title=p.name+' | KakoBuy Picks'
 const expiry=Date.parse('2027-01-01T00:00:00+08:00')
 const code='KAKOXMAS26'
 const join='https://ikako.vip/r/wtqaa'
 const promo=Date.now()<expiry?`<div class="shippingDeal"><span aria-hidden="true">🎁</span><div><strong>−15% <span>Shipping coupons</span></strong> <code>${code}</code><br><small><span>Ends Dec 31</span> · UTC+8</small></div><button id="copyDeal">Copy &amp; open item</button></div>`:''
 const panel=`<div class="offerBox">${promo}<div class="purchase"><a id="buy" class="btn" target="_blank" rel="sponsored noopener" href="${buy}">${icon('shopping-bag')}Buy on KakoBuy</a>${heart(id)}</div><a class="couponJoin" href="${join}" target="_blank" rel="sponsored noopener"><span>Claim coupons</span> <bdi>(wtqaa)</bdi> ↗</a></div><div id="styles"></div>`
 item.innerHTML='<a href="/finds/">All Finds</a> / '+id+'<div class="detail"><div><div class="photo"><img id="big" referrerpolicy="no-referrer" src="'+esc(pic(p))+'" alt="'+esc(p.name)+'"><button aria-label="Previous photo" class="prev">'+icon('chevron-left')+'</button><button aria-label="Next photo" class="next">'+icon('chevron-right')+'</button></div><div class="thumbs"></div></div><div><h1>'+esc(p.name)+'</h1><div class="priceRow"><strong class="price">'+cost(p)+'</strong><button class="fxBtn itemFx" aria-label="Currency" aria-expanded="false" aria-haspopup="dialog"><img src="/favicon.ico" alt="">KakoBuy <span data-currency>'+currency+'</span>'+icon('chevron-down')+'</button></div><p>Estimated item price. Shipping is extra.</p>'+panel+'<p>Confirm the size, color and final price on KakoBuy before checkout.</p><a class="source" href="https://findspreadsheet.com'+esc(p.sourcePath)+'" rel="noopener" target="_blank">FindSpreadsheet '+icon('external-link')+'</a></div></div><h2>Warehouse QC Photos</h2><div id="qc"></div><h2>Product Photos</h2><div class="photos" id="gallery"></div>'
 function photos(a){return a.map(u=>'<a href="'+esc(u)+'" target="_blank" rel="noopener"><img loading="lazy" referrerpolicy="no-referrer" src="'+esc(u)+'" alt="'+esc(p.name)+'"></a>').join('')}
 $('#qc').innerHTML=ready(p)?'<div class="photos">'+photos(qc[id].images.map(x=>x.url))+'</div>':qc[id]?.status==='none'||id==='7857253652'?'<p>No warehouse photos available. See seller photos below.</p>':'<p>QC status unverified. The photos below are from the seller.</p>'
 const copy=$('#copyDeal')
 if(copy){
   const expire=()=>{if(Date.now()>=expiry)copy.closest('.shippingDeal')?.remove()}
   setTimeout(expire,Math.min(expiry-Date.now(),2147483647))
   document.addEventListener('visibilitychange',expire)
   copy.onclick=()=>{
     if(Date.now()>=expiry){expire();return}
     const manual=()=>{const range=document.createRange();range.selectNodeContents($('.shippingDeal code'));const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);copy.textContent='Copy manually'}
     try{navigator.clipboard.writeText(code).then(()=>copy.textContent='Copied',manual)}catch{manual()}
     window.open(buy,'_blank','noopener')
     setTimeout(()=>copy.textContent='Copy & open item',3500)
   }
 }
 const safe=u=>typeof u==='string'&&/^https:\/\/(si|img)\.geilicdn\.com\//i.test(u)
 async function current(){
   const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),8500)
   try{
     const r=await fetch('https://findspreadsheet.com/api/Goods/getSkuData?weidian_id='+encodeURIComponent(id),{credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal})
     if(!r.ok)return
     const d=await r.json()
     if(String(d.weidian_id)!==id)return
     return {images:(d.images||[]).filter(safe),options:(d.specifications?.attrs||[]).flatMap(a=>a.attr_values||[]).filter(v=>safe(v.img)).map(v=>({url:v.img,label:v.attr_value}))}
   }catch{}finally{clearTimeout(timer)}
 }
 const live=current()
 const [g,s,cache]=await Promise.all(['data/gallery','data/styles','data/variants'].map(k=>load(k).catch(()=>({}))))
 const fallback=[...new Set([pic(p),...(g[id]||[]).filter(u=>u!==p.image)])]
 const savedSet=cache[id],local=new Set(id==='7868781997'&&savedSet?[...savedSet.images,...savedSet.options.map(o=>o.url)]:[])
 const source=u=>local.has(u)?'/sku/'+u.split('/').pop():u
 let chosen,active,touched=false
 function draw(data){
   const slides=data?.images?.length?data.images:savedSet?.images||fallback
   const options=data?.options?.length?data.options:savedSet?.options||s[id]||[]
   const variants=options.length?options:fallback.map(url=>({url}))
   const big=$('#big')
   let i=0
   function show(u,button){
     chosen=u;active=button?.parentNode.className
     if(slides.includes(u))i=slides.indexOf(u)
     big.classList.remove('missing');big.src=source(u)
     big.onerror=()=>{big.onerror=null;big.classList.remove('missing');big.src=pic(p)}
     for(const b of item.querySelectorAll('.thumbs button,.variants button')){
       const on=b===button||(!button&&b.dataset.url===u)
       b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)
     }
   }
   function thumbs(entries,target){
     const box=$(target);box.replaceChildren()
     for(const {url,label} of entries){
       const b=document.createElement('button'),img=new Image()
       b.dataset.url=url;img.referrerPolicy='no-referrer';img.alt=label||p.name
       img.loading='lazy';img.src=source(url);img.onerror=()=>b.remove()
       b.append(img);b.onclick=()=>{touched=true;show(url,b)};box.append(b)
     }
   }
   $('#styles').innerHTML='<div class="styleTitle"><strong>'+(options.length?'Style preview':'Product Photos')+'</strong><span>'+variants.length+'</span></div><div class="variants"></div>'
   thumbs(slides.map(url=>({url})),'.thumbs');thumbs(variants,'.variants')
   const keep=touched&&active&&[...item.querySelectorAll('.'+active+' button')].find(b=>b.dataset.url===chosen)
   show(keep?chosen:slides[0],keep||$('.thumbs button'))
   function step(delta){const b=$('.thumbs').children[(i+delta+slides.length)%slides.length];if(b){b.click();b.scrollIntoView?.({block:'nearest',inline:'nearest'})}}
   $('.prev').onclick=()=>step(-1);$('.next').onclick=()=>step(1)
   $('#gallery').innerHTML=photos([...new Set([...slides,...fallback])].map(source))
 }
 draw(savedSet)
 const data=await live
 if(data&&JSON.stringify(data)!==JSON.stringify(savedSet))draw(data)
 return
 }
 let matchedIDs;let filter=page==='picks/under-30'?'budget':page==='picks/with-qc'?'qc':page?'all':'top',count=page?36:12,matches=null
 let cat=params.get('cat'),q=(params.get('q')||'').trim()
 if($('.search input'))$('.search input').value=q
 document.querySelectorAll('[data-cat]').forEach(b=>{if(b.dataset.cat===(cat||''))b.classList.add('selected')})
 function render(){
 let a=page==='saved'?list([...saved]):matches||catalog
 if(page==='image-search'&&!matches){$('.catalog').hidden=true;return}
 $('.catalog').hidden=false
 if(filter==='top')a=list(meta.picks)
 if(filter==='hot'||params.get('sort')==='hot')a=list(meta.trend)
 if(filter==='shoes')a=[...list(meta.picks).filter(p=>p.category==='shoes'),...catalog.filter(p=>p.category==='shoes'&&!meta.picks.includes(p.weidianId))]
 if(filter==='budget')a=[...list(meta.picks),...catalog.filter(p=>!meta.picks.includes(p.weidianId))].filter(p=>+p.price>0&&+(+p.price/7.26).toFixed(2)<30)
 if(filter==='qc')a=a.filter(ready)
 if(cat)a=a.filter(p=>p.category===cat)
 if(q){let query=decodeSafe(q).match(/itemID=(\d+)/i)?.[1]||q.toLowerCase()
 if(!matchedIDs||!matchedIDs.size){a=a.filter(p=>query.split(/\s+/).every(w=>[p.weidianId,p.name,window.picksTranslate?.(p.name,p.weidianId),p.sourcePath.replaceAll('-',' '),p.category].join(' ').toLowerCase().includes(w)));matchedIDs=new Set(a.map(p=>p.weidianId))}else a=a.filter(p=>matchedIDs.has(p.weidianId))}
 let sort=$('#sort')?.value
 if(sort==='low'||sort==='high')a=[...a].sort((x,y)=>(x.price-y.price)*(sort==='low'?1:-1))
 if(sort==='new'||filter==='new')a=[...a].sort((x,y)=>y.id-x.id)
 grid.innerHTML=a.slice(0,count).map(card).join('')
 $('#info').textContent=a.length?(page?a.length===1?'1':a.length.toLocaleString('en-US')+' products':''):page==='saved'?'Tap a heart to save a product.':'No matching products. Try another search.'
 $('#load').hidden=a.length<=count
 }
 function decodeSafe(q){try{return decodeURIComponent(q)}catch{return q}}
 document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;count=12;grid.scrollLeft=0;$('.tabs .on').classList.remove('on');b.classList.add('on');render()})
 if($('#sort'))$('#sort').onchange=()=>render()
 $('#load').onclick=()=>{
 const previous=count;count+=page?36:12;render()
 if(!page&&grid.scrollWidth>grid.clientWidth)grid.children[previous]?.scrollIntoView({block:'nearest',inline:'start'})
 }
 if($('#drop')){
 let drop=$('#drop'),file=$('#drop input')
 let searchRun=0,previewURL;async function lookup(f){if(!f)return;const run=++searchRun;let status=$('#drop span');status.textContent='Searching photos…'
 try{const {imageSearch}=await import('/data/lookup.js');const found=await imageSearch(f);if(run!==searchRun)return;matches=found;if(previewURL)URL.revokeObjectURL(previewURL);$('#chosen').src=previewURL=URL.createObjectURL(f);$('#chosen').hidden=false;status.textContent='Similar products';count=36;render()}catch{if(run!==searchRun)return;matches=null;$('#chosen').hidden=true;render();status.textContent='Choose a readable image under 12 MB.'}finally{file.value=''}}
 file.onchange=()=>lookup(file.files[0]);drop.ondragover=e=>e.preventDefault();drop.ondrop=e=>{e.preventDefault();lookup(e.dataTransfer.files[0])}
 }
 render();if(q)document.addEventListener('picks-language',render)
}
if(grid||item)start().catch(e=>{console.error(e);(item||$('#info')).textContent='Catalog unavailable. Please refresh the page.'})
if($('#ask')){
 const searchFAQ=()=>{
 const q=$('#ask').value.toLowerCase().trim().split(/\s+/)
 const groups=[...document.querySelectorAll('.faqgroup')]
 for(const group of groups){
  for(const entry of group.querySelectorAll('details')){
   const haystack=(entry.dataset.terms+' '+entry.textContent).toLowerCase()
   entry.hidden=!q.every(k=>haystack.includes(k))
  }
  group.hidden=!group.querySelector('details:not([hidden])')
 }
 $('#empty').hidden=groups.some(g=>!g.hidden)
 }
 $('#ask').addEventListener('input',searchFAQ)
 document.addEventListener('picks-language',searchFAQ)
}
if(page==='blog'&&location.hash){
 const focusChapter=()=>document.getElementById(location.hash.slice(1))?.scrollIntoView()
 document.fonts?.ready.then(focusChapter)
 document.addEventListener('picks-language',focusChapter,{once:true})
}
