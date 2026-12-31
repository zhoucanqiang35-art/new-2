import {packed} from './lib/packed'
import {setupFinder} from './lib/finder'
import {guardCovers} from './lib/cover'
import partners from './data/partners.json'
import {optionText,departments} from './lib/detail-copy'
import {createIcons,Menu,Globe,Heart,Search,Camera,Flame,ChevronDown,ArrowLeftRight,Check,BookOpen,Layers,Image,Clock,Bookmark,ChartNoAxesColumnIncreasing,LayoutGrid,List,Shuffle,SlidersHorizontal,Sparkles} from 'lucide'
import {brandName,aliasesFor,localText} from './lib/list-copy'
import {languages} from './lib/locales'
import {translateProduct} from './lib/product-copy'
import {rememberView,returnedView} from './lib/return-view'
import {qcId,indexProductLinks} from './lib/qc-id'
import {faqs,guides,officialGuide} from './data/help'
import {articles} from './data/articles'
import {rates} from './data/exchange-rates.json'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], content=$('#content'), form=$('#search'), field=form.querySelector('input')
const icons=()=>createIcons({icons:{Menu,Globe,Heart,Search,Camera,Flame,ChevronDown,ArrowLeftRight,Check,BookOpen,Layers,Image,Clock,Bookmark,ChartNoAxesColumnIncreasing,LayoutGrid,List,Shuffle,SlidersHorizontal,Sparkles}})
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const enc=encodeURIComponent, icon=s=>'<i data-lucide="'+s+'"></i>', cats=Object.fromEntries($$('#categories a').map(a=>[a.dataset.category||a.hash.split('/')[1],a.textContent]))
const texts=$$('footer p,#aboutList h2,#aboutList p,.quick a,nav a,.my span,.join,.trends strong,#categories span,footer a,#settings h3,form button,.heroText p').map(el=>[el,el.lastChild,el.lastChild.textContent])
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('list-'+k))??d}catch{return d}}
function store(k,v){try{localStorage.setItem('list-'+k,JSON.stringify(v))}catch{note('Local storage unavailable')}}
let saved=load('saved',[]),comp=load('compare',[]),currency=load('currency','USD'),lang=load('lang','en'),dict={},page='',arg='',sort='',limit=36,tab='top',step=0,rows=[],byId={},popular=[],qc={},brandNames=[],latest=[],pics=[],imageUrl='',imageStatus='',timer,waiting=false
const extra={'Top 100 Finds':'热门商品前 100','New Arrivals':'最新上架','My List':'我的清单','Compare':'对比','Clear':'清空','Home':'首页','Spreadsheet':'电子表格','QC Photos':'质检照片','Brands':'品牌','View all':'查看全部','Image Search':'以图搜图','Join LoveGoBuy':'注册 LoveGoBuy','How to Buy':'购买指南','Search':'搜索','Language':'语言','Currency':'币种','FAQ':'常见问题','Popular':'热门','Other':'其他','Bottoms':'下装','Sets':'套装','Bags & More':'包袋配饰','Search products or paste a Weidian link':'搜索商品或粘贴微店链接','Explore 7,985 finds, compare prices and save your favorites.':'探索 7,985 件商品，对比价格，收藏你喜欢的单品。','Shopping guides':'购物指南','Load more':'加载更多','Saved':'已收藏','Save':'收藏','Selected':'已选','Compare items':'商品对比','All products':'全部商品','No matching products':'暂无匹配商品','Browse all finds':'浏览全部商品'}
const t=s=>(departments[lang]?.[s]||(lang==='zh-Hans'&&extra[s])||localText(s,lang,dict)).replaceAll('LoveGoBuy Daily','LoveGoBuy List')
const displayBrand=b=>brandName(b,lang)
const rawTitle=p=>{
 const value=translateProduct(p.name,lang,t(cats[p.category]||''),dict,p.id).trim()
 const local=(p.brands||[]).filter(b=>displayBrand(b)!==b&&!value.includes(displayBrand(b))).map(displayBrand)
 return local.length?[...new Set(local),value].join(' · '):value
}
const title=p=>esc(rawTitle(p))
if(!Object.hasOwn(languages,lang))lang='en'
if(!Object.hasOwn(rates,currency))currency='USD'
let marketMemory,localeJob=0
const formats=new Map()
function priceFormat(){
 const key=lang+'-'+currency
 if(!formats.has(key))formats.set(key,new Intl.NumberFormat(lang,{style:'currency',currency}))
 return formats.get(key)
}
const money=p=>priceFormat().format(marketPrice(p))
const photo=p=>p.cached||p.image,buy=p=>'https://www.lovegobuy.com/product?id='+p.id+'&shop_type=weidian',join='https://www.lovegobuy.com/?invite_code=HR595U'
const image=(src,alt='')=>'<img '+(src.startsWith('https://findspreadsheet.com/')?'crossorigin="anonymous" ':'')+'loading="lazy" src="'+esc(src)+'" alt="'+esc(alt)+'">'
function note(s){clearTimeout(timer);$('#notice').textContent=s;$('#notice').hidden=false;timer=setTimeout(()=>$('#notice').hidden=true,2300)}
function heart(p){return '<button class="heart '+(saved.includes(p.id)?'on':'')+'" aria-label="'+(saved.includes(p.id)?t('Remove'):t('Save'))+'" aria-pressed="'+saved.includes(p.id)+'" data-save="'+p.id+'">'+icon('heart')+'</button>'}
function compare(p){let active=comp.includes(p.id);return '<button class="compare '+(active?'on':'')+'" data-compare="'+p.id+'" aria-pressed="'+active+'">'+icon(active?'check':'arrow-left-right')+t(active?'Selected':'Compare')+'</button>'}
const path=p=>'#product/'+p.id
function grid(arr,rank=false,inspect=false){return '<div class="grid">'+arr.map((p,i)=>'<article class="card"><a class="pic" href="'+path(p)+'">'+image(inspect?qc[p.id].images[0].display:photo(p),rawTitle(p))+(rank?'<span class="rank">#'+(i+1)+'</span>':'')+'</a>'+heart(p)+'<a class="name" href="'+path(p)+'" title="'+title(p)+'">'+title(p)+'</a><div class="line"><span class="price">'+money(p)+'</span>'+compare(p)+'</div></article>').join('')+'</div>'}
const row=(s,ic='',link='',extra='')=>'<div class="row"><h2>'+(ic?icon(ic):'')+esc(page==='brand'&&s===arg?displayBrand(s):t(s))+'</h2>'+extra+(link?'<a href="#'+link+'">'+t('View all')+'</a>':'')+'</div>'
const qa=[['Where are my hearts saved?','Saved items stay in this browser. Clearing site data removes your list.'],['How do I compare listings?','Select Compare on up to three items and open the comparison bar. Missing information is marked with a dash.'],...faqs.flatMap(g=>g[2])]
const faq=n=>qa.slice(0,n).map(([q,a])=>'<details><summary>'+t(q)+'</summary><p>'+t(a)+'</p></details>').join('')
const learn=()=>'<div class="reading">'+articles.slice(0,10).filter(a=>!minimal||!['how-to-buy','spreadsheet-2026'].includes(a.slug)).map(a=>'<a href="#read/'+a.slug+'">'+t(a.title)+'</a>').join('')+'</div>'
function guide(){if(minimal)return listTutorial();const [key,heading,copy]=guides[step];return '<div class="step box"><div><h3>'+t(heading)+'</h3><p>'+t(copy)+'</p><div class="tools">'+guides.map((g,i)=>'<button class="'+(i===step?'on':'')+'" data-step="'+i+'">'+(i+1)+'</button>').join('')+'</div><a class="textlink" target="_blank" rel="noopener" href="'+officialGuide+'">LoveGoBuy Help Center</a></div>'+image('/guide/'+key+'.webp',heading)+'</div>'}
const brands=n=>'<div class="brandlist">'+brandNames.slice(0,n).map(([s,num])=>'<a href="#brand/'+enc(s)+'"><b>'+esc(displayBrand(s))+'</b><br><small>'+num+' '+t('Products')+'</small></a>').join('')+'</div>'
function shelf(){return row(tab==='top'?'Top 100 Finds':tab==='new'?'New Arrivals':'With QC','flame',tab,'<div class="tabs">'+[['top','Most viewed'],['new','New Arrivals'],['quality','With QC']].map(([k,v])=>'<button data-tab="'+k+'" class="'+(k===tab?'on':'')+'">'+t(v)+'</button>').join('')+'</div>')+grid((tab==='top'?popular:tab==='new'?latest:popular.filter(p=>qc[p.id])).slice(0,12),tab==='top')+'<p class="muted">'+(tab==='top'?'Ranked by recorded Findspreadsheet views.':tab==='new'?'Sorted by listing date.':'Includes archived warehouse photos.')+'</p>'}
function home(){if(minimal)return minimalHome();if(browse)return browseHome();return (editorial?picks():'')+'<section id="shelf">'+shelf()+'</section>'+row('QC Photos','camera','qc')+grid(popular.filter(p=>qc[p.id]).slice(0,6),false,true)+row('Brands','layers','brands')+brands(10)+row('How to Buy','book-open','guide')+'<section id="steps">'+guide()+'</section>'+row('FAQ','','faq')+faq(4)+row('Shopping guides','','articles')+learn()}
function matches(p,key){
 if(/^\d{8,15}$/.test(key))return p.id===key
 if(/^#\d{1,5}$/.test(key))return p.path.endsWith('-'+key.slice(1)+'.html')
 if(/^\d{3,4}$/.test(key)&&p.path.endsWith('-'+key+'.html'))return true
 // Numeric model tokens must match the title, not digits in the ID or URL.
 if(/\d/.test(key)){
  const words=(p.name+' '+(p.translated||'')).toLowerCase()
  return key.split(/\s+/).every(x=>/^\d+$/.test(x)
   ?words.split(/[^0-9]+/).includes(x)
   :words.includes(x)||(!/\d/.test(x)&&p.text.includes(x)))
 }
 return key.split(/\s+/).every(x=>p.text.includes(x)||p.translated?.includes(x))
}
const photos=arr=>'<div class="photos">'+arr.map(url=>'<button data-zoom="'+esc(url)+'">'+image(url,t('View photo'))+'</button>').join('')+'</div>'
const qcPics=p=>qc[p.id]?.images.map(i=>i.display)||[]
const empty=()=>'<div class="center"><h2 style="justify-content:center">'+t(page==='saved'?'Your list is empty':'No matching products')+'</h2><p>'+(page==='saved'?'Tap the heart on a product to save it in this browser.':'Try another name, category or item ID.')+'</p><a class="red" href="#all">'+t('Browse all finds')+'</a></div>'
const shortcuts={sneakers:'Sneakers',tops:'Tops',watches:'Watches',outerwear:'Outerwear'}
function department(p){
 if(p.category==='shoes')return 'sneakers'
 if(p.category==='jackets')return 'outerwear'
 if(/\b(?:smart)?watch(?:es)?\b/i.test(p.name)&&!/(?:watch (?:strap|band|case)|strap for)/i.test(p.name))return 'watches'
 if(['t-shirts','hoodies-sweaters','jersey'].includes(p.category))return 'tops'
 return ''
}
let itemState={}
function detail(p){
 if(!p)return empty()
 if(itemState.id!==p.id)itemState={id:p.id,choice:{},index:0,bad:new Set()}
 const s=itemState,category=esc(t(cats[p.category])),link='https://weidian.com/item.html?itemID='+p.id
 const [groups,gallery]=s.data||[[],[]]
 const inspected=[...new Set([...qcPics(p),...p.refs.filter(u=>u.startsWith('/history/'))])]
 const pictures=[...new Set([photo(p),...p.refs,...gallery,...inspected])].filter(u=>!s.bad.has(u))
 s.photos=pictures
 const active=s.preview||pictures[s.index]||photo(p)
 const ext=(url,name)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(name)+'</a>'
 const thumb=(url,i)=>'<button data-shot="'+i+'" aria-pressed="'+(url===active)+'">'+image(url,rawTitle(p)+' '+(i+1))+'</button>'
 const variants=groups.map(([name,list],i)=>{
  const key=/size|尺码|taille|talla|码数|尺寸/i.test(name)?'Size':'Style'
  const value=x=>esc(optionText(x,lang,dict,t))
  return '<div class="pdGroup"><b>'+t(key)+'</b> '+(s.choice[i]!=null?value(list[s.choice[i]][0]):'')+'<div>'+list.map(([x,u],j)=>'<button data-pick="'+i+':'+j+'" title="'+value(x)+'" aria-pressed="'+(s.choice[i]===j)+'">'+(u&&!s.bad.has(u)?image(u,optionText(x,lang,dict,t)):value(x))+'</button>').join('')+'</div></div>'
 }).join('')
 const strip=pictures.length>1?'<div class="pdStrip"><button data-turn="-1" aria-label="'+t('Previous photo')+'">‹</button><div>'+pictures.map(thumb).join('')+'</div><button data-turn="1" aria-label="'+t('Next photo')+'">›</button></div><center>'+(s.preview?t('Style'):(s.index+1)+' / '+pictures.length)+'</center>':''
 const grid=a=>'<div class="pdPhotos">'+a.map(u=>'<button data-zoom="'+esc(u)+'">'+image(u,rawTitle(p))+'</button>').join('')+'</div>'
 return `<section class="pd">
 <div class="pdTrail"><a href="#all">${t('Spreadsheet')}</a> / <a href="#cat/${p.category}">${category}</a></div>
 <div class="pdColumns"><div><div class="pdFrame"><h1>${title(p)}</h1><button class="pdMain" data-zoom="${esc(active)}">${image(active,rawTitle(p))}</button></div>${strip}</div>
 <div class="pdInfo"><strong class="pdTag">${category}</strong>
 <div>${t('Weidian item')} <b>${p.id}</b></div>
 <div class="pdPrice">${money(p)}</div>
 <a class="pdBuy" href="${buy(p)}" rel="sponsored noopener" target="_blank">${t('Buy on LoveGoBuy')}</a>
 <div class="pdPair"><button data-agents aria-expanded="${!!s.open}">${t('Other purchasing platforms')}</button><button data-copy="${link}">${t('Copy product link')}</button></div>
 <div class="pdPair" id="pdAgents" ${s.open?'':'hidden'}>${partners.map(([n,u])=>ext(u.replaceAll('{productId}',p.id),n)).join('')}</div>
 <input class="pdFallback" hidden readonly value="${link}" aria-label="${t('Copy product link')}">
 ${variants||'<p>'+t('Check options on LoveGoBuy.')+'</p>'}
 <div class="pdFoot"><div class="pdActions"><button data-save="${p.id}">${icon('heart')} ${t(saved.includes(p.id)?'Saved':'Save')}</button>${compare(p)}</div>
 <p>${t('Catalog price')} · Findspreadsheet · ${t('Shipping not included')}. ${t('Confirm the selected variant, availability and total on LoveGoBuy.')}</p>
 <div class="pdSources">${ext('https://findspreadsheet.com'+p.path,t('Original Findspreadsheet listing'))}${ext(link,t('Open Weidian listing'))}</div></div></div></div>
 <h2>${t('Product photos')}</h2>${grid(pictures.filter(u=>!inspected.includes(u)))}
 ${inspected.length?'<h2>'+t('QC Photos')+'</h2>'+grid(inspected):''}</section>`
}
const sku=import.meta.glob('./data/sku/*.json',{eager:true,import:'default'})
function options(p){return sku['./data/sku/'+p.id+'.json']?.groups.map(g=>'<p><b>'+esc(t(g.name))+'</b> '+g.options.map(x=>esc(t(x.label))).join(', ')+'</p>').join('')||''}
function comparison(){let a=comp.map(id=>byId[id]);if(!a.length)return empty();return row('Compare items')+'<div class="comparison"><table class="'+(a.length===3?'three':'')+'">'+[['Product',p=>'<a href="'+path(p)+'">'+image(photo(p),rawTitle(p))+'<br>'+title(p)+'</a>'],['Price',money],['Weidian ID',p=>p.id],['Category',p=>t(cats[p.category])],['Views',p=>p.views.toLocaleString(lang)],['Options',p=>options(p)||'—'],['QC Photos',p=>qc[p.id]?'<a class="textlink" href="'+path(p)+'">'+t('View product')+'</a>':'—'],['',p=>'<button class="textlink" data-compare="'+p.id+'">'+t('Remove')+'</button>']].map(([k,fn])=>'<tr><th>'+t(k)+'</th>'+a.map(p=>'<td>'+fn(p)+'</td>').join('')+'</tr>').join('')+'</table></div><p class="muted">— '+t('Shipping not included')+'</p><a href="#all" class="textlink">'+t('Browse all finds')+'</a>'}
function listing(){
 const key=qcId(arg)||arg.toLowerCase().trim()
 let name={top:'Top 100 Finds',new:'New Arrivals',quality:'With QC',qc:'QC Photos',cat:shortcuts[arg]||cats[arg],brand:arg,search:'Search',saved:'My List',image:'Image Search'}[page]||'Spreadsheet'
 let a=page==='saved'?saved.map(id=>byId[id]):page==='top'?popular.slice(0,100):page==='new'?latest:page==='image'?pics:page==='brand'?rows.filter(p=>p.brands?.includes(arg)):page==='cat'?rows.filter(p=>Object.hasOwn(shortcuts,arg)?department(p)===arg:arg==='fitness'?/fitness|compression|training shirt|yoga|quick.dry/i.test(p.name):p.category===arg):['qc','quality'].includes(page)?popular.filter(p=>qc[p.id]):page==='search'?rows.filter(p=>matches(p,key)):rows
 if(page==='search'&&!sort&&key)a.sort((x,y)=>Number(y.name.toLowerCase().includes(key))-Number(x.name.toLowerCase().includes(key)))
 if(page==='all'&&!sort){const buckets=[[],[],[],[],[]];for(const p of a)buckets[({sneakers:0,tops:1,watches:2,outerwear:3})[department(p)]??4].push(p);a=[];for(let i=0;i<9;i++)for(const bucket of buckets.slice(0,4))a.push(...bucket.splice(0,1));a.push(...buckets.flat())}
 if(sort)a=[...a].sort({asc:(a,b)=>marketPrice(a)-marketPrice(b),desc:(a,b)=>marketPrice(b)-marketPrice(a),views:(a,b)=>b.views-a.views,date:(a,b)=>b.date-a.date}[sort])
 const up=page==='image'?'<label class="upload">'+(imageUrl?image(imageUrl):icon('camera'))+'<h3>'+t('Search by image')+'</h3><p>'+t('Paste an image (Ctrl+V) or drag it here')+' · '+t('Photos stay on this device.')+'</p><input id="upload" type="file" accept="image/*"/></label><p role="status">'+t(imageStatus)+'</p>':''
 return row(name)+up+(page==='image'&&!a.length?'':'<div class="tools"><strong>'+a.length.toLocaleString()+' '+t(a.length===1?'Product':'Products')+'</strong><select id="sort" aria-label="'+t('Sort')+'" >'+[['','Default order'],['views','Most viewed'],['date','Latest'],['asc','Price: low to high'],['desc','Price: high to low']].map(([v,n])=>'<option value="'+v+'" '+(sort===v?'selected':'')+'>'+t(n)+'</option>').join('')+'</select><a href="#all">'+t('All products')+'</a><a href="#top">'+t('Top')+' 100</a><a href="#new">'+t('New Arrivals')+'</a><a href="#image">'+t('Image Search')+'</a></div>'+(page==='top'?'<p class="muted">Top 100 · Findspreadsheet · '+t('Views')+'</p>':'')+(a.length?grid(a.slice(0,limit),page==='top'&&!sort,page==='qc'):empty())+(a.length>limit?'<div class="center"><button class="outline" id="more">'+t('Load more')+'</button></div>':''))
}
function dock(){
 $('#count').textContent=saved.length
 $('#dock').hidden=!comp.length||page==='compare'
 $('#dock').innerHTML='<a href="#compare">'+icon('arrow-left-right')+' '+t('Compare')+' ('+comp.length+'/3)</a><button id="clear">'+t('Clear')+'</button>'
 icons()
}
async function loadSpecs(){
 const s=itemState
 if(s.data||s.busy)return
 s.busy=true
 try{
  s.data=(await packed('/specs/'+Number(s.id)%128))[s.id]
  if(itemState===s&&page==='product'&&arg===s.id)render()
 }catch{s.busy=false}
}
function showPicture(n){
 const s=itemState
 s.index=(n+s.photos.length)%s.photos.length;s.preview=''
 const u=s.photos[s.index],main=$('.pdMain')
 main.dataset.zoom=u;main.querySelector('img').src=u
 for(const b of $$('[data-shot]'))b.setAttribute('aria-pressed',Number(b.dataset.shot)===s.index)
 const el=$('[data-shot="'+s.index+'"]')
 if(el){el.parentElement.scrollLeft=el.offsetLeft-el.parentElement.clientWidth/2+el.clientWidth/2;$('.pd center').textContent=(s.index+1)+' / '+s.photos.length}
}
content.addEventListener('error',e=>{
 const img=e.target
 if(!img.matches('.pd img')||!img.isConnected)return
 const u=img.getAttribute('src'),s=itemState
 if(u===photo(byId[s.id])||s.bad.has(u)||img.dataset.recovering)return
 s.bad.add(u)
 if(s.preview===u)s.preview=''
 if(s.photos.includes(u))s.index=0
 if(!s.pending)s.pending=requestAnimationFrame(()=>{s.pending=0;if(s===itemState&&page==='product')render()})
},true)
content.addEventListener('click',async e=>{
 const b=e.target.closest('.pd button')
 if(!b)return
 const {turn,shot,pick,agents,copy}=b.dataset,s=itemState
 if(turn||shot!=null)showPicture(turn?s.index+Number(turn):Number(shot))
 if(pick){
  const [i,j]=pick.split(':').map(Number)
  s.choice[i]=j
  const u=s.data[0][i][1][j][1]
  if(u&&!s.bad.has(u)){s.preview=u;if(s.photos.includes(u)){s.index=s.photos.indexOf(u);s.preview=''}}
  const offset=b.parentElement.scrollTop
  render()
  const next=$('[data-pick="'+pick+'"]')
  next.parentElement.scrollTop=offset;next.focus({preventScroll:true})
 }
 if(agents!=null){s.open=!s.open;$('#pdAgents').hidden=!s.open;b.setAttribute('aria-expanded',s.open)}
 if(copy){
  try{await navigator.clipboard.writeText(copy);note(t('Weidian link copied.'))}
  catch{const el=$('.pdFallback');if(el){el.hidden=false;el.select();if(document.execCommand('copy')){el.hidden=true;note(t('Weidian link copied.'))}}}
 }
})
function render(){
 const isHome=page==='home'
 if(minimal)$('#aboutList').hidden=!isHome;$('#hero').hidden=!isHome;$('#categories').hidden=!isHome&&page!=='all'
 $(isHome?'#searchSlot':'#mini').append(form)
 $('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')
 $$('nav a').forEach(a=>a.classList.toggle('on',(!location.hash&&!a.hash&&a.pathname===location.pathname)||a.hash==='#'+page||a.hash==='#'+page+'/'+arg))
 field.value=page==='search'?arg:''
 let article=articles.find(a=>a.slug===arg)
 content.innerHTML=isHome?home():editorial&&page==='look'?lookPage(Number(arg)):page==='product'?detail(byId[arg]):page==='compare'?comparison():page==='brands'?row('Brands')+(minimal?brandPanel():brands()):page==='guide'?row('How to Buy')+'<section id="steps">'+guide()+'</section>'+(minimal?'':row('Shopping guides')+learn()):page==='faq'?row('FAQ')+faq():page==='articles'?row(minimal?'Shopping articles':'Shopping guides')+learn():page==='read'&&article?'<div class="article"><a class="textlink" href="#articles">'+t('Shopping guides')+'</a>'+row(article.title)+'<p>'+t(article.summary)+'</p><h3>'+t(article.first)+'</h3><p>'+t(article.a)+'</p><h3>'+t(article.second)+'</h3><p>'+t(article.b)+'</p><a class="textlink" href="#all">'+t('Browse all finds')+'</a></div>':listing()
 if(page==="product"&&byId[arg])loadSpecs()
 if(browse&&isHome)syncFilters();if($('#options'))$('#options').innerHTML=options(byId[arg])
 if(minimal&&$('#market')) setupMarket()
 dock()
}
function route(){
 let parts=(location.hash.slice(1)||document.body.dataset.route||'home').split('/');page=parts.shift()||'home'
 try{arg=decodeURIComponent(parts.join('/'))}catch{arg=''}
 const view=returnedView()
 limit=view.limit;sort=view.sort;render()
 window.scrollTo({top:view.y,left:0,behavior:'instant'})
}
async function locale(){
 const sel=lang,job=++localeJob
 let d={}
 try{
  if(sel!=='en'){
   d=await packed('/locales/'+sel)
   if(!d.productTitles)throw Error(sel)
  }
 }catch{
  if(job!==localeJob)return false
  lang=document.documentElement.lang||'en'
  store('lang',lang);note(t('Language unavailable'));if(page)return false
  lang='en';d={}
 }
 if(job!==localeJob)return false
 dict=d
 for(const p of rows)p.translated=(rawTitle(p)+' '+t(cats[p.category]||'')).toLowerCase()
 if($('#looklink span'))$('#looklink span').textContent=lang==='zh-Hans'?'查看搭配':'Shop the look';document.documentElement.lang=lang
 for(let [el,node,s] of texts)if(node.nodeType===3)node.textContent=t(s)
 $('#locale span').textContent=lang.split('-')[0].toUpperCase()+' / '+currency
 field.placeholder=t(window.innerWidth<761?'Search finds or ID':'Search products or paste a Weidian link')
 if(minimal){
  $('.heroText em').textContent=t('Spreadsheet')
  $('.join').dataset.short=t('Join');$('.join').setAttribute('aria-label',t('Join LoveGoBuy'))
  if(!document.body.dataset.route)document.title='LoveGoBuy '+t('Spreadsheet')+' | LoveGoBuyList'
 }
 for(const [sel,key] of [['#menu','Menu'],['#search input','Search'],['#search a','Image Search'],['#settings .close','Close'],['#light .close','Close'],['.my','My List']])$(sel)?.setAttribute('aria-label',t(key))
 $('#search a').title=t('Image Search')
 $('#locale').setAttribute('aria-label',t('Language')+' / '+t('Currency'))
 $$('.choices button').forEach(b=>{const on=b.dataset.lang===lang||b.dataset.money===currency;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))})
 return true
}
form.onsubmit=e=>{
 e.preventDefault()
 const q=field.value.trim()
 const id=qcId(q)
 const next=byId[id]?'product/'+id:q?'search/'+enc(q):'all'
 if(location.hash==='#'+next)route()
 else location.hash=next
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}})
document.addEventListener('click',e=>{if(!e.target.closest('#menu')){$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}})
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return
 const {save,compare:c,step:s,tab:v,zoom,lang:l,money:m}=b.dataset
 if(b.id==='menu')b.setAttribute('aria-expanded',String($('nav').classList.toggle('open')))
 if(b.id==='locale'){$('#settings').showModal();$$('.choices .on').forEach(x=>x.parentElement.scrollTop=x.offsetTop-x.parentElement.offsetTop-25)}
 if(b.matches('.close'))b.closest('dialog').close()
 if(zoom){$('#light img').alt=b.querySelector('img')?.alt||'Photo';$('#light img').src=zoom;$('#light').showModal()}
 if(l||m){
  const before=currency
  if(l)lang=l
  if(m)currency=m
  if(!await locale())return
  store('lang',lang);store('currency',currency)
  if(marketMemory&&before!==currency){marketMemory.mkMin='';marketMemory.mkMax=''}
  const pending=field.value
  const opened=$$('details[open]').map(el=>$$('details').indexOf(el))
  render();field.value=pending
  for(const i of opened)if($$('details')[i])$$('details')[i].open=true
  $('#settings').close()
 }
 if(s){step=Number(s);$('#steps').innerHTML=guide();if(minimal){icons();$('#steps [aria-current="step"]').focus({preventScroll:true})}}
 if(v){tab=v;$('#shelf').innerHTML=shelf();icons()}
 if(save){saved=saved.includes(save)?saved.filter(i=>i!==save):[save,...saved];store('saved',saved);if(page==='saved'||page==='product')render();else{$$('[data-save="'+save+'"]').forEach(x=>x.outerHTML=heart(byId[save]));dock()}note(saved.includes(save)?t('Saved')+' · '+t('My List'):t('Remove')+' · '+t('My List'))}
 if(c||b.id==='clear'){
 if(c&&!comp.includes(c)&&comp.length===3)return note((lang==='en'?'Compare up to three items.':t('Comparison'))+' · 3/3')
 comp=c?(comp.includes(c)?comp.filter(i=>i!==c):[...comp,c]):[];store('compare',comp)
 if(page==='compare'&&!comp.length){location.hash='all';return}if(page==='compare')render();else{$$('[data-compare]').forEach(x=>x.outerHTML=compare(byId[x.dataset.compare]));dock()}}
 if(b.id==='more'){limit+=36;render()}
})
document.onchange=e=>{if(e.target.id==='sort'){sort=e.target.value;render()}if(e.target.id==='upload'){find(e.target.files[0]);e.target.value=''}}
document.onpaste=e=>{if(page==='image'&&e.clipboardData.files[0]){e.preventDefault();find(e.clipboardData.files[0])}}
document.ondragover=e=>{if(page==='image')e.preventDefault()}
document.ondrop=e=>{if(page==='image'){e.preventDefault();find(e.dataTransfer.files[0])}}
async function find(file){
 if(!file||waiting)return
 if(!file.type.startsWith('image/')||file.size>20*1024*1024)return note(t('Choose an image')+' ≤ 20 MB')
 waiting=true;pics=[];imageStatus='Finding matches…';URL.revokeObjectURL(imageUrl);imageUrl=URL.createObjectURL(file);render()
 let w
 try{
 const img=await createImageBitmap(file),canvas=document.createElement('canvas');canvas.width=canvas.height=8
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,8,8);ctx.drawImage(img,0,0,8,8);img.close()
 const rgb=ctx.getImageData(0,0,8,8).data.filter((_,i)=>i%4!==3)
 w=new Worker('/visual-worker.js?covers=2',{type:'module'})
 const ids=await new Promise((yes,no)=>{w.onmessage=e=>e.data.matches?yes(e.data.matches):no();w.onerror=no;w.postMessage({pixels:rgb,id:1});setTimeout(no,35000)})
 pics=ids.map(i=>rows[i]);imageStatus='Closest visual matches'
 }catch{imageStatus='Try again'}finally{w?.terminate();waiting=false;if(page==='image')render()}
}
icons()
setupFinder({t,esc,icon,icons,rows:()=>rows,match:matches,qcId,rawTitle,photo,money,find,route,brandName:displayBrand})
async function init(){
 const [catalog,prices,archive]=await Promise.all(['catalog','prices','qc-preview'].map(k=>fetch('/data/'+k+'.json').then(r=>r.json())))
 qc=archive;rows=catalog;indexProductLinks(rows);guardCovers(rows);const brands={}
 for(let p of rows){byId[p.id]=p;p.usd=prices[p.id].at(-1).usd;p.text=[p.name,p.id,p.path,p.category,cats[p.category],...(p.brands||[]).map(aliasesFor)].join(' ').toLowerCase();for(let b of p.brands||[])brands[b]=(brands[b]||0)+1}
 brandNames=Object.entries(brands).sort((a,b)=>b[1]-a[1]);popular=[...rows].sort((a,b)=>b.views-a.views);latest=[...rows].sort((a,b)=>b.date-a.date)
 saved=Array.isArray(saved)?saved.filter(i=>Object.hasOwn(byId,i)):[];comp=Array.isArray(comp)?comp.filter(i=>Object.hasOwn(byId,i)).slice(0,3):[]
 await locale();rememberView(()=>({limit,sort}));window.addEventListener('hashchange',route);route()
}
init().catch(e=>{console.error(e);content.innerHTML='<p class="center">Could not open the catalog. <a class="textlink" href="/">Reload</a></p>'})

const minimal=document.body.classList.contains('minimal')
const browse=document.body.classList.contains('browse')
const editorial=document.body.classList.contains('editorial')
const capsule=['7869634108','7848421845','7869172019','7872202082','7872726038']
const styles=[
 ['street','Street layers',['7857785242','7872176344','7846963535','7872637222']],
 ['red','Red knitwear',['7869634108','7869172019','7848410801','7870481120']],
 ['blue','Off-duty skate',['7872202082','7869184121','7848421845','7872726038']]
]
function lookPage(i){
 const [img,name,ids]=styles[i]||styles[0]
 return '<section class="lookview"><img class="'+img+'" src="/looks/'+img+'.webp" alt="'+name+'"><div>'+row(name)+'<p class="muted">'+(lang==='zh-Hans'?'以下为相似搭配推荐，图片仅供穿搭参考。':'Similar pieces inspired by the photo. Exact styles and colors may differ.')+'</p>'+grid(ids.map(id=>byId[id]))+'<div class="tools">'+styles.map((s,j)=>'<a class="'+(j===i?'on':'')+'" href="#look/'+j+'">'+s[1]+'</a>').join('')+'</div></div></section>'
}
function picks(){
 return '<section class="featured">'+row(lang==='zh-Hans'?'精选单品':"Editor’s Picks",'','all')+grid(capsule.map(id=>byId[id]))+'</section>'
}
function switchStyle(i){
 $$('.covers img').forEach((img,j)=>img.classList.toggle('active',j===i))
 $$('.slides button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 $('#looklink').href='#look/'+i
 $('#looklink b').textContent='0'+(i+1)+' / 03'
}
if(editorial){
 $$('.slides button').forEach((btn,i)=>btn.addEventListener('click',()=>switchStyle(i)))
 let start
 $('#hero').addEventListener('touchstart',e=>{start=e.touches[0].clientX},{passive:true})
 $('#hero').addEventListener('touchend',e=>{
 const diff=e.changedTouches[0].clientX-start
 if(Math.abs(diff)>55)switchStyle((Number($('.slides [aria-pressed="true"]').dataset.slide)+(diff<0?1:2))%3)
 })
}

const curated='7872202082 7846963535 7872726038 7869634108 7849759365 7870774446 7869172019 7855684479 7869977660 7848421845 7866623967 7869604374 7855439856 7848410801 7872176344 7869943996'.split(' ')
const filters={cat:'',group:'featured',order:'',list:load('listview',false),count:12,random:null}
const cnLabels={'Categories':'商品分类','All finds':'全部商品','Featured':'精选推荐','Shuffle':'换一批','Grid view':'网格视图','List view':'列表视图','Sort by':'排序','Top 100':'热门排行','New in':'最新上架','With QC':'有质检图','Price ↑':'价格升序','Price ↓':'价格降序','Recommended':'推荐排序','Most viewed':'浏览量最高','Load more':'加载更多','Accessories':'配饰','Product':'商品','Views':'浏览量','Price':'价格','Compare':'对比'}
const label=s=>lang==='zh-Hans'&&cnLabels[s]||t(s)
const catMatch=(p,k)=>!k|| (k==='fitness'?/fitness|compression|training shirt|yoga|quick.dry/i.test(p.name):p.category===k)
function browseHome(){
 const options=[['featured','Featured','sparkles'],['popular','Top 100','flame'],['recent','New in','clock'],['archive','With QC','camera']]
 return '<div class="directory"><aside><h2>'+label('Categories')+'</h2>'+[['','All finds'],...Object.entries(cats)].map(([k,name])=>'<button data-filter="'+k+'">'+(k?image('/collection/'+k+'.webp'):icon('layout-grid'))+'<span>'+label(k==='accessories'?'Accessories':name)+'</span><small>'+rows.filter(p=>catMatch(p,k)).length.toLocaleString()+'</small></button>').join('')+'</aside><section class="results"><div class="toolbar"><div class="segments">'+options.map(([v,name,ic])=>'<button data-group="'+v+'">'+icon(ic)+label(name)+'</button>').join('')+'</div><div class="toolsC"><button id="mix" title="'+label('Shuffle')+'" aria-label="'+label('Shuffle')+'">'+icon('shuffle')+'</button><label class="order">'+icon('sliders-horizontal')+'<select id="orderC" aria-label="'+label('Sort by')+'">'+[['','Recommended'],['low','Price ↑'],['high','Price ↓'],['views','Most viewed']].map(([v,n])=>'<option value="'+v+'" '+(v===filters.order?'selected':'')+'>'+label(n)+'</option>').join('')+'</select></label><div class="toggle">'+['layout-grid','list'].map((ic,i)=>'<button data-format="'+i+'" aria-label="'+label(i?'List view':'Grid view')+'">'+icon(ic)+'</button>').join('')+'</div></div></div><div id="matches">'+showResults()+'</div></section></div><div class="rest">'+row('QC Photos','camera','qc')+grid(popular.filter(p=>qc[p.id]).slice(6,12),false,true)+row('Brands','layers','brands')+brands(10)+row('How to Buy','book-open','guide')+'<section id="steps">'+guide()+'</section>'+row('FAQ','','faq')+faq(4)+row('Shopping guides','','articles')+learn()+'</div>'
}
function currentItems(){
 const f=filters
 const base=f.group==='popular'?popular:f.group==='recent'?latest:f.group==='archive'?popular.filter(p=>qc[p.id]):[...curated.map(i=>byId[i]),...rows.filter(p=>!curated.includes(p.id))]
 let items=base.filter(p=>catMatch(p,f.cat))
 if(f.group==='popular')items=items.slice(0,100)
 if(f.random)return f.random
 if(f.order)items.sort({low:(a,b)=>a.price-b.price,high:(a,b)=>b.price-a.price,views:(a,b)=>b.views-a.views}[f.order])
 return items
}
function showResults(){
 const a=currentItems(),f=filters,shown=a.slice(0,f.count)
 const cells=grid(shown,f.group==='popular'&&!f.random&&!f.order,f.group==='archive')
 const list='<div class="listrows">'+shown.map(p=>'<article class="flat"><a class="pic" href="'+path(p)+'">'+image(f.group==='archive'?qc[p.id].images[0].display:photo(p),rawTitle(p))+'</a><div class="flatname"><a href="'+path(p)+'">'+title(p)+'</a><small>'+label(cats[p.category])+' · '+p.id+'</small></div><span class="views">'+p.views.toLocaleString(lang)+' '+label('Views')+'</span><span class="price">'+money(p)+'</span>'+compare(p)+heart(p)+'</article>').join('')+'</div>'
 return (f.group==='popular'?'<p class="muted">'+(lang==='zh-Hans'?'按主站保存的浏览量排名':'Ranked by recorded Findspreadsheet views.')+'</p>':'')+(a.length?f.list?list:cells:empty())+(a.length>shown.length?'<div class="load"><button class="outline" id="nextC">'+label('Load more')+' · '+shown.length+' / '+a.length.toLocaleString()+'</button></div>':'')
}
function syncFilters(){
 for(const b of $$('[data-filter]'))b.setAttribute('aria-pressed',String(b.dataset.filter===filters.cat))
 for(const b of $$('[data-group]'))b.setAttribute('aria-pressed',String(b.dataset.group===filters.group))
 for(const b of $$('[data-format]'))b.setAttribute('aria-pressed',String(!!Number(b.dataset.format)===filters.list))
 $('#mix').setAttribute('aria-pressed',String(!!filters.random))
 $('#orderC').value=filters.order
}
function drawDirectory(){
 $('#matches').innerHTML=showResults()
 syncFilters();icons()
}
if(browse){
 document.addEventListener('change',e=>{if(e.target.id==='orderC'){filters.order=e.target.value;filters.count=12;filters.random=null;drawDirectory()}})
 document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!b.closest('.directory'))return
 const d=b.dataset,f=filters
 if(d.filter!==undefined||d.group){if(d.filter!==undefined)f.cat=d.filter;if(d.group)f.group=d.group;f.random=null;f.count=12;f.order=''}
 else if(d.format!==undefined){f.list=!!Number(d.format);store('listview',f.list)}
 else if(b.id==='mix'){f.order='';const arr=currentItems().slice();for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}f.random=arr;f.count=12}
 else if(b.id==='nextC')f.count+=24
 else return
 drawDirectory()
 })
}

function minimalHome(){
 const questions=[0,1,3,14,15,22].map(i=>qa[i]).map(([q,a])=>'<details><summary>'+t(q)+'</summary><p>'+t(a)+'</p></details>').join('')
 return brandPanel()+'<div class="below">'+row('How to Buy')+'<section id="steps">'+guide()+'</section><section class="homeFAQ">'+row('FAQ','','faq')+questions+'</section></div>'
}

const marketCN={'What is LoveGoBuyList?':'什么是 LoveGoBuyList？','All Brands':'全部品牌','Search brands':'搜索品牌','Search products or brands':'搜索商品或品牌','Hide filters':'隐藏筛选','Filters':'筛选','Top':'热门','Grid':'网格','Table':'列表','Featured':'推荐','Clear filters':'清空筛选','Color':'颜色','Min':'最低','Max':'最高','Buy on LoveGoBuy':'前往 LoveGoBuy 购买','Load more':'加载更多','View product':'查看商品详情','No brands found':'没有匹配的品牌'}
Object.assign(extra,marketCN)
if(minimal)extra[$('#aboutList p').textContent]='LoveGoBuyList 是一个独立的 LoveGoBuy 商品清单网站。你可以按品牌浏览微店商品、比较价格、查看已有的仓库质检照片，并收藏心仪的商品。选好后，点击商品购买按钮，前往 LoveGoBuy 选择规格并下单。'
const fractionDigits=new Map()
function marketPrice(p){
 if(currency==='USD')return Number(p.usd)
 if(!fractionDigits.has(currency))fractionDigits.set(currency,priceFormat().resolvedOptions().maximumFractionDigits)
 return Number((p.price*rates[currency]/rates.CNY).toFixed(fractionDigits.get(currency)))
}
const marketCode=p=>p.path.match(/-(\d+)\.html$/)?.[1]||p.id
function homePageSize(){
 if(matchMedia('(max-width:760px)').matches){
  if(matchMedia('(max-height:620px)').matches)return 2
  if(matchMedia('(max-height:760px)').matches)return 4
  return 6
 }
 return matchMedia('(max-width:900px)').matches?4:matchMedia('(max-width:1120px)').matches?6:8
}
function brandPanel(){
 const filter=(name,body)=>'<details><summary>'+label(name)+'</summary>'+body+'</details>'
 const select=(key,values)=>'<select id="mk'+key+'" aria-label="'+label(key)+'"><option value="">'+label('All')+'</option>'+values.map(([v,n])=>'<option value="'+esc(v)+'">'+esc(label(n))+'</option>').join('')+'</select>'
 const num=k=>'<input type="number" step="any" min="0" id="mk'+k+'" placeholder="'+label(k)+'" aria-label="'+label(k)+'">'
 const search=(id,h)=>'<input type="search" id="'+id+'" aria-label="'+label(h)+'" placeholder="'+label(h)+'">'
 return `<section id="market" aria-label="${t('Brands')}">
 <div class="mkBar"><label>${icon('search')}${search('mkSearch','Search products or brands')}</label>
 <button id="mkToggle" aria-controls="mkSide">${icon('sliders-horizontal')}<span></span></button>
 <small id="mkTotal" aria-live="polite"></small>
 <select id="mkSort" aria-label="${t('Sort')}">${['Featured','Most viewed','Latest','Price: low to high','Price: high to low'].map(n=>'<option>'+label(n)+'</option>').join('')}</select>
 <div class="mkSwitch"><button data-mode="grid" aria-pressed="true">${icon('layout-grid')}${label('Grid')}</button><button data-mode="table" aria-pressed="false">${icon('list')}${label('Table')}</button></div></div>
 <div class="mkBody"><div id="mkSide">
 <strong>${t('Brands')} (${brandNames.length})</strong>
 <div class="mkBrandHead">${search('mkFind','Search brands')}<button id="mkTop" aria-pressed="true">${label('Top')}</button><button id="mkAZ" aria-pressed="false">A–Z</button></div>
 <div id="mkBrands"></div>
 ${filter('Category',select('Category',Object.entries(cats).filter(([id])=>popular.some(p=>p.brands?.length&&p.category===id))))}
 ${filter('Color',select('Color','Black White Blue Red Green Grey Brown Pink Purple Yellow Orange Beige Navy'.split(' ').map(c=>[c,c])))}
 ${filter('Price','<div class="mkPrices">'+num('Min')+num('Max')+'</div> '+currency)}
 <button id="mkReset">${label('Clear filters')}</button></div>
 <div class="mkMain"><div id="mkCards"></div><div id="mkPaging" hidden><button id="mkBack" aria-label="${t('Previous')}" title="${t('Previous')}">←</button><span id="mkPosition" aria-live="polite"></span><button id="mkForward" aria-label="${t('Next')}" title="${t('Next')}">→</button></div><button id="mkMore" hidden>${label('Load more')}</button></div></div></section>`
}
function marketCard(p,brand){
 const url=path(p)
 return `<div class="mkCard"><a class="mkImage" href="${url}">${image(photo(p),rawTitle(p))}<span>${label('View product')}</span></a>
 <div class="mkInfo"><small><b>${esc(displayBrand(brand||p.brands[0]))}</b><span>#${esc(marketCode(p))}</span></small><a href="${url}" title="${title(p)}">${title(p)}</a></div>
 <strong>${money(p)}</strong><a class="mkBuy" href="${url}">${label('View product')} →</a></div>`
}
function setupMarket(){
 const root=$('#market'),side=$('#mkSide'),list=$('#mkBrands'),cards=$('#mkCards')
 const all=popular.filter(p=>p.brands?.length)
 const state=(marketMemory??={})
 const paged=page==='home'
 let brand=state.brand||'',az=!!state.az,limit=state.limit||12,offset=state.offset||0
 let size=paged?homePageSize():12
 const ids=['mkFind','mkSearch','mkCategory','mkColor','mkMin','mkMax']
 for(const id of ids)if(state[id])$('#'+id).value=state[id]
 $('#mkSort').selectedIndex=state.sort||0
 function remember(){
  Object.assign(state,{brand,az,limit,hide:side.hidden,sort:$('#mkSort').selectedIndex})
  for(const id of ids)state[id]=$('#'+id).value
 }
 const picks=new Map()
 for(const id of ['7847131867','7852377842','7704557262','7852336291','7855439856','7848214154','7858467909','7851000871','7686348181','7673678888','7692589427','7711151346']){
  const product=byId[id]
  if(product?.brands?.length)picks.set(product.brands[0],product)
 }
 for(const p of all)if(!p.image.startsWith("https")&&!picks.has(p.brands[0]))picks.set(p.brands[0],p)
 for(const p of all)if(!picks.has(p.brands[0]))picks.set(p.brands[0],p)
 const featured=[...new Set([...picks.values(),...all])]
 function toggle(hide){
  side.hidden=hide;state.hide=hide
  $('#mkToggle').setAttribute('aria-expanded',String(!hide))
  $('#mkToggle span').textContent=label(hide?'Filters':'Hide filters')
 }
 function brands(){
  remember()
  const key=$('#mkFind').value.trim().toLowerCase()
  const choices=brandNames.filter(([n])=>aliasesFor(n).includes(key))
  if(az)choices.sort(([a],[b])=>displayBrand(a).localeCompare(displayBrand(b),lang))
  const button=([n,count])=>'<button title="'+esc(n||label('All Brands'))+'" data-mkbrand="'+esc(n)+'" aria-pressed="'+(brand===n)+'"><span>'+esc(n?displayBrand(n):label('All Brands'))+(n&&displayBrand(n)!==n?'<em>'+esc(n)+'</em>':'')+'</span><small>'+count.toLocaleString(lang)+'</small></button>'
  list.innerHTML=button(['',all.length])+choices.map(button).join('')+(!choices.length?'<p>'+label('No brands found')+'</p>':'')
  $('#mkTop').setAttribute('aria-pressed',String(!az))
  $('#mkAZ').setAttribute('aria-pressed',String(az))
 }
 function results(){
  remember()
  const key=qcId($('#mkSearch').value)||$('#mkSearch').value.trim().toLowerCase()
  const order=$('#mkSort').selectedIndex,cat=$('#mkCategory').value,color=$('#mkColor').value
  const min=Number($('#mkMin').value),max=$('#mkMax').value===''?Infinity:Number($('#mkMax').value)
  const re=color&&new RegExp('\\b'+(color==='Grey'?'gr[ea]y':color)+'\\b','i')
  let arr=(order?all:featured).filter(p=>(!brand||p.brands.includes(brand))&&(!key||matches(p,key))&&(!cat||cat===p.category)&&(!re||re.test(p.name+' '+p.path))&&marketPrice(p)>=min&&marketPrice(p)<=max)
  if(order===2)arr.sort((a,b)=>b.date-a.date)
  if(order>=3)arr.sort((a,b)=>(order===3?1:-1)*(marketPrice(a)-marketPrice(b)))
  $('#mkTotal').textContent=(brand?displayBrand(brand)+' · ':'')+arr.length.toLocaleString(lang)+' / '+all.length.toLocaleString(lang)+' '+t('Products')
  const pages=Math.ceil(arr.length/size)
  offset=Math.max(0,Math.min(Math.floor(offset/size),pages-1))*size
  state.offset=offset
  $('#mkPaging').hidden=!paged||pages<2
  $('#mkBack').disabled=offset===0
  $('#mkForward').disabled=offset+size>=arr.length
  $('#mkPosition').textContent=(1+offset/size).toLocaleString(lang)+' / '+pages.toLocaleString(lang)
  cards.innerHTML=arr.slice(paged?offset:0,paged?offset+size:limit).map(p=>marketCard(p,brand)).join('')||'<p>'+t('No matching products')+' <button id="mkEmpty">'+label('Clear filters')+'</button></p>'
  $('#mkMore').hidden=paged||limit>=arr.length
 }
 root.oninput=e=>{
  if(e.target.id==='mkFind'){brands();list.scrollTop=0;return}
  offset=0;limit=12;results()
 }
 root.onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.id==='mkToggle')return toggle(!side.hidden)
  if(b.id==='mkAZ'||b.id==='mkTop'){az=b.id==='mkAZ';brands();list.scrollTop=0;return}
  if(b.dataset.mode){state.mode=b.dataset.mode;cards.classList.toggle('mkTable',b.dataset.mode==='table');$$('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));return}
  if(b.id==='mkBack'||b.id==='mkForward'){
   offset+=b.id==='mkBack'?-size:size
   results()
   if(cards.getBoundingClientRect().top<0)cards.scrollIntoView({block:'start'})
   return
  }
  if(b.id==='mkMore'){limit+=12;results();return}
  if(b.hasAttribute('data-mkbrand')){
   brand=b.dataset.mkbrand
   list.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
   if(matchMedia('(max-width:760px)').matches)toggle(true)
  }else if(['mkReset','mkEmpty'].includes(b.id)){
   brand='';az=false;root.querySelectorAll('input').forEach(x=>x.value='');root.querySelectorAll('select').forEach(x=>x.selectedIndex=0);brands();list.scrollTop=0
  }else return
  offset=0;limit=12;results()
 }
 let narrow=matchMedia('(max-width:760px)').matches
 root.onlayoutchange=()=>{
  const nowNarrow=matchMedia('(max-width:760px)').matches
  if(narrow!==nowNarrow){narrow=nowNarrow;state.narrow=narrow;toggle(narrow)}
  if(!paged)return
  const next=homePageSize()
  if(size!==next){size=next;results()}
 }
 toggle(state.narrow===narrow?state.hide:narrow);state.narrow=narrow;brands();results()
 if(state.mode==='table'){
  cards.classList.add('mkTable')
  $$('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.mode==='table')))
 }
}

if(minimal)window.addEventListener('resize',()=>{
 $('#market')?.onlayoutchange?.()
 field.placeholder=t(window.innerWidth<761?'Search finds or ID':'Search products or paste a Weidian link')
})

const tutorialSteps=[
 ['Find','Find a product','Search by name or paste a Weidian item ID. Try 7673417232 in the search box, or open the ASICS listing here. Tap the product photo to see its details.','找商品','搜索商品','输入商品名或微店商品编号。可以在搜索框中试试 7673417232，或点击示例商品图查看详情。'],
 ['QC','Check the listing photos','The listing shows several colors. The archived QC label shows Graphite Grey/Black in EU 42.5 from a previous inspection. Check your preferred variant, then choose Buy on LoveGoBuy.','查质检','对照商品图和历史质检图','商品图上有多个配色。历史质检标签显示的是之前验过的石墨灰黑色、欧码 42.5。确认想要的款式后，点击“前往 LoveGoBuy 购买”。'],
 ['Order','Choose options and order','On LoveGoBuy, select the color, size and quantity. Check the item price and domestic shipping. Use Buy Now for one item or Add to Cart for several, then confirm and pay.','下单','选择规格并付款','在 LoveGoBuy 选择颜色、尺码和数量，核对商品价格和中国境内运费。单件点 Buy Now，多件可先点 Add to Cart，再确认订单并付款。'],
 ['Warehouse','Check your order and ship','In Warehouse, open Free Photos to inspect your own order. If it looks right, tick the items and select Submit. Enter your address, compare routes and pay international shipping separately.','仓库','核对入库照片并寄出','在 Warehouse 打开 Free Photos，查看自己订单的实拍图。确认无误后勾选商品，点击 Submit，填写地址、比较线路，再单独支付国际运费。'],
 ['Track','Track the parcel','Open Parcel and choose Shipped. Find your tracking number and open Details to follow delivery. Confirm receipt only after the parcel arrives.','物流','跟踪包裹','打开 Parcel，选择 Shipped，查看物流单号，在 Details 中跟踪进度。收到包裹后再确认收货。']
]
Object.assign(extra,{'Shopping articles':'购物文章','View product':'查看商品详情'})
function listTutorial(){
 const zh=lang==='zh-Hans',offset=zh?3:0,p=byId['7673417232']
 const translated=lang!=='en'&&!zh
 const heading=translated?t(step===4?'Track the parcel':guides[[0,1,3,4][step]][1]):tutorialSteps[step][offset+1]
 const copy=translated?[t(guides[0][2])+' 7673417232',t(guides[1][2]),t(guides[2][2])+' '+t(guides[3][2]),t(guides[4][2])+' '+t(guides[5][2]),t('After dispatch, open User Center → Parcels and select the parcel. Use View Tracking in the parcel details. Save the tracking number and use the carrier’s updates if you need to follow a handoff.')][step]:tutorialSteps[step][offset+2]
 const tabs=tutorialSteps.map((g,i)=>'<button data-step="'+i+'" '+(step===i?'aria-current="step"':'')+'><b>'+(i+1)+'</b><span>'+t(g[offset])+'</span></button>').join('')
 const zoom=(src,caption)=>'<button class="walkZoom" data-zoom="'+esc(src)+'">'+image(src,caption)+'<span>'+esc(caption)+' ↗</span></button>'
 let visual
 if(step===0)visual='<div class="walkSample"><a class="walkQuery" href="#search/'+p.id+'">'+icon('search')+p.id+' ↗</a>'+marketCard(p)+'</div>'
 else if(step===1)visual='<a class="walkZoom" href="'+path(p)+'">'+image(photo(p),rawTitle(p))+'<span>'+esc(t('View product'))+' →</span></a>'
 else visual=zoom('/guide/'+['pay','inspect','ship'][step-2]+'.webp',zh?'LoveGoBuy 操作示例 · 点击放大':'LoveGoBuy · '+t('Open full image'))
 const action=step<=1?'<a href="'+path(p)+'">'+label('View product')+' →</a>':'<a href="'+officialGuide+'" target="_blank" rel="noopener">'+(zh?'查看官网教程':t('Official instructions'))+' ↗</a>'
 return '<div class="walkTabs">'+tabs+'</div><div class="walkBody"><div class="walkText" aria-live="polite"><h3>'+heading+'</h3><p>'+copy+'</p>'+action+'</div><div class="walkVisual">'+visual+'</div></div>'
}
