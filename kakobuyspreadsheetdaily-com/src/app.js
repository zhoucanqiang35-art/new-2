import englishOptions from './en-options.json' with {type:'json'}
import agents from './agents.json'
import icons from './icons.json'
import langs from './lang.json'
import local from './local.json'
import {match,rememberStyle} from './visual.js'
const $=s=>document.querySelector(s), get=u=>fetch(u).then(r=>r.json()),icon=k=>icons[k]||'',dlg=$('dialog'),main=$('#content'),reg='https://ikako.vip/r/wtqaa'
import {routes,categories as cats} from './routes.js'
const compact=()=>matchMedia('(max-width: 740px)').matches
function batchSize(){
 if(!compact())return 36
 const height=window.innerHeight||740
 const row=innerWidth*.39+82
 return Math.max(8,Math.min(30,2*Math.floor((height*4.1-440)/row)))
}
const originalDesc=document.querySelector('meta[name=description]')?.content, originalPath=location.pathname
const packCache=new Map()
async function languagePack(code){
 if(code==='en')return {ui:{},titles:{},variants:englishOptions}
 if(packCache.has(code))return packCache.get(code)
 let pack
 try{
  const data=await get('/data/locales/'+code+'.json')
  if(!data.ui?.Language||!data.options||data.names.length!==items.length||data.checked!==checks.checked)throw Error('locale mismatch')
  const translated=Object.create(null)
  items.forEach((x,i)=>translated[x.path]=data.names[i])
  pack={ui:data.ui,titles:translated,variants:data.options}
 }catch{
  const [base,daily,catalog]=await Promise.all(['languages','daily','catalog-i18n'].map(k=>get('/data/'+k+'/'+code+'.json')))
  if(!daily.Language||!catalog.variants||!catalog.titles)throw Error('locale incomplete')
  pack={ui:{...base,...daily},titles:catalog.titles,variants:catalog.variants}
 }
 if(packCache.size>=3)packCache.delete(packCache.keys().next().value)
 packCache.set(code,pack)
 return pack
}
let requestedLang,router,uiVersion=0,hintTimer,hintHandlers
function navigate(href){
 if(location.href!==href)history.pushState({},'',href)
 draw()
}
const current=()=>router.route(new URL(location.href))
function go(key,replace=false){
 history[replace?'replaceState':'pushState']({},'',router.path(key))
 draw()
}
function normalize(root){
 for(const el of root.querySelectorAll('a[href^="#"]'))el.href=router.path(el.hash.slice(1))+(el.dataset.qc?'?qc=1':'')
}
const recent=JSON.parse(localStorage.dailyViewed||'[]')
const searches=JSON.parse(localStorage.dailyTerms||'[]')
function remember(arr,key,value){
 const pos=arr.indexOf(value)
 if(pos>=0)arr.splice(pos,1)
 arr.unshift(value);arr.length=Math.min(arr.length,24)
 try{localStorage[key]=JSON.stringify(arr)}catch{}
}
function promo(){
 if(Date.now()<Date.parse('2026-12-04T00:00:00+08:00')||Date.now()>=Date.parse('2027-01-01T00:00:00+08:00'))return ''
 return '<aside class="coupon"><b>KAKOXMAS26</b><div><strong>'+tr('Shipping coupon')+' · 15% </strong><br>2026-12-04 – 2026-12-31 (UTC+8)<br>'+tr('Check the coupons in your KakoBuy account before paying. Eligibility and expiry dates depend on your account.')+out('https://item2.kakobuy.com/tipdetail?id=59',tr('Official offer details'))+'</div></aside>'
}
const glyph=['layout-grid','sport-shoe','hood','shirt','jacket','pants','cap','watch','headphones','volleyball','set','package']
const rates={USD:1/7.26,CNY:1,EUR:.13708,GBP:.11469,CAD:.21518,AUD:.22618,JPY:23.893,BRL:.88879}
let variants={}
let variantIndex=new Map()
function variant(raw){
 const value=String(raw).trim()
 if(Object.hasOwn(variants,value))return variants[value]
 const norm=value.toLowerCase()
 if(variantIndex.has(norm))return variantIndex.get(norm)
 const human=String(englishOptions[value]||value)
 if(lang==='en')return human
 return human.replace(/one size fits all|one size|[a-z]+|[一-龥]+/gi,word=>{
  const token=word.toLowerCase()
  if(token==='one size')return tr('One size fits all')
  const key=token.charAt(0).toUpperCase()+token.slice(1);return variantIndex.get(token)||(Object.hasOwn(dict,key)?tr(key):word)
 })
}
let lang=localStorage.dailyLang||'en',cur=localStorage.dailyCur||'USD',saved=new Set(JSON.parse(localStorage.dailyFav||'[]')),dict={},titles={},items,qc,all,order,similar=[],list,limit
const zh={'Daily picks':'每日精选','QC photos':'仓库验货图','All products':'全部商品','How to buy':'购物指南','Sign up':'注册','Home':'首页','View all':'查看全部','Browse jackets':'浏览外套','Daily finds':'每日发现','Discover streetwear, sneakers and accessories in one place.':'发现街头潮服、运动鞋和时尚配饰。','Search products, brands or item ID':'搜索商品、品牌或商品编号','Search results':'搜索结果','Save':'收藏','Saved':'我的收藏','Image search':'图片搜索','Open on KakoBuy':'前往 KakoBuy 购买','More finds':'更多推荐','Load more':'加载更多','Most viewed':'最多浏览','Newest':'最新','Price ↑':'价格升序','Price ↓':'价格降序','Featured':'精选','Choose an image':'选择图片','Source order':'主站顺序','No matches':'暂无结果','FAQ':'常见问题','About this selection':'关于本期精选','Seller photos':'商品图','Estimated price, excluding shipping. Confirm the current price and options on KakoBuy.':'估算价格不含运费，实际价格与规格请在 KakoBuy 确认。','No warehouse photos available for this item.':'此款暂无仓库验货图。','Independent shopping guide. Referral links may earn us a commission.':'独立选品指南。通过推广链接购买，我们可能获得佣金。'}
const tr=k=>Object.hasOwn(dict,k)?dict[k]:k,esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),title=x=>esc(titles[x.path]||x.title),money=x=>new Intl.NumberFormat(lang,{currency:cur,style:'currency'}).format(x.price*rates[cur]),photo=x=>x.startsWith('/')?'https://findspreadsheet.com'+x:x
const link=(key,label,more='',cl='')=>'<a href="#'+key+'" class="'+cl+'">'+tr(label)+more+'</a>'
const btn=(action,label)=>'<button data-act="'+action+'">'+label+'</button>'
const nav=[['home','Home'],['all','All products'],['qc','QC photos'],['guide','How to buy'],['faq','FAQ']]
const bar=(label,more='',ic='')=>'<div class="bar"><h2>'+icon(ic)+tr(label)+'</h2>'+more+'</div>'
const buy=x=>'https://item3.kakobuy.com/item/details?url='+encodeURIComponent('https://weidian.com/item.html?itemID='+x.id)
const fav=i=>'<button aria-label="'+tr('Save')+'" aria-pressed="'+saved.has(i)+'" class="'+(saved.has(i)?'on':'')+'" data-save="'+i+'">'+icon('heart')+'</button>'
let matched=new Map(),related=null,comparison=0
try{
 const previous=JSON.parse(sessionStorage.dailyImage||'null')
 if(previous){matched=new Map(previous.entries);similar=[...matched.keys()];related=previous.related}
}catch{}
const card=(i,warehouse=false,priority=false)=>{let x=items[i],img=current().startsWith('image')&&matched.has(i)?matched.get(i):warehouse?qc[x.id][0]:local.images[x.path]||photo(x.image);return '<article data-index="'+i+'"><a href="#item='+i+'" '+(warehouse||qc[x.id]?.includes(img)?'data-qc="1"':'')+'><div class="pic">'+(!warehouse&&priceDrop(i,x)?'<span class="qcmark dropped">'+tr('Price drops')+' −'+Math.max(0.01,Math.round((1-x.price/checks.drops[i][0])*10000)/100)+'%</span>':'')+(warehouse?'<span class="qcmark">QC · '+qc[x.id].length+'</span>':'')+'<img decoding="async" loading="'+(priority?'eager':'lazy')+'" referrerpolicy="no-referrer" src="'+esc(img)+'" alt="'+title(x)+'"></div><b>'+title(x)+'</b><strong>'+money(x)+'</strong></a>'+fav(i)+'</article>'}
const grid=(ids,wh=false)=>'<div class="grid">'+ids.map((i,j)=>card(i,wh,j<4&&!wh)).join('')+'</div>'
const block=s=>'<div class="block">'+s+'</div>',view=k=>link(k,'View all',icon('arrow-right'))
import {lessons,topics} from './help.js'
function steps(short=false){
const guide=lessons.map(([file,dest,point,en,body,cn,copy],i)=>{
const title=L(en,cn),external=dest.startsWith('https'),caption=i<7?tr('KakoBuy Spreadsheet Daily'):L('KakoBuy example','KakoBuy 教程示例')
const cta=i<7?L(['Search this ID','Open image search','Choose a photo','Open the jacket','Browse QC photos','Sign up','Try the options'][i],['搜索示例编号','进入图片搜索','选择图片','打开示例夹克','浏览验货图','注册','试选款式'][i]):L('KakoBuy help','KakoBuy 官方说明')
return '<section class="lesson"><div><small>'+String(i+1).padStart(2,'0')+' / 11 · '+caption+'</small><h3><span>'+title+'</span><button data-act="lesson" aria-expanded="'+(i===0)+'" aria-controls="lesson-'+i+'">'+title+'</button></h3><p id="lesson-'+i+'">'+L(body,copy)+'</p><a href="'+dest+'" '+(external?'target="_blank" rel="noopener '+(i===5?'sponsored':'')+'"':'')+'>'+cta+icon(external?'arrow-up-right':'arrow-right')+'</a></div><button class="walkshot" data-zoom aria-label="'+L('Enlarge','放大')+' · '+title+'"><span><img src="/guide/'+file+'" alt="'+title+'">'+(point?'<i style="left:'+point[0]+'%;top:'+point[1]+'%" aria-hidden="true">➜</i>':'')+'</span></button></section>'
})
return short?'<div class="quick">'+guide.slice(0,3).join('')+'</div>'+link('guide',L('All 11 steps','查看全部 11 步'),icon('arrow-right'),'allhelp'):'<p class="helpintro">'+L('Follow one jacket from search to checkout. Tap any picture to enlarge it. Steps 8–11 use KakoBuy tutorial examples, which may look different in your account.','用一件夹克演示从搜索到购买的过程。点击图片可放大。第 8–11 步使用 KakoBuy 教程示例，与你账号显示的界面可能有差异。')+'</p>'+guide.join('')
}
function faq(short=false){
const row=a=>'<details><summary>'+L(a[0],a[2])+'</summary><p>'+L(a[1],a[3])+'</p></details>'
if(short)return topics.map((t,i)=>row(t[[2,3,2,2,2,5][i]])).join('')
const placeholder=L('Search 30 answers by topic or keyword','搜索 30 条问答，输入主题或关键词')
return '<input id="helpquery" type="search" placeholder="'+placeholder+'" aria-label="'+placeholder+'"><p id="emptyfaq" hidden>'+L('Try a shorter term such as “size” or “shipping”.','试试更短的词，例如“尺码”或“运费”。')+'</p>'+topics.map(([en,cn,...rows],i)=>'<section class="questiongroup"><h3>'+L(en,cn)+'</h3>'+rows.map(row).join('')+'</section>').join('')
}
document.addEventListener('input',e=>{
 if(e.target.id!=='helpquery')return
 const q=e.target.value.trim().toLowerCase()
 let count=0
 for(const [i,g] of [...main.querySelectorAll('.questiongroup')].entries()){
 let shown=0
 for(const [j,d] of [...g.querySelectorAll('details')].entries()){
 d.hidden=!(g.querySelector('h3').textContent+' '+d.textContent+' '+topics[i][j+2].join(' ')).toLowerCase().includes(q)
 if(!d.hidden)shown++
 }
 g.hidden=!shown;count+=shown
 }
 $('#emptyfaq').hidden=!!count
})
import {overview} from './home.js'
import checks from './check.json' with {type:'json'}
import {collections,labels,drop as priceDrop} from './daily.js'
let feed=0,qcCategory=''
function home(){
 const stats=collections(items,local,qc)
 const keys=['daily','week','fresh','budget']
 const tabs=keys.map((k,i)=>'<button data-feed="'+i+'" aria-pressed="'+(feed===i)+'" class="'+(i===feed?'selected':'')+'">'+tr(labels[k])+'</button>').join('')
 return overview({L,tr,icon,esc,link,glyph,stats,lang})+
 '<div class="shelves"><section class="dailyGrid"><div class="bar feed"><div class="filters">'+tabs+'</div>'+view(keys[feed])+'</div>'+grid(stats[keys[feed]].slice(0,12))+'</section><section>'+bar('QC photos',view('qc'),'scan-line')+grid(stats.warehouse,true)+'</section></div>'+
 '<section class="faq12"><div class="sectionTitle"><h2>'+tr('FAQ')+'</h2>'+view('faq')+'</div>'+faq(true)+'</section>'
}
const L=(en,cn)=>lang==='zh-Hans'?cn:tr(en)
const out=(url,label,cl='')=>'<a target="_blank" rel="noopener noreferrer sponsored" class="'+cl+'" href="'+esc(url)+'">'+label+'</a>'
const im=(src,alt)=>'<img decoding="async" referrerpolicy="no-referrer" src="'+esc(src)+'" alt="'+esc(alt)+'">'
const safe=u=>typeof u==='string'&&(/^https:\/\/(?:si\.geilicdn\.com|img\.geilicdn\.com|findspreadsheet\.com)\//.test(u)||u.startsWith('/item/'))
// Only check cards in view. Share an in-flight request with the detail page.
const pendingPrices=new Map(),priceChecked=new Map(),visibleCards=new Set()
let activeChecks=0
function stamp(at){return new Date(at).toLocaleString(lang,{dateStyle:'short',timeStyle:'short'})}
function lookupSku(id){
 if(pendingPrices.has(id))return pendingPrices.get(id)
 const task=fetch('https://findspreadsheet.com/api/Goods/getSkuData?weidian_id='+id,{referrerPolicy:'no-referrer',credentials:'omit',signal:AbortSignal.timeout(8000)}).then(r=>r.json()).then(v=>{
  if(String(v.weidian_id)!==id)throw Error('Item mismatch')
  const price=Number(v.price)
  if(Number.isFinite(price)&&price>0){
   const at=Date.now()
   priceChecked.set(id,at)
   for(const item of items)if(item.id===id)item.price=price
   for(const card of main.querySelectorAll('article[data-index]')){
    const item=items[card.dataset.index]
    if(item.id===id){card.querySelector('strong').textContent=money(item);if(!priceDrop(card.dataset.index,item))card.querySelector('.dropped')?.remove()}
   }
   try{sessionStorage['checked'+id]=JSON.stringify([price,at])}catch{}
  }
  const sort=Number(new URLSearchParams(location.search).get('sort'))
  if((sort===4||sort===5)&&Number.isFinite(price)&&price>0){
   const parent=$('#results .grid')
   if(parent&&[...parent.children].some(el=>items[el.dataset.index]?.id===id)){
    const cmp=(a,b)=>(sort===4?1:-1)*(items[a].price-items[b].price)
    list.sort(cmp)
    const keys=list.slice(0,limit)
    if([...parent.children].some((el,n)=>Number(el.dataset.index)!==keys[n])){
     renderList();normalize(main);watchCards()
    }
   }
  }
  if(price>=217.8&&Number.isFinite(price)){
   if(current().split('=')[0]==='budget'&&list.some(j=>items[j].id===id)){
    list=list.filter(j=>items[j].price<217.8)
    renderList();normalize(main);watchCards()
   }else if(current()==='home'&&feed===3&&main.querySelector('.dailyGrid article[data-index="'+items.findIndex(x=>x.id===id)+'"]')){
    main.querySelector('.dailyGrid .grid').outerHTML=grid(collections(items,local,qc).budget.slice(0,12))
    normalize(main);watchCards()
   }
  }
  return v
 }).finally(()=>pendingPrices.delete(id))
 pendingPrices.set(id,task)
 return task
}
function pumpPrices(){
 while(activeChecks<2&&visibleCards.size){
  const card=visibleCards.values().next().value
  visibleCards.delete(card)
  if(!card.isConnected||card.closest('details:not([open])'))continue
  const id=items[card.dataset.index].id
  if(Date.now()-(priceChecked.get(id)||0)<300000)continue
  activeChecks++
  lookupSku(id).catch(()=>{}).finally(()=>{activeChecks--;pumpPrices()})
 }
}
const priceObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(isIntersecting)visibleCards.add(target);else visibleCards.delete(target)
 }
 pumpPrices()
}):null
function watchCards(){
 if(!priceObserver)return
 priceObserver.disconnect();visibleCards.clear()
 for(const card of main.querySelectorAll('article[data-index]'))priceObserver.observe(card)
}
function showPhotos(box,n=6){
 if(!box)return
 const pics=box.querySelectorAll('button[data-zoom]')
 box.dataset.shown=n
 pics.forEach((b,j)=>b.classList.toggle('laterPhoto',j>=n))
 let next=box.nextElementSibling
 if(next?.dataset.act!=='morePhotos')next=null
 if(n>=pics.length){next?.remove();return}
 if(!next){next=document.createElement('button');next.dataset.act='morePhotos';next.className='outline';box.after(next)}
 next.textContent=tr('Load more')+' · '+n+' / '+pics.length
}
let ticket=0,restoreOptions=null
function detail(i){
 const previous=restoreOptions;restoreOptions=null
 const x=items[i],id=x.id,cn=lang==='zh-Hans',path='https://findspreadsheet.com'+x.path,wd='https://weidian.com/item.html?itemID='+id,images=qc[id]||[]
 remember(recent,'dailyViewed',i)
 const inQC=new URLSearchParams(location.search).has('qc')&&images.length
 const seed=local.images[x.path]||photo(x.image),n=++ticket
 const tpl='<div class="crumb">'+link('all',L('Spreadsheet','商品目录'))+' / '+link('cat='+x.category,cats[x.category])+'</div>'+
 '<div class="product"><div><div class="showcase"><h1>'+title(x)+'</h1><button id="focusPic" aria-label="'+tr('Zoom')+'">'+im(seed,titles[x.path]||x.title)+'</button></div><div class="slider">'+btn('prev',icon('chevron-left'))+'<div id="thumbs"></div>'+btn('next',icon('chevron-right'))+'</div><div id="position"></div></div>'+
 '<div class="summary"><span class="chip">'+tr(cats[x.category])+'</span><p>Weidian '+L('item','商品编号')+' <b>'+id+'</b></p><strong>'+money(x)+'</strong>'+out(buy(x),L('Buy on KakoBuy','前往 KakoBuy 购买'),'red')+
 '<div class="actions">'+btn('agents',L('Other purchasing platforms','其他购买平台'))+btn('copy',L('Copy product link','复制商品链接'))+'</div><div id="spec"></div>'+
 '<div class="notes"><small id="priceStatus" role="status">'+tr('Reference price')+' · '+stamp(checks.checked)+'</small> <button id="priceRetry" hidden>'+tr('Check price again')+'</button><p>'+L('Catalog price from Findspreadsheet. USD uses a reference rate of 7.26 CNY. Confirm style, size, availability and final price on KakoBuy.','商品价格来自 Findspreadsheet 快照，美元按 7.26 人民币折算。请在 KakoBuy 确认款式、尺码、库存及最终价格。')+'</p><div class="sources">'+out(path,L('Original Findspreadsheet listing','主站商品详情'))+out(wd,L('Open Weidian listing','微店商品详情'))+btn('sourceCopy',tr('Copy Weidian link'))+'</div></div>'+
 promo()+'<div class="extras">'+btn('fav:'+i,icon('heart')+tr(saved.has(i)?'Saved':'Save'))+link('guide','How to buy',icon('book-open'))+'</div></div></div>'+
 '<div class="photoBlock"><h2>'+L('Product photos','商品图片')+'</h2><div id="photos" class="photos"></div></div><div class="photoBlock" id="warehouseView"><h2>'+tr('QC photos')+'</h2>'+(images.length?'<div class="photos">'+[...images].sort((a,b)=>Number(b===matched.get(i))-Number(a===matched.get(i))).map((u,j)=>'<button data-zoom>'+im(u,tr('QC photos')+' '+(j+1)).replace('<img ','<img loading="lazy" ')+'</button>').join('')+'</div>':'<p>'+tr('No verified QC photos yet')+' · '+btn('viewGallery',tr('Product photos'))+' · '+out(path,L('Original Findspreadsheet listing','主站商品详情'))+'</p>')+'</div>'+block(bar('More finds',view('cat='+x.category))+grid(order.filter(j=>j!==i&&items[j].category===x.category).slice(0,4)))
 queueMicrotask(async()=>{
 const valid=()=>ticket===n&&!!$('#focusPic')
 if(!valid())return
 showPhotos($('#warehouseView .photos'),previous?.qcCount||6)
 if(inQC&&!previous)$('#warehouseView')?.scrollIntoView({block:'start'})
 let pos=0,urls=[],touched=false
 $('[data-act=prev]').setAttribute('aria-label',L('Previous photo','上一张'))
 $('[data-act=next]').setAttribute('aria-label',L('Next photo','下一张'))
 const focus=$('#focusPic'),thumbs=$('#thumbs'),spec=$('#spec'),counter=$('#position')
 function show(j){
 pos=(j+urls.length)%urls.length
 focus.innerHTML=im(urls[pos],titles[x.path]||x.title)
 counter.textContent=(pos+1)+' / '+urls.length
 Array.from(thumbs.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===pos))
 for(const opt of spec.querySelectorAll("[data-style]"))opt.setAttribute("aria-pressed",opt.querySelector("img")?.getAttribute("src")===urls[pos]);
 const current=thumbs.children[pos];if(current){const box=thumbs.getBoundingClientRect(),pic=current.getBoundingClientRect();thumbs.scrollLeft+=pic.left-box.left-(box.width-pic.width)/2}
 }
 function photos(g){
 urls=[...new Set([seed,...g.filter(u=>u!==photo(x.image)&&u!==seed)])]
 thumbs.innerHTML=urls.map((u,j)=>'<button data-slide="'+j+'">'+im(u,String(j+1))+'</button>').join('')
 $('#photos').innerHTML=urls.map((u,j)=>'<button data-zoom>'+im(u,(titles[x.path]||x.title)+' '+(j+1))+'</button>').join('')
 showPhotos($('#photos'),previous?.photoCount||Number($('#photos').dataset.shown)||6)
 show(pos)
 }
 photos(x.gallery.map(photo))
 thumbs.onclick=e=>{let b=e.target.closest('button');if(b){touched=true;show(+b.dataset.slide)}}
 $('[data-act=prev]').onclick=()=>show(pos-1)
 $('[data-act=next]').onclick=()=>show(pos+1)
 focus.setAttribute('data-zoom','')
 let startX=0
 focus.ontouchstart=e=>startX=e.touches[0].clientX
 focus.ontouchend=e=>{let dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>40)show(pos+(dx<0?1:-1))}
 const source=$('[data-act=sourceCopy]')
 source.onclick=async()=>{
  try{await navigator.clipboard.writeText(wd);source.textContent=tr('Copied');setTimeout(()=>source.textContent=tr('Copy Weidian link'),2000)}
  catch{popup('Copy Weidian link','<input readonly value="'+esc(wd)+'">');$('#panel input').select()}
 }
 const copy=$('[data-act=copy]')
 copy.onclick=async()=>{let u=location.origin+router.path('item='+i);try{await navigator.clipboard.writeText(u);copy.textContent=L('Copied','已复制');setTimeout(()=>copy.textContent=L('Copy product link','复制商品链接'),1800)}catch{popup(L('Copy product link','复制商品链接'),'<input readonly value="'+esc(u)+'">');$('#panel input').select()}}
 function options(d){
 let styles=d.s||[],sizes=d.z||[]
 spec.innerHTML='<h4>'+L('Style','款式')+'</h4><div class="choices">'+(styles.length?styles.map(([v,u],j)=>'<button data-style="'+j+'" title="'+esc(variant(v))+'" aria-pressed="'+(u===urls[pos])+'">'+(safe(u)?im(u,variant(v)):esc(variant(v)))+'</button>').join(''):out(buy(x),L('Check styles on KakoBuy','在 KakoBuy 查看款式')) )+'</div><h4>'+L('Size','尺码')+'</h4><div class="choices">'+(sizes.length?sizes.map(z=>'<button data-size>'+esc(variant(z))+'</button>').join(''):out(buy(x),L('Check sizes on KakoBuy','在 KakoBuy 查看尺码')))+'</div>'
 spec.onclick=e=>{let b=e.target.closest('button');if(!b)return;touched=true;for(let t of b.parentElement.children)t.setAttribute('aria-pressed',t===b)
 if(b.dataset.style!==undefined){let [v,u]=styles[b.dataset.style];if(!safe(u))return;if(urls.includes(u))show(urls.indexOf(u));else{focus.innerHTML=im(u,variant(v));counter.textContent=variant(v);for(let t of thumbs.children)t.setAttribute('aria-pressed',false)}}}
 }
 let d=await get('/specs/'+id.slice(-1)+'.json').then(o=>o[id]||{}).catch(()=>({}))
 if(!valid())return
 if(d.g?.length){
  const selected=urls[pos]
  photos([...d.g.filter(safe),...x.gallery.map(photo)])
  if(urls.includes(selected))show(urls.indexOf(selected))
 }
 if(inQC&&!previous)$('#warehouseView')?.scrollIntoView({block:'start'})
 if(!previous&&!inQC&&matched.has(i)&&urls.includes(matched.get(i)))show(urls.indexOf(matched.get(i)))
 options(d)
 if(previous){
  if(urls.includes(previous.url))show(urls.indexOf(previous.url))
  if(previous.style!=null)spec.querySelector('[data-style="'+previous.style+'"]')?.click()
  if(previous.size>=0)spec.querySelectorAll('[data-size]')[previous.size]?.click()
 }
 const hit=(d.s||[]).findIndex(([v,u])=>u&&u===matched.get(i))
 if(!previous&&hit>=0&&!urls.includes(matched.get(i)))spec.querySelector('[data-style="'+hit+'"]')?.click()

 const retry=$('#priceRetry'),status=$('#priceStatus')
 const refresh=async()=>{
  retry.disabled=true
  try{
   const v=await lookupSku(id)
   if(!valid())return
   if(!Number.isFinite(+v.price)||+v.price<=0)throw Error('Invalid price')
   $('.summary strong').textContent=money(x)
   status.textContent=tr('Checked with Findspreadsheet')+' · '+stamp(priceChecked.get(id))
   retry.hidden=true
   return v
  }catch{
   if(valid()){
    status.textContent=tr('Reference price')+' · '+tr('Live price unavailable')
    retry.hidden=false
   }
  }finally{retry.disabled=false}
 }
 retry.onclick=refresh
 const v=await refresh()
 if(!v||!valid())return
 try{
 if(touched||d.z?.length&&d.s?.length)return
 for(let a of v.specifications?.attrs||[]){if(!a.attr_values?.length)continue
 if(/size/i.test(a.attr_title))d.z=a.attr_values.map(y=>y.attr_value)
 else if(!d.s?.length||a.attr_values.some(y=>safe(y.img)))d.s=a.attr_values.map(y=>[y.attr_value,y.img])}
 options(d)
 for(const img of spec.querySelectorAll('img')){const proxy=new Image();proxy.crossOrigin='anonymous';proxy.referrerPolicy='no-referrer';proxy.onload=()=>rememberStyle(proxy,+i);proxy.src=img.src}
 }catch{}
 })
 return tpl
}
let drop
function dismiss(){if(drop){drop.anchor.setAttribute('aria-expanded','false');drop.remove();drop=null}}
function place(){if(!drop)return;let r=drop.anchor.getBoundingClientRect(),w=drop.offsetWidth
 drop.style.left=Math.max(8,Math.min(innerWidth-w-10,r.right-w))+'px'
 let below=innerHeight-r.bottom-16,up=below<190&&r.top>below
 drop.style.maxHeight=Math.max(84,Math.min(320,up?r.top-18:below))+'px'
 drop.style.top=(up?r.top-drop.offsetHeight-7:r.bottom+7)+'px'}
function menuAt(t,k){
 if(drop?.anchor===t){dismiss();return}
 dismiss();drop=document.createElement('div');drop.className='fly '+k;drop.anchor=t;t.setAttribute('aria-expanded','true')
 if(k==='agents'){let id=$('.summary p b').textContent;drop.innerHTML=btn('agentCopy',tr('Copy Weidian link'))+agents.map(([name,u,logo])=>out(u.replaceAll('IDHERE',id),im(logo,'')+esc(name))).join('')}
 else drop.innerHTML=(k==='lang'?langs:Object.keys(rates).map(v=>[v,v])).map(([v,name])=>'<button data-act="'+k+':'+v+'" aria-pressed="'+(v===(k==='lang'?lang:cur))+'">'+esc(name)+'</button>').join('')
 document.body.append(drop);place()
}
document.addEventListener('pointerdown',e=>{if(drop&&!drop.contains(e.target)&&!drop.anchor.contains(e.target))dismiss()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss();if(!dlg.open&&!drop&&$('#thumbs')&&e.target.tagName!=='INPUT'&&['ArrowLeft','ArrowRight'].includes(e.key))$(e.key==='ArrowLeft'?'[data-act=prev]':'[data-act=next]').click()})
window.addEventListener('resize',place);window.addEventListener('scroll',dismiss)
function decodeQuery(v){try{return decodeURIComponent(v)}catch{return v}}
function draw(){comparison++;let [key,val,sort]=current().split('='),cat=key==='cat'?val:'',q=key==='q'?decodeQuery(val||''):'',isHome=key==='home'
dismiss();ticket++;suggest.remove()
 if(location.hash)history.replaceState({},'',router.path(current()))
if(key==='product'){key='item';const id=val,path=decodeQuery(sort||'');val=items.findIndex(x=>x.id===id&&x.path===path);if(val<0)val=items.findIndex(x=>x.id===id)}
document.body.classList.toggle('itemPage',key==='item'&&!!items[val])
$('#nav').innerHTML=nav.map(([k,v],idx)=>'<a href="#'+k+'" class="'+(key===k?'on':'')+'">'+icon(['house','layout-grid','scan-line','book-open','circle-help'][idx])+tr(v)+'</a>').join('')
$('#query').value=q
$('#hero').hidden=true
$('#strip').innerHTML=Object.entries(cats).map(([k,v],i)=>'<a href="#'+(k?'cat='+k:'all')+'" class="'+(cat===k&&k?'active':'')+'">'+icon(glyph[i])+tr(v)+'</a>').join('')
$('#strip .active')?.scrollIntoView({block:'nearest',inline:'nearest'});document.body.classList.toggle('inside',!isHome)
if(isHome)main.innerHTML=home()
else if(key==='recent'){
 list=recent.filter(i=>items[i]);limit=batchSize()
 main.innerHTML=bar('Recently viewed',btn('clearViews',tr('Clear history')))+'<div id="results"></div>'
 renderList()
}
else if(key==='item'&&items[val])main.innerHTML=detail(+val)
else if(key==='faq')main.innerHTML=bar('FAQ',link('guide','How to buy',icon('arrow-right')))+faq()
else if(key==='guide')main.innerHTML=bar('How to buy',link('faq','FAQ',icon('arrow-right')))+steps()+block(bar('FAQ',view('faq'))+faq(true))
else{
let heading=labels[key]||({saved:'Saved',qc:'QC photos',q:'Search results',image:'Image search'})[key]||cats[cat]||'All products'
list=labels[key]?collections(items,local,qc)[key]:key==='image'?[...similar]:key==='saved'?[...saved].filter(i=>items[i]):key==='qc'?all.filter(i=>qc[items[i].id]):order.filter(i=>{let x=items[i];return (!cat||x.category===cat)&&(!q||q.toLowerCase().split(/\s+/).every(t=>(x.id+' '+x.title+' '+(titles[x.path]||'')+' '+x.category+' '+tr(cats[x.category])).toLowerCase().includes(t)))})
let cmp=[null,(a,b)=>a-b,(a,b)=>items[b].date-items[a].date,(a,b)=>items[b].views-items[a].views,(a,b)=>items[a].price-items[b].price,(a,b)=>items[b].price-items[a].price][sort]
if(cmp)list.sort(cmp)
limit=batchSize()
main.innerHTML=bar(heading,'<select aria-label="'+tr('Sort')+'">'+['Featured','Source order','Newest','Most viewed','Price ↑','Price ↓'].map((v,i)=>'<option value="'+i+'" '+(+sort===i?'selected':'')+'>'+(key==='image'&&i===0?L('Best match','最相似'):i>3?tr('Price')+(i===4?' ↑':' ↓'):tr(v))+'</option>').join('')+'</select>')+'<div id="results"></div>'
if(key==='image'){
 const label=related?.startsWith('/guide/')?link('guide',L('Matching guide screenshot','匹配到购物指南操作图')):related==='category0'?link('cat=jackets',cats.jackets):related==='category1'?link('cat=shoes',cats.shoes):related?link('home',L('Site artwork or platform logo','网站配图或平台标志')):''
 main.querySelector('.bar select').hidden=!list.length
 $('#results').insertAdjacentHTML('beforebegin','<label class="uploadBox">'+icon('image-up')+'<b>'+L('Choose an image','选择图片')+'</b><span>'+L('Use a clear photo of one item. Crop away text and borders.','请选择单件商品清晰图片，裁去文字和边框。')+'</span><input type="file" accept="image/*" aria-label="'+tr('Choose an image')+'"></label><p id="imageStatus" role="status">'+label+(list.length?L('Similar photos · check the listing and color before buying.','相似图片 · 购买前请核对商品和颜色。'):L('Your image is processed in this browser.','图片在当前浏览器内处理。'))+'</p>')
 }
 if(key==='image'){
 const box=$('.uploadBox')
 box.querySelector('b').textContent=tr('Choose, drop or paste an image')
 box.insertAdjacentHTML('afterend','<div class="samples">'+(list.length?btn('resetImage',tr('Clear results')):tr('Try an example')+['/item/ar1.jpg','/warehouse/7529907298-5.webp','/warehouse/7552531394-210.webp'].map((path,j)=>btn('sample',im(path,tr(j?'QC photos':'Product photos')+' '+(j+1)))).join(''))+'</div>')
 box.ondragover=e=>{e.preventDefault();box.classList.add('over')}
 box.ondragleave=()=>box.classList.remove('over')
 box.ondrop=e=>{e.preventDefault();box.classList.remove('over');const file=e.dataTransfer.files[0];if(file)runImage(()=>file)}
}
if(key!=='qc')qcCategory=''
if(key==='qc'){
 const total=list.length
 $('#results').insertAdjacentHTML('beforebegin','<div class="qcfilter"><input type="search" placeholder="'+esc(tr('Search products, brands or item ID'))+'" aria-label="'+esc(tr('QC photos'))+'"><span></span></div>')
 const input=$('.qcfilter input'),ids=list.slice()
 const groups=['',...new Set(ids.map(i=>items[i].category))]
 const shelf=document.createElement('div')
 shelf.className='qcGroups'
 shelf.innerHTML=groups.map(cat=>'<button data-qcgroup="'+cat+'" aria-pressed="'+(cat===qcCategory)+'">'+esc(tr(cats[cat]))+' · '+ids.filter(i=>!cat||items[i].category===cat).length+'</button>').join('')
 $('.qcfilter').after(shelf)
 shelf.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  qcCategory=b.dataset.qcgroup
  for(const el of shelf.children)el.setAttribute('aria-pressed',String(el===b))
  input.oninput()
 }
 input.oninput=()=>{
 const term=productTerm(input.value).toLowerCase()
 list=ids.filter(i=>(!qcCategory||items[i].category===qcCategory)&&[items[i].id,items[i].title,titles[items[i].path],items[i].category,tr(cats[items[i].category])].join(' ').toLowerCase().includes(term))
 $('.qcfilter span').textContent=list.length+' / '+total+' · '+list.reduce((n,i)=>n+qc[items[i].id].length,0)+' '+tr('QC photos')
 renderList();normalize(main)
 if(!list.length){
  const i=items.findIndex(x=>x.id===term)
  $('#results').innerHTML='<p>'+tr(qcCategory?'No matches':'No verified QC photos yet')+' · '+(i>=0?link('item='+i,qc[term]?'QC photos':'Product photos', '',qc[term]?'qcJump':''):link('q='+encodeURIComponent(term),'Search results'))+'</p>'
  const jump=$('.qcJump');if(jump)jump.dataset.qc='1'
 }
 normalize(main);watchCards()
 }
 input.oninput()
}
if(key!=='image'||list.length)renderList();if(key==='saved')main.insertAdjacentHTML('afterbegin',link('recent','Recently viewed','','allhelp'))
}
$('#footlinks').innerHTML=[...Object.entries(labels),['all','All products'],['guide','How to buy'],['qc','QC photos'],['faq','FAQ']].map(([k,l])=>link(k,l)).join('')
if(!main.querySelector('h1')){
 const h=main.querySelector('h2')
 if(h){const a=document.createElement('h1');a.className='page18';a.innerHTML=h.innerHTML;h.replaceWith(a)}
}
normalize(document.body);watchCards()
 const heading=key==='item'&&items[val]?(titles[items[val].path]||items[val].title)+' · '+items[val].id:main.querySelector('h1')?.textContent
 const siteTitle=tr('KakoBuy Spreadsheet Daily')
 document.title=isHome?siteTitle+' – '+tr('Daily picks')+' & '+tr('QC photos'):(heading||'KakoBuy')+' | '+siteTitle
 document.querySelector('meta[property="og:title"]')?.setAttribute('content',document.title)
 document.querySelector('meta[property="og:url"]')?.setAttribute('content','https://kakobuyspreadsheetdaily.com'+location.pathname)
 if(lang!=='en'||location.pathname!==originalPath){
  const desc=main.querySelector('.introText p,.helpintro,.notes p,.questiongroup summary')?.textContent||heading
  document.querySelector('meta[name=description]')?.setAttribute('content',desc||document.title)
 }else if(originalDesc)document.querySelector('meta[name=description]')?.setAttribute('content',originalDesc)
 document.querySelector('link[rel=canonical]')?.setAttribute('href','https://kakobuyspreadsheetdaily.com'+location.pathname)
 scrollTo(0,0)
 if(key==='guide'){
 const step=Number(new URLSearchParams(location.search).get('step'))
 if(step>0&&step<=lessons.length){
 const target=main.querySelectorAll('.lesson')[step-1]
 target?.querySelector('h3 button')?.setAttribute('aria-expanded','true')
 target?.scrollIntoView({block:'start'})
 }
 }
}
function renderList(){$('#results').innerHTML=list.length?grid(list.slice(0,limit),current().startsWith('qc'))+(list.length>limit?'<button class="outline" data-act="more">'+tr('Load more')+'</button>':''):bar('No matches',view('all'))}
function popup(title,html){dlg.classList.remove('zoom');$('#panel').innerHTML='<h3>'+tr(title)+'</h3>'+html;dlg.showModal()}
function productTerm(raw){
 let text=raw.trim()
 for(let i=0;i<2;i++){
  const match=text.match(/(?:[?&]itemID=|\/product\/)(\d{8,14})/i)
  if(match)return match[1]
  try{text=decodeURIComponent(text)}catch{break}
 }
 return raw.trim()
}
document.addEventListener('submit',e=>{e.preventDefault();let term=productTerm(e.target.querySelector('input').value);if(term)remember(searches,'dailyTerms',term.slice(0,100));$('#query').blur();go(term?'q='+encodeURIComponent(term):'all')})
document.addEventListener('click',e=>{
let t=e.target.closest('a,button');if(!t)return
if(!router)return
if(t.matches('a,#close')){dlg.close();dismiss()}
if(t.tagName==='A'&&t.origin===location.origin&&!t.target&&!e.defaultPrevented&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0&&router){
 e.preventDefault();navigate(t.href);return
}
let d=t.dataset,k=d.act||''
if(d.zoom!==undefined){popup('',im(t.querySelector('img').src,t.querySelector('img').alt));dlg.classList.add('zoom')}
if(k==='agents')menuAt(t,k)
if(k==='agentCopy'){dismiss();$('[data-act=sourceCopy]').click()}
if(k==='lesson')t.setAttribute('aria-expanded',String(t.getAttribute('aria-expanded')!=='true'))
if(k==='morePhotos'){
 const box=t.previousElementSibling
 const n=Number(box.dataset.shown)+12
 showPhotos(box,n)
}
if(k==='viewGallery')$('#photos').scrollIntoView({block:'start'})
if(k==='resetImage'){comparison++;similar=[];matched.clear();related=null;try{sessionStorage.removeItem('dailyImage')}catch{}go('image',true)}
if(k==='sample')runImage(async()=>{
 const r=await fetch(t.querySelector('img').getAttribute('src'))
 if(!r.ok)throw Error()
 const blob=await r.blob()
 return new File([blob],'sample.'+blob.type.split('/')[1],{type:blob.type})
})
if(d.save!==undefined||k.startsWith('fav:')){let i=Number(d.save??k.slice(4));saved.has(i)?saved.delete(i):saved.add(i);localStorage.dailyFav=JSON.stringify([...saved]);if(current().startsWith('saved'))draw();else{
 for(const b of main.querySelectorAll('[data-save="'+i+'"]'))b.outerHTML=fav(i)
 if(k.startsWith('fav:'))t.innerHTML=icon('heart')+tr(saved.has(i)?'Saved':'Save')
}}
if(d.feed!==undefined){feed=+d.feed;const old=main.querySelector('.shelves');const tpl=document.createElement('template');tpl.innerHTML=home(true);old.replaceWith(tpl.content.querySelector('.shelves'));normalize(main);watchCards()}
if(k==='more'){limit+=batchSize();renderList();normalize(main);watchCards()}
if(k==='clearViews'){recent.length=0;localStorage.removeItem('dailyViewed');draw()}
if(k==='clearTerms'){searches.length=0;localStorage.removeItem('dailyTerms');suggest.remove()}
if(d.term!==undefined){$('#query').value=d.term;$('#query').form.requestSubmit()}
if(k==='menu')popup('KakoBuy','<div>'+[...nav,['image','Image search'],['saved','Saved'],['recent','Recently viewed']].map(([a,b])=>'<a style="padding:12px" href="#'+a+'">'+tr(b)+'</a>').join('')+'</div>')
if(k==='menu')normalize(dlg)
if(k==='lang'||k==='cur')menuAt(t,k)
if(/^(lang|cur):/.test(k)){
 const [type,value]=k.split(':');dismiss()
 if(type==='lang')changePreferences(value,cur)
 else changePreferences(requestedLang||lang,value)
}
if(k==='image'||t.id==='lens'){dlg.close();if(current().startsWith('image'))go('image',true);else go('image')}
})
document.addEventListener('change',async e=>{let t=e.target;if(t.tagName==='SELECT'){let [a,b]=current().split('='),val=$('.qcfilter input')?.value;go(a+'='+(b||'')+'='+t.value);if(val){const f=$('.qcfilter input');f.value=val;f.dispatchEvent(new Event('input'))}}
if(t.files?.length){const file=t.files[0];t.value='';runImage(()=>file)}
})
document.addEventListener('paste',e=>{
 if(!$('.uploadBox')||e.target.closest('input:not([type=file]),textarea,[contenteditable]'))return
 const file=Array.from(e.clipboardData?.files||[]).find(f=>f.type.startsWith('image/'))
 if(file){e.preventDefault();runImage(()=>file)}
})
async function runImage(read){
 const request=++comparison;$('#imageStatus').textContent=L('Comparing photos…','正在比对图片…');try{const file=await read();if(!file.size||file.size>20*1024*1024||file.type==='image/svg+xml')throw Error();const res=await match(file,items);if(request!==comparison)return;similar=res.hits.map(h=>h.i);matched=new Map(res.hits.map(h=>[h.i,h.url]));related=res.related
try{sessionStorage.dailyImage=JSON.stringify({entries:[...matched],related})}catch{}
if(current().startsWith('image')){go('image',true)}}catch{if(request!==comparison||!$('#imageStatus'))return;$('#imageStatus').textContent=L('Could not read that image or index. Try a JPG or PNG and check your connection.','图片或索引加载失败。请检查网络，改用 JPG 或 PNG。')+' · JPG / PNG / WebP ≤ 20 MB'}}
document.addEventListener('error',e=>{let img=e.target;if(img.tagName==='IMG'&&!img.dataset.failed){img.dataset.failed='1';let x=items?.[img.closest('article')?.dataset.index];if(x&&x.gallery[1]&&img.src!==photo(x.gallery[1]))img.src=photo(x.gallery[1]);else if(x&&img.src!==photo(x.image))img.src=local.images[x.path]||photo(x.image);else img.style.cssText='position:static;width:90%;height:auto;color:#777'}},true)
const suggest=document.createElement('div');suggest.className='suggest'
function setupHints(){
 clearInterval(hintTimer)
 hintHandlers?.abort()
 hintHandlers=new AbortController()
 const bind=(el,key,fn)=>el.addEventListener(key,fn,{signal:hintHandlers.signal})
 const field=$('#query')
 const prefix={en:'Try', 'zh-Hans':'试试搜索',es:'Prueba',fr:'Essayez',de:'Suche',it:'Cerca',pt:'Pesquise',ru:'Поиск',ja:'検索例',ko:'검색 예시',ar:'ابحث عن',tr:'Ara',pl:'Szukaj',nl:'Zoek',sv:'Sök',da:'Søg',fi:'Hae',no:'Søk',hu:'Keresés',ro:'Caută',cs:'Hledat',uk:'Пошук'}[lang]||'Try'
 const words=lang==='zh-Hans'?['跑鞋','牛仔夹克','耳机','斜挎包','连帽衫']:['Running shoes','Denim jacket','Headphones','Crossbody bag','Hoodie']
 const terms=lang==='en'||lang==='zh-Hans'?words:['Shoes','Jackets','Electronics','Accessories','Hoodies'].map(tr)
 terms.push('7857789312')
 function showHints(){
 const q=field.value.trim().toLowerCase()
 const chips=values=>values.map(v=>'<button type="button" data-term="'+esc(v)+'">'+esc(v)+'</button>').join('')
 const matches=terms.filter(t=>!q||t.toLowerCase().includes(q))
 suggest.innerHTML=(searches.length&&!q?'<div><b>'+tr('Recent searches')+'</b><button type="button" data-act="clearTerms">'+tr('Clear history')+'</button></div>'+chips(searches.slice(0,5)):'')+(matches.length?'<div><b>'+tr('Popular searches')+'</b></div>'+chips(matches):'')+(!q?link('recent','Recently viewed'):'')
 if(!suggest.innerHTML)return suggest.remove()
 field.form.append(suggest);normalize(suggest)
 }
 bind(field,'focus',showHints)
 bind(field,'input',showHints)
 bind(field.form,'focusout',e=>{if(!field.form.contains(e.relatedTarget))suggest.remove()})
 bind(document,'pointerdown',e=>{if(!suggest.contains(e.target)&&e.target!==field)suggest.remove()})
 bind(field.form,'keydown',e=>{if(e.key==='Escape')suggest.remove()})
 let pos=0
 function update(){field.placeholder=prefix+' “'+terms[pos]+'”'}
 update()
 hintTimer=setInterval(()=>{
 if(document.hidden||field.value||field===document.activeElement||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 pos=(pos+1)%terms.length;update()
 },3500)
}
async function start(){
let [catalog,warehouse]=await Promise.all([get('/catalog-data.json'),get('/data/warehouse.json')]);items=catalog.items;qc=warehouse;router=routes(items)
 const recentPrices=new Set(Object.keys(sessionStorage).filter(k=>k.startsWith('checked')))
 for(const x of items)if(recentPrices.has('checked'+x.id)){
  const [price,at]=JSON.parse(sessionStorage['checked'+x.id]);if(price>0&&Date.now()-at<300000){x.price=price;priceChecked.set(x.id,at)}
 }
 all=items.map((_,i)=>i);order=[...new Set([...local.order.filter(i=>local.images[items[i].path]),...all])]
if(!langs.some(([k])=>k===lang))lang='en'
 if(!Object.hasOwn(rates,cur))cur='USD'
 await changePreferences(lang,cur,true)
 window.onpopstate=draw;window.onhashchange=draw
}
async function changePreferences(next,unit,first=false){
 requestedLang=next
 const version=++uiVersion
 const anchor=$('[data-act=lang]')
 anchor?.setAttribute('aria-busy','true')
 let packs
 try{
  if(next!==lang||first)packs=await languagePack(next)
 }catch{
  if(version!==uiVersion)return
  requestedLang=lang;anchor?.removeAttribute('aria-busy')
  if(first&&next!=='en'){
   await changePreferences('en',unit,true)
   try{localStorage.dailyLang=next}catch{}
  }
  popup(tr('Unable to load the catalog. Please refresh.'),'');return
 }
 if(version!==uiVersion)return
 const y=scrollY,tabScroll=$('.filters')?.scrollLeft,groupScroll=$('.qcGroups')?.scrollLeft,opened=Array.from(main.querySelectorAll('details'),x=>x.open),query=$('#query').value,filters=$('.qcfilter input')?.value||$('#helpquery')?.value
 const lessonState=Array.from(main.querySelectorAll('[data-act=lesson]'),el=>el.getAttribute('aria-expanded'))
 const more=limit
 if(!first&&dlg.open)dlg.close()
 if(!first&&$('#focusPic'))restoreOptions={qcCount:Number($('#warehouseView .photos')?.dataset.shown),photoCount:Number($('#photos')?.dataset.shown),url:$('#focusPic img')?.getAttribute('src'),style:$('[data-style][aria-pressed=true]')?.dataset.style,size:Array.from(main.querySelectorAll('[data-size]')).indexOf($('[data-size][aria-pressed=true]'))}
 if(packs){
  dict={...packs.ui,...(next==='zh-Hans'?zh:{})}
  titles=packs.titles;variants=packs.variants
  variantIndex=new Map(Object.entries(variants).map(([k,v])=>[k.toLowerCase(),v]))
  for(const [k,v] of Object.entries(englishOptions))if(variants[k]&&!variantIndex.has(v.toLowerCase()))variantIndex.set(v.toLowerCase(),variants[k])
 }
 lang=next;requestedLang=next;cur=unit;document.documentElement.lang=lang
 try{localStorage.dailyLang=lang;localStorage.dailyCur=cur}catch{}
$('#tools').innerHTML=link('saved','',icon('heart'))+btn('lang',icon('globe')+(lang==='zh-Hans'?'中文':lang.toUpperCase())+icon('chevron-down'))+btn('cur',cur+icon('chevron-down'))+'<a target="_blank" rel="noopener sponsored" class="red" href="'+reg+'">'+tr('Sign up')+'</a><button id="menu" data-act="menu" aria-label="'+esc(tr('Menu'))+'">'+icon('menu')+'</button>'
for(const [key,label] of [['lang','Language'],['cur','Currency']]){
 const control=$('[data-act='+key+']')
 control.title=tr(label)
 control.setAttribute('aria-label',tr(label)+' · '+(key==='lang'?langs.find(([k])=>k===lang)[1]:cur))
 control.setAttribute('aria-expanded','false')
}
$('#tools a').setAttribute('aria-label',tr('Saved'))
$('#lens').innerHTML=icon('camera');$('#glass').innerHTML=icon('search');$('#submit').innerHTML=icon('arrow-right')
$('#group').textContent=lang==='zh-Hans'?'商品分类':tr('Categories')
$('#date').innerHTML=icon('calendar-days')+new Intl.DateTimeFormat(lang,{month:'short',day:'numeric',year:'numeric',timeZone:'Asia/Shanghai'}).format(new Date())
setupHints()
$('#info').textContent=tr('Independent shopping guide. Referral links may earn us a commission.');document.documentElement.dir=lang==='ar'?'rtl':'ltr'
for(const [id,key] of Object.entries({query:'Search products',submit:'Search',lens:'Image search',menu:'Menu',close:'Close'}))$('#'+id).setAttribute('aria-label',tr(key))
draw()
 document.documentElement.removeAttribute('data-localizing')
 if(first)return
 $('#query').value=query
 main.querySelectorAll('[data-act=lesson]').forEach((el,i)=>el.setAttribute('aria-expanded',lessonState[i]||'false'))
 main.querySelectorAll('details').forEach((x,i)=>x.open=!!opened[i])
 const filter=$('.qcfilter input')||$('#helpquery')
 if(filter&&filters){filter.value=filters;filter.dispatchEvent(new Event('input'))}
 if(more>batchSize()&&$('#results')&&list.length){limit=more;renderList();normalize(main);watchCards()}
 queueMicrotask(()=>{
  if($('.filters'))$('.filters').scrollLeft=tabScroll||0
  if($('.qcGroups'))$('.qcGroups').scrollLeft=groupScroll||0
  scrollTo(0,y)
 })
}
start().catch(e=>{document.documentElement.removeAttribute('data-localizing');main.textContent=tr('Unable to load the catalog. Please refresh.');console.error(e)})
