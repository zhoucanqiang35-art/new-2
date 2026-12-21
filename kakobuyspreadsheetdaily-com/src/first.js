import icons from './icons.json'
import langs from './lang.json'
import local from './local.json'
import {match} from './visual.js'
const $=s=>document.querySelector(s), get=u=>fetch(u).then(r=>r.json()),icon=k=>icons[k]||'',dlg=$('dialog'),main=$('#content'),reg='https://ikako.vip/r/wtqaa'
const cats={'':'All products',shoes:'Shoes','hoodies-sweaters':'Hoodies','t-shirts':'T-shirts',jackets:'Jackets','pants-shorts':'Pants & shorts',headwear:'Headwear',accessories:'Accessories',electronics:'Electronics',jersey:'Jerseys',ShortSets:'Short sets','other-stuff':'Other finds'}
const glyph=['layout-grid','sport-shoe','shirt','shirt','jacket','shopping-bag','cap','watch','headphones','volleyball','shirt','package']
const rates={USD:1/7.26,CNY:1,EUR:.13708,GBP:.11469,CAD:.21518,AUD:.22618,JPY:23.893,BRL:.88879}
let lang=localStorage.dailyLang||'en',cur=localStorage.dailyCur||'USD',saved=new Set(JSON.parse(localStorage.dailyFav||'[]')),dict={},titles={},items,qc,all,order,similar=[],list,limit
const zh={'Daily picks':'每日精选','QC photos':'仓库验货图','All products':'全部商品','How to buy':'购物指南','Sign up':'注册','Home':'首页','View all':'查看全部','Browse jackets':'浏览外套','Daily finds':'每日发现','Discover streetwear, sneakers and accessories in one place.':'发现街头潮服、运动鞋和时尚配饰。','Search products, brands or item ID':'搜索商品、品牌或商品编号','Search results':'搜索结果','Save':'收藏','Saved':'我的收藏','Image search':'图片搜索','Open on KakoBuy':'前往 KakoBuy 购买','More finds':'更多推荐','Load more':'加载更多','Most viewed':'最多浏览','Newest':'最新','Price ↑':'价格升序','Price ↓':'价格降序','Featured':'精选','Choose an image':'选择图片','Source order':'主站顺序','No matches':'暂无结果','FAQ':'常见问题','About this selection':'关于本期精选','Seller photos':'商品图','Estimated price, excluding shipping. Confirm the current price and options on KakoBuy.':'估算价格不含运费，实际价格与规格请在 KakoBuy 确认。','No warehouse photos available for this item.':'此款暂无仓库验货图。','Independent shopping guide. Referral links may earn us a commission.':'独立选品指南。通过推广链接购买，我们可能获得佣金。'}
const tr=k=>dict[k]||k,esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),title=x=>esc(titles[x.path]||x.title),money=x=>new Intl.NumberFormat(lang,{currency:cur,style:'currency'}).format(x.price*rates[cur]),photo=x=>x.startsWith('/')?'https://findspreadsheet.com'+x:x
const link=(key,label,more='',cl='')=>'<a href="#'+key+'" class="'+cl+'">'+tr(label)+more+'</a>'
const btn=(action,label)=>'<button data-act="'+action+'">'+label+'</button>'
const nav=[['home','Home'],['all','All products'],['qc','QC photos'],['guide','How to buy'],['faq','FAQ']]
const bar=(label,more='',ic='')=>'<div class="bar"><h2>'+icon(ic)+tr(label)+'</h2>'+more+'</div>'
const buy=x=>'https://item3.kakobuy.com/item/details?url='+encodeURIComponent('https://weidian.com/item.html?itemID='+x.id)
const fav=i=>'<button aria-label="'+tr('Save')+'" aria-pressed="'+saved.has(i)+'" class="'+(saved.has(i)?'on':'')+'" data-save="'+i+'">'+icon('heart')+'</button>'
const card=(i,warehouse=false)=>{let x=items[i],img=warehouse?qc[x.id][0]:local.images[x.path]||photo(x.image);return '<article><a href="#item='+i+'"><div class="pic"><img loading="lazy" referrerpolicy="no-referrer" src="'+esc(img)+'" alt="'+title(x)+'"></div><b>'+title(x)+'</b><strong>'+money(x)+'</strong></a>'+fav(i)+'</article>'}
const grid=(ids,wh=false)=>'<div class="grid">'+ids.map(i=>card(i,wh)).join('')+'</div>'
const block=s=>'<div class="block">'+s+'</div>',view=k=>link(k,'View all',icon('arrow-right'))
const guide=[['Find your item','Search by name, upload a photo or enter a Weidian ID. Compare the listing and available warehouse photos.','选择商品','输入商品名或微店编号，也可以上传图片。对比卖家图和已有的仓库照片。'],['Choose a variant','Open the listing on KakoBuy. Check the size chart, color and domestic shipping before placing your order.','选择规格','进入 KakoBuy 核对尺码表、颜色和中国境内运费，然后提交订单。'],['Review and ship','After arrival, inspect your own warehouse photos. Confirm the items, destination and shipping quote before sending your parcel.','验货与发货','入库后查看自己订单的验货照片，核对商品、目的地和国际运费后提交包裹。']]
const steps=()=>'<div class="steps">'+guide.map((g,i)=>'<div><strong>0'+(i+1)+'</strong><h3>'+g[lang==='zh-Hans'?2:0]+'</h3><p>'+g[lang==='zh-Hans'?3:1]+'</p></div>').join('')+'</div>'
const faq=()=> (lang==='zh-Hans'?[['每日精选如何更新？','从已有的商品快照中按日期轮换，精选商品不一定是当天上架。'],['商品价格包括运费吗？','不包括。预览使用主站商品快照和参考汇率。请在平台核实实时价格和运费。'],['为什么部分商品没有验货图？','只有找到相同微店编号的仓库图才会展示。不同批次可能有差异。'],['图片搜索如何使用？','点击相机，选择清晰的单件商品图片。浏览器会在本地查找相似图片。'],['如何下单？','打开商品，点击购买按钮，前往 KakoBuy 选择规格和付款。']]:[['How are daily picks selected?','The edit rotates each day from a saved catalog. A featured item may have been listed earlier.'],['Does the price include shipping?','No. This preview uses catalog prices and indicative exchange rates. Check the latest item price and shipping costs on KakoBuy.'],['Why are QC photos missing on some items?','Only warehouse images matched to the same Weidian ID appear here. Colors, sizes and batches can vary.'],['How do I search with a photo?','Tap the camera and select a clear photo of a single item. Images are compared in your browser and do not leave your device.'],['Where do I place my order?','Choose an item and follow its KakoBuy link to select a variant and pay. This independent guide does not process payments.']]).map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')
function home(){
 const pool=order.filter(i=>local.images[items[i].path]),offset=((Math.floor((Date.now()+28800000)/86400000)-20807)%8+8)%8
 let picks=[...new Set([...pool.slice(0,6),...pool.slice(6+offset*6),...pool])].slice(0,12)
 return bar('Daily picks',view('all'),'flame')+grid(picks)+block(bar('QC photos',view('qc'),'scan-search')+grid(all.filter(i=>qc[items[i].id]).slice(0,6),true))+block(bar('How to buy',link('guide','How to buy',icon('arrow-right')))+steps())+block(bar('FAQ')+faq())
}
function gallery(urls){return '<div class="pic"><img referrerpolicy="no-referrer" alt="Product" src="'+esc(urls[0])+'"></div><div class="row">'+urls.map(url=>'<button data-pic><img alt="Photo" referrerpolicy="no-referrer" src="'+esc(url)+'"></button>').join('')+'</div>'}
function detail(i){let x=items[i],pics=[local.images[x.path]||photo(x.image),...x.gallery.map(photo).filter(y=>y!==photo(x.image))],images=qc[x.id]
return '<div class="detail"><div>'+gallery(pics)+'</div><div>'+link('cat='+x.category,cats[x.category],icon('chevron-right'))+'<h2>'+title(x)+'</h2><p>Weidian ID · '+x.id+'</p><strong>'+money(x)+'</strong><p>'+tr('Estimated price, excluding shipping. Confirm the current price and options on KakoBuy.')+'</p><a target="_blank" rel="noopener sponsored" class="red" href="'+buy(x)+'">'+tr('Open on KakoBuy')+icon('arrow-up-right')+'</a><div class="bar">'+link('guide','How to buy',icon('book-open'))+btn('fav:'+i,icon('heart')+tr(saved.has(i)?'Saved':'Save'))+'</div>'+block('<h3>'+tr('QC photos')+'</h3>'+(images?'<br>'+gallery(images):'<p>'+tr('No warehouse photos available for this item.')+'</p>'))+'</div></div>'+block(bar('More finds',view('cat='+x.category))+grid(order.filter(j=>j!==i&&items[j].category===x.category).slice(0,6)))}
function draw(){let [key,val,sort]=(location.hash.slice(1)||'home').split('='),cat=key==='cat'?val:'',q=key==='q'?decodeURIComponent(val||''):'',isHome=key==='home'
$('#nav').innerHTML=nav.map(([k,v])=>link(k,v,'',key===k||k==='all'&&cat?'on':'')).join('')
$('#hero').hidden=!isHome;$('#strip').innerHTML=Object.entries(cats).map(([k,v],i)=>'<a href="#'+(k?'cat='+k:'all')+'" class="'+(cat===k?'active':'')+'">'+icon(glyph[i])+tr(v)+'</a>').join('')
$('#strip .active')?.scrollIntoView({block:'nearest',inline:'nearest'})
if(isHome)main.innerHTML=home()
else if(key==='item'&&items[val])main.innerHTML=detail(+val)
else if(key==='faq')main.innerHTML=bar('FAQ')+faq()
else if(key==='guide')main.innerHTML=bar('How to buy')+steps()+block('<a class="red" target="_blank" rel="noopener sponsored" href="'+reg+'">'+tr('Sign up')+icon('arrow-up-right')+'</a>')+block(bar('FAQ')+faq())
else{
let heading=({saved:'Saved',qc:'QC photos',q:'Search results',image:'Image search'})[key]||cats[cat]||'All products'
list=key==='image'?similar:key==='saved'?[...saved]:key==='qc'?all.filter(i=>qc[items[i].id]):order.filter(i=>{let x=items[i];return (!cat||x.category===cat)&&(!q||q.toLowerCase().split(/\s+/).every(t=>(x.id+' '+x.title+' '+title(x)+' '+x.category).toLowerCase().includes(t)))})
let cmp=[null,(a,b)=>a-b,(a,b)=>items[b].date-items[a].date,(a,b)=>items[b].views-items[a].views,(a,b)=>items[a].price-items[b].price,(a,b)=>items[b].price-items[a].price][sort]
if(cmp)list.sort(cmp)
limit=36
main.innerHTML=bar(heading,'<select aria-label="Sort">'+['Featured','Source order','Newest','Most viewed','Price ↑','Price ↓'].map((v,i)=>'<option value="'+i+'" '+(+sort===i?'selected':'')+'>'+tr(v)+'</option>').join('')+'</select>')+'<div class="row"><form style="border:1px solid #eee;flex:1;margin:3px 2px 15px"><button type="button" data-act="image" aria-label="Image search">'+icon('camera')+'</button><input aria-label="Search" placeholder="'+tr('Search products, brands or item ID')+'" value="'+esc(q)+'"><button class="red">'+icon('search')+'</button></form>'+list.length+'</div><div id="results"></div>'
renderList()
}
scrollTo(0,0)}
function renderList(){$('#results').innerHTML=list.length?grid(list.slice(0,limit),location.hash.startsWith('#qc'))+(list.length>limit?'<button class="outline" data-act="more">'+tr('Load more')+'</button>':''):bar('No matches',view('all'))}
function popup(title,html){$('#panel').innerHTML='<h3>'+tr(title)+'</h3>'+html;dlg.showModal()}
document.addEventListener('submit',e=>{e.preventDefault();let term=e.target.querySelector('input').value.trim();location.hash=term?'q='+encodeURIComponent(term):'all'})
document.addEventListener('click',e=>{
let t=e.target.closest('a,button');if(!t)return
if(t.matches('a,#close'))dlg.close()
let d=t.dataset,k=d.act||''
if(d.pic!==undefined)t.parentNode.previousElementSibling.firstChild.src=t.firstChild.src
if(d.save!==undefined||k.startsWith('fav:')){let i=Number(d.save??k.slice(4));saved.has(i)?saved.delete(i):saved.add(i);localStorage.dailyFav=JSON.stringify([...saved]);if(location.hash.startsWith('#saved')||!d.save)draw();else t.outerHTML=fav(i)}
if(k==='more'){limit+=36;renderList()}
if(k==='menu')popup('KakoBuy','<div>'+[...nav,['saved','Saved']].map(([a,b])=>'<a style="padding:12px" href="#'+a+'">'+tr(b)+'</a>').join('')+'</div>')
if(k==='lang'||k==='cur')popup(k==='lang'?'Language':'Currency','<div>'+(k==='lang'?langs:Object.keys(rates).map(v=>[v,v])).map(([v,name])=>btn(k+':'+v,name)).join('')+'</div>')
if(/^(lang|cur):/.test(k)){localStorage[k.startsWith('lang')?'dailyLang':'dailyCur']=k.split(':')[1];location.reload()}
if(k==='image'||t.id==='lens')popup('Image search','<label>'+icon('camera')+' '+tr('Choose an image')+'<input type="file" accept="image/*"></label>')
})
document.addEventListener('change',async e=>{let t=e.target;if(t.tagName==='SELECT'){let [a,b]=location.hash.split('=');location.hash=a+'='+(b||'')+'='+t.value}
if(t.files?.length){$('#panel').textContent='…';try{similar=(await match(t.files[0],items)).map(x=>items.indexOf(x));dlg.close();location.hash='image';draw()}catch{$('#panel').textContent='Please try a different image.'}}})
document.addEventListener('error',e=>{let img=e.target;if(img.tagName==='IMG'&&!img.dataset.failed){img.dataset.failed='1';let x=items?.[img.closest('a')?.hash.split('=')[1]];if(x&&x.gallery[1])img.src=photo(x.gallery[1]);else img.style.cssText='position:static;width:90%;height:auto;color:#777'}},true)
async function start(){
let [catalog,warehouse]=await Promise.all([get('/catalog-data.json'),get('/data/warehouse.json')]);items=catalog.items;qc=warehouse;all=items.map((_,i)=>i);order=[...new Set([...local.order.filter(i=>local.images[items[i].path]),...all])]
if(lang!=='en'){let [a,b,c]=await Promise.all(['languages','page-i18n','catalog-i18n'].map(k=>get('/data/'+k+'/'+lang+'.json')));dict={...a,...b,...(lang==='zh-Hans'?zh:{})};titles=c.titles;document.documentElement.lang=lang}
$('#tools').innerHTML=link('saved','',icon('heart'))+btn('lang',icon('globe')+(lang==='zh-Hans'?'中文':lang.toUpperCase())+icon('chevron-down'))+btn('cur',cur+icon('chevron-down'))+'<a target="_blank" rel="noopener sponsored" class="red" href="'+reg+'">'+tr('Sign up')+'</a><button id="menu" data-act="menu" aria-label="Menu">'+icon('menu')+'</button>'
$('#tools a').setAttribute('aria-label',tr('Saved'))
$('#lens').innerHTML=icon('camera');$('#submit').innerHTML=icon('search');$('#tag').textContent=tr('Discover streetwear, sneakers and accessories in one place.');$('#query').placeholder=tr('Search products, brands or item ID');$('#look').innerHTML=tr('Browse jackets')+icon('arrow-up-right');$('#eyebrow').textContent=tr('Daily finds')+'  /  '+new Intl.DateTimeFormat(lang,{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Shanghai'}).format(new Date());$('#info').textContent=tr('Independent shopping guide. Referral links may earn us a commission.');window.onhashchange=draw;draw()}
start().catch(e=>{main.textContent='Unable to load the catalog. Please refresh.';console.error(e)})
$('#next').onclick=()=>{let el=$('#strip');el.scrollTo({left:el.scrollLeft+el.clientWidth>=el.scrollWidth-3?0:el.scrollLeft+el.clientWidth*.72,behavior:'smooth'})}
$('#strip').onscroll=()=>{let el=$('#strip');$('#next').textContent=el.scrollLeft+el.clientWidth>=el.scrollWidth-3?'‹':'›'}
