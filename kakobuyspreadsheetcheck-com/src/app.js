const $=id=>document.getElementById(id),svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>',heart=svg("M12 21 3 12C-3 4 7 0 12 7C17 0 27 4 21 12Z")
$('favs').innerHTML=heart;$('lens').innerHTML=svg("M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6")
let labels=['All','Shoes','Hoodies','T-Shirts','Jackets','Pants & Shorts','Accessories','Headwear','Electronics','Jerseys','Sets','Other'],cats=['','shoes','hoodies-sweaters','t-shirts','jackets','pants-shorts','accessories','headwear','electronics','jersey','ShortSets','other-stuff']
const studio=document.documentElement.classList.contains('studio')
const outfit=studio?{name:'Blue Hour',edit:'Streetwear',file:'edit.png',points:[[65,8],[81,27],[50,62],[78,76]],items:[['8932','LA Cap','Royal blue'],['6237','Down Jacket','Periwinkle / Black'],['8431','Jeans','Light denim'],['4089','Air Jordan 4','White / Red']]}:{name:'Soft Light',edit:'City essentials',file:'linen.png',points:[[79,29],[84,51],[62,72],[49,76]],items:[['7288','Cable Knit','Ivory'],['7775','Crossbody','Cream'],['8649','Trousers','Sand'],['4161','Low Tops','White / Tan']]}
const page=document.documentElement.dataset.page||'home', params=new URLSearchParams(location.search)
if(page==='product'&&location.pathname.startsWith('/products/'))params.set('id',location.pathname.split('/')[2])
const isHome=page==='home',catalog=['home','spreadsheet','qc-photos','search','saved'].includes(page)
const urlbase=()=>location.pathname+location.search
const currencies=['USD','EUR','GBP','CNY']
if(currencies.includes(localStorage.kakoCurrency))$('currency').value=localStorage.kakoCurrency
function setCurrency(code){$('currency').value=code;localStorage.kakoCurrency=code;$('moneyLink').textContent=code;paint();preferences();if(page==="how-to-buy")helpPages()}
$('moneyLink').textContent=$('currency').value
const styles=outfit.items
let selected=new Set(styles.map(item=>item[0]))
function prepare(){
 $('reveal').onclick=()=>{
  const box=$('setPanel');box.hidden=!box.hidden
  $('reveal').setAttribute('aria-expanded',String(!box.hidden))
  if(!box.hidden)box.scrollIntoView({block:'nearest'})
 }

}
function look(){
 let rows=styles.map(([id,t,c])=>({...data.find(x=>x.n===id),title:esc(dict[t]||t),color:esc(c.split(' / ').map(v=>dict[v]||v).join(' / '))}))
 $('pieces').innerHTML=rows.map(x=>'<div class="piece"><input type="checkbox" aria-label="'+x.title+'" onchange="pick(this.value)" value="'+x.n+'" '+(selected.has(x.n)?'checked':'')+'><a href="'+detailURL(x.id)+(mode==="qc"?"?qc=1":"")+'">'+photo(x)+'<span>'+x.title+'<small>'+x.color+'</small></span><b>'+money(x)+'</b></a></div>').join('')
 let picks=rows.filter(x=>selected.has(x.n)),len=picks.length,done=len&&picks.every(x=>saved.includes(x.n))
 $('selected').textContent=t('Estimated total')+' ('+len+')'
 $('total').textContent=money(picks.reduce((a,x)=>({u:a.u+x.u,cn:a.cn+x.cn}),{u:0,cn:0}))
 $('toggle').textContent=t(len===4?'Clear all':'Select all')
 $('keep').disabled=!len
 $('keep').innerHTML=heart+esc(t(done?'Saved finds':len===4?'Save this look':len?'Save selection':'Choose items'))
 $('keep').onclick=()=>{if(done){location.assign('/saved/');return}saved=[...new Set([...saved,...selected])];localStorage.checkSaved=JSON.stringify(saved);paint()}
}
function pick(id){if(selected.has(id))selected.delete(id);else selected.add(id);look()}
$('toggle').onclick=()=>{selected=new Set(selected.size===4?[]:styles.map(a=>a[0]));look()}
$('category').innerHTML=labels.map((l,i)=>'<option>'+(i?l:'All categories')+'</option>').join('')
$('category').onchange=()=>choose($('category').selectedIndex)
let onlyVerified=false
function filterBy(m){if(page==='qc-photos'&&m==='qc'){onlyVerified=!onlyVerified;limit=initialLimit;paint();return}if(page==='saved'||page==='qc-photos'){location.assign('/spreadsheet/#'+m);return}mode=mode===m?'':m;m=mode;limit=initialLimit;previous=m?'#'+m:'#products';history.replaceState(null,'',previous);paint()}
const initialLimit=studio?28:24;let data=[],saved=JSON.parse(localStorage.checkSaved||'[]'),cat=0,mode='',q='',limit=initialLimit,gallery
const money=x=>new Intl.NumberFormat(locale,{style:'currency',currency:currency.value,currencyDisplay:'narrowSymbol'}).format(currency.value==='USD'?x.u:x.cn*({EUR:.13675,GBP:.1139,CNY:1}[currency.value]))
const featured=studio?'1748 4070 8934 4547 8700 6237 7775 3148 7288 8324 8431 4359 6041 8932 8389 4089 4605 8108 6769 3450 7365 6470 2882 6005 1412 6297 7990 4161'.split(' '):'1748 4070 8934 4547 8700 6237 3148 7354 7775 6041 4904 3450 8324 8431 4089 8932 4359 2882 8352 4515 7860 5262 4108 8649 7288 6446 4161 7206'.split(' ')
const rank=x=>featured.includes(x.n)?featured.indexOf(x.n):x.i.startsWith('/')?featured.length:featured.length+1
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
function photo(x,i=x.i){return '<div class=photo><img loading=lazy src="'+esc(i)+'" alt="'+esc(x.t)+'" onerror="this.parentElement.textContent=t(&quot;Photo unavailable&quot;)"></div>'}
function paint(){
 if(isHome)look()
 if(!catalog)return
 if(page==='spreadsheet')drawBrands()
 if(studio)[...$('quickLinks').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(cat===i)))
 $('category').selectedIndex=cat
 $('all').classList.toggle('selected',!mode&&!cat&&!q);$('photos').classList.toggle('selected',mode==='qc');$('cheap').classList.toggle('selected',mode==='cheap')
 $('cheap').textContent=t('Under')+' '+money({u:25,cn:181.5})
 $('home').classList.toggle('on',!mode);$('qc').classList.toggle('on',mode==='qc');$('favs').classList.toggle('liked',mode==='saved')
 $('cats').innerHTML=labels.slice(1,9).map((l,j)=>'<button aria-pressed="'+(cat===j+1)+'" onclick="choose('+(cat===j+1?0:j+1)+')">'+l+'</button>').join('')
 let list=data.filter(x=>(!visualMatches||visualMatches.has(x.id))&&(!cat||x.c===cats[cat])&&(mode==='qc'?(page==='qc-photos'&&!onlyVerified||x.q.length):mode==='saved'?saved.includes(x.n):mode==='cheap'?x.u<25:true)&&(!q||x.id===q||x.n===q||q.split(/\s+/).every(w=>(x.t+' '+x.original+' '+x.c+' '+labels[cats.indexOf(x.c)]+' '+x.n).toLowerCase().includes(w))))
 let si=$('sort').selectedIndex
 list.sort((a,b)=>si===0?rank(a)-rank(b):si===1?b.n-a.n:(si===2?1:-1)*(a.u-b.u))
 if(visualMatches&&si===0)list.sort((a,b)=>visualMatches.get(a.id)-visualMatches.get(b.id))
 if(page==='qc-photos'){
  if(!onlyVerified&&si===0)list.sort((a,b)=>Number(!!b.q.length)-Number(!!a.q.length))
  qcNotice()
  $('photos').classList.toggle('selected',onlyVerified)
  $('all').classList.toggle('selected',!onlyVerified&&!cat)
 }
 $('title').textContent=visualMatches?ui(0):mode==='qc'?t('Warehouse QC'):mode==='saved'?t('Saved finds'):(q||page==='search')?t('Search results'):cat?labels[cat]:studio?(locale==='en'?'All finds':t('All products')):'KakoBuy '+t('Spreadsheet')
 $('count').textContent=list.length.toLocaleString(locale)+' '+t(list.length===1?'product':'products')
 const grid=$('grid'),key=[cat,q,mode,si].join('|')
 const offset=grid.dataset.view===key?grid.scrollLeft:0
 grid.dataset.view=key
 grid.innerHTML=list.slice(0,limit).map(x=>'<div class=card data-price-id="'+x.id+'"><a href="'+detailURL(x.id)+(mode==="qc"?"?qc=1":"")+'">'+photo(x,mode==='qc'&&x.q.length?x.q[0]:x.i)+'<h3>'+esc(x.t)+'</h3><span class=price>'+money(x)+'</span>'+(page==='qc-photos'?qcMarker(x):x.q.length?'<span class=badge>'+x.q.length+' '+esc(t('Warehouse QC'))+'</span>':'')+'</a><button aria-label="'+esc(t("Save product"))+'" aria-pressed="'+saved.includes(x.n)+'" class="heart '+(saved.includes(x.n)?'liked':'')+'" onclick="save(\''+x.n+'\')">'+heart+'</button></div>').join('')||'<div class=empty>'+(mode==='saved'&&!saved.length?t('Select a heart on a product to save it here.'):t('No matches'))+' <button onclick="reset()">'+t('View all')+'</button></div>'
 if(studio)grid.scrollLeft=offset
 $('more').hidden=list.length<=limit;observePrices()
}
function choose(i){cat=i;if(page==='spreadsheet'){let u=new URL(location);if(i)u.searchParams.set('category',cats[i]);else u.searchParams.delete('category');history.replaceState(null,'',u)}limit=initialLimit;paint();$('products').scrollIntoView()}
function save(n){saved=saved.includes(n)?saved.filter(k=>k!==n):saved.concat(n);localStorage.checkSaved=JSON.stringify(saved);paint();if($('saveBtn'))$('saveBtn').textContent=t(saved.includes(n)?'Remove from saved':'Save product')}
function reset(){if(page==='qc-photos'){if(q){location.assign('/qc-photos/');return}onlyVerified=false;cat=0;limit=initialLimit;$('sort').selectedIndex=0;paint();return}if(['saved','qc-photos','search'].includes(page)){location.assign('/spreadsheet/');return}q=mode=$('query').value='';cat=0;limit=initialLimit;$('sort').selectedIndex=0;previous='#products';history.replaceState(null,'',location.pathname+'#products');paint()}
$('sort').onchange=()=>{limit=initialLimit;paint()};currency.onchange=()=>setCurrency($('currency').value);$('more').onclick=()=>{const old=limit;limit+=initialLimit;paint()
 if(studio&&matchMedia('(max-width:700px)').matches){
  const grid=$('grid'),next=grid.children[old]
  if(next)grid.scrollLeft+=next.getBoundingClientRect().left-grid.getBoundingClientRect().left
 }}
$('query').onsearch=()=>{if(!$('query').value&&page==='search')location.assign('/search/')}
let previous='',active
const sheetBrands=['Nike','Jordan','Adidas','Louis Vuitton','Dior','Gucci','Balenciaga','Supreme','New Balance','Essentials','Stussy','ASICS']
const brandLabels='Suggested brands|推荐品牌|Empfohlene Marken|Marcas sugeridas|Marques suggérées|Marche consigliate|Marcas sugeridas|Aanbevolen merken|Polecane marki|おすすめブランド|추천 브랜드|Doporučené značky|Anbefalede mærker|Anbefalte merker|Rekommenderade märken|Ajánlott márkák|Mărci sugerate|Önerilen markalar|Rekomendasi merek|Jenama disyorkan|सुझाए गए ब्रांड|แบรนด์แนะนำ'.split('|')
const frequentLabels='Frequent searches|常搜品牌|Häufig gesucht|Búsquedas frecuentes|Recherches fréquentes|Ricerche frequenti|Buscas frequentes|Vaak gezocht|Często wyszukiwane|よく検索するブランド|자주 찾는 브랜드|Často hledané|Ofte søgt|Ofte søkt|Vanliga sökningar|Gyakori keresések|Căutări frecvente|Sık arananlar|Sering dicari|Carian kerap|अक्सर खोजे गए|ค้นหาบ่อย'.split('|')
function drawBrands(){
 const scores=JSON.parse(localStorage.kakoBrandCounts||'{}')
 const popular=[...sheetBrands].sort((a,b)=>(scores[b]||0)-(scores[a]||0)).slice(0,8)
 const current=sheetBrands.find(b=>b.toLowerCase()===q)
 if(current&&!popular.includes(current))popular[7]=current
 $('brandLabel').textContent=(scores[popular[0]]?frequentLabels:brandLabels)[Object.keys(languages).indexOf(locale)]
 const key=JSON.stringify([popular,current])
 if($('brandChoices').dataset.key===key)return
 $('brandChoices').dataset.key=key
 $('brandChoices').innerHTML=popular.map(b=>'<button type="button" aria-pressed="'+(current===b)+'">'+b+'</button>').join('')
}
if(page==='spreadsheet'){
 const field=$('query')
 function applySheet(raw){
  const url=new URL(location.href)
  if(raw)url.searchParams.set('q',raw)
  else url.searchParams.delete('q')
  history.replaceState(null,'',url)
  const brand=sheetBrands.find(b=>b.toLowerCase()===raw.toLowerCase())
  if(brand){
   const scores=JSON.parse(localStorage.kakoBrandCounts||'{}')
   scores[brand]=(scores[brand]||0)+1
   localStorage.kakoBrandCounts=JSON.stringify(scores)
  }
  route()
 }
 $('search').onsubmit=e=>{e.preventDefault();applySheet(field.value.trim())}
 $('brandChoices').onclick=e=>{const b=e.target.closest('button');if(b)applySheet(b.getAttribute('aria-pressed')==='true'?'':b.textContent)}
 field.oninput=()=>{if(!field.value&&q)applySheet('')}
}
function route(){
 if(page==='search'&&params.get('photo')==='1'){
  const match=JSON.parse(sessionStorage.getItem('visualK')||'[]')
  if(match.length)visualMatches=new Map(match.map((v,i)=>[v,i]))
  else location.replace('/spreadsheet/')
 }
 const h=location.hash.slice(1)
 if(h.startsWith('item-')){let x=data.find(v=>v.n===h.slice(5));if(x)location.replace(detailURL(x.id));return}
 previous=location.hash
 if(isHome&&['guide','faq','saved','qc'].includes(h)){location.replace('/'+({guide:'how-to-buy',faq:'faq',saved:'saved',qc:'qc-photos'}[h])+'/');return}
 mode=page==='qc-photos'?'qc':page==='saved'?'saved':['qc','cheap'].includes(h)?h:''
 let raw=['search','spreadsheet','qc-photos'].includes(page)?(new URLSearchParams(location.search).get('q')||'').trim():''
 if(page==='search'&&h==='products')raw=''
 if(page==='qc-photos'){
  $('search').action='/qc-photos/'
  $('query').onsearch=()=>{if(!$('query').value)location.assign('/qc-photos/')}
 }
 $('query').value=raw;q=raw.match(/(?:itemID=|itemID%3D)([0-9]{7,15})/i)?.[1]||raw.toLowerCase().match(/\d{9,12}/)?.[0]||raw.toLowerCase()
 cat=Math.max(0,cats.indexOf(new URLSearchParams(location.search).get('category')));limit=initialLimit;paint()
 if(isHome&&h)$('products').scrollIntoView()
}
function preferences(){
 const names={spreadsheet:'Spreadsheet','qc-photos':'Warehouse QC','how-to-buy':'How to Buy',faq:'FAQ',saved:'Saved finds',languages:'Choose language',currency:'Choose currency',search:'Search'}
 document.title=isHome?'KakoBuy Spreadsheet Check · '+t('Warehouse QC'):'KakoBuy Spreadsheet Check · '+t(names[page]||'Warehouse QC')
 $('langLink').textContent=locale==='zh-CN'?'中文':locale.toUpperCase()
 $('langLink').title=t('Choose language');$('moneyLink').title=t('Choose currency')
 document.querySelectorAll('header a[href]').forEach(a=>{if(a.pathname===location.pathname)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 $('langLink').textContent=t('Choose language')+' ↗'
 $('moneyLink').textContent=t('Choose currency')+' ↗'
 const mb=$('moneyBox');mb.firstChild.disabled=false;mb.firstChild.setAttribute('aria-label',t('Currency')+' · '+currency.value)
 mb.querySelector('b').textContent=currency.value
 mb.querySelectorAll('button[data-code]').forEach(b=>{b.removeAttribute('lang');b.setAttribute('aria-pressed',b.dataset.code===currency.value)})
 if(page==='product')renderProduct()
 if(!['languages','currency'].includes(page))return
 let lang=page==='languages',entries=lang?Object.entries(languages):currencies.map(k=>[k,k+' · '+new Intl.DisplayNames([locale],{type:'currency'}).of(k)])
 let box=$('preferences');box.hidden=false
 box.innerHTML='<h1>'+esc(t(names[page]))+'</h1><div>'+entries.map(([code,label])=>'<button aria-pressed="'+(lang?locale===code:currency.value===code)+'" value="'+code+'">'+esc(label)+'</button>').join('')+'</div><a class=btn href="/">KakoBuy Check</a>'
 box.querySelectorAll('button').forEach(b=>b.onclick=()=>lang?language(b.value):setCurrency(b.value))
}
const languages={en:'English','zh-CN':'简体中文',de:'Deutsch',es:'Español',fr:'Français',it:'Italiano',pt:'Português',nl:'Nederlands',pl:'Polski',ja:'日本語',ko:'한국어',cs:'Čeština',da:'Dansk',no:'Norsk',sv:'Svenska',hu:'Magyar',ro:'Română',tr:'Türkçe',id:'Bahasa Indonesia',ms:'Bahasa Melayu',hi:'हिन्दी',th:'ไทย'}
let locale='en',dict={},currentPic,request=0
attachCamera()
const t=k=>dict[k]||k
const find=s=>document.querySelector(s)
const footEN=find('footer').innerHTML
let langCache
function loadLang(code){
 if(code==='en')return Promise.resolve({"Spreadsheet":"Spreadsheet","Warehouse QC":"QC Photos","How to Buy":"How to Buy","FAQ":"FAQ","Search":"Search","Search products, brands or paste a link…":"Search finds or paste a link","Currency":"Currency","Saved":"Saved","Join KakoBuy":"Join KakoBuy","Language":"Language","All products":"Browse all finds","All categories":"All categories","Recommended":"Featured","Newest":"Newest","Price low to high":"Price low to high","Price high to low":"Price high to low","With QC photos":"With QC photos","Shoes":"Shoes","Hoodies":"Hoodies","T-Shirts":"T-Shirts","Jackets":"Jackets","Pants & Shorts":"Pants & Shorts","Accessories":"Accessories","Headwear":"Headwear","Electronics":"Electronics","Jerseys":"Jerseys","Matching Sets":"Matching Sets","Shorts":"Shorts","Sneakers":"Sneakers","Under":"Under","Search results":"Search results","Saved finds":"Saved finds","products":"products","product":"product","Save product":"Save product","Select a heart on a product to save it here.":"Select a heart on a product to save it here.","View all":"View all","Category median":"Category median","Sort products":"Sort products","Photo unavailable":"Photo unavailable","Product":"Product","Seller photo":"Seller photo","Warehouse photos":"Warehouse photos","No warehouse photos for this item yet.":"No warehouse photos for this item yet.","Price before shipping":"Reference price · Shipping excluded","Check color, size and item price.":"Check color, size and item price.","Buy on KakoBuy":"View on KakoBuy","Close":"Close","Previous":"Previous","Next":"Next","How to buy on KakoBuy":"How to buy on KakoBuy","Find your item":"Find your item","Choose your options":"Choose your options","Warehouse inspection":"Warehouse inspection","Arrange shipping":"Arrange shipping","Compare routes and delivery costs.":"Compare routes and delivery costs.","Frequently asked questions":"Frequently asked questions","What does QC mean?":"What does QC mean?","How do I find a specific item?":"How do I find a specific item?","Why is the checkout price different?":"Why is the checkout price different?","Where is my tracking number?":"Where is my tracking number?","Can I save items without an account?":"Can I save items without an account?","Independent shopping guide":"Independent shopping guide","Shipping not included":"Shipping not included","Estimated prices":"Estimated prices","Enter a product name, brand, ID or paste a link":"Enter a product name, brand, ID or paste a link","Product details":"Product details","Seller photos":"Seller photos","All":"All","Choose language":"Choose language","Choose currency":"Choose currency","Item type":"Item type","Shop the look":"Shop the look","Select all":"Select all","Clear all":"Clear all","Estimated total":"Estimated total","Save this look":"Save this look","Save selection":"Save selection","Choose items":"Choose items","Remove from saved":"Remove from saved","Show more":"Show more","Other":"Other","No matches":"No matches","Play":"Play","Pause":"Pause","AI styling concept":"AI styling concept","Streetwear":"Streetwear","Courtside":"Courtside","City essentials":"City essentials","Outdoor":"Outdoor","LA Cap":"LA Cap","Down Jacket":"Down Jacket","Jeans":"Jeans","Headphones":"Headphones","NY Jersey":"NY Jersey","Cable Knit":"Cable Knit","Crossbody":"Crossbody","Trousers":"Trousers","Low Tops":"Low Tops","Puffer":"Puffer","Sling Bag":"Sling Bag","Runners":"Runners","Royal blue":"Royal blue","Periwinkle":"Periwinkle","Black":"Black","Light denim":"Light denim","White":"White","Red":"Red","Silver":"Silver","Purple":"Purple","Ivory":"Ivory","Cream":"Cream","Sand":"Sand","Tan":"Tan","Teal":"Teal","Lettered Baseball Cap":"Lettered Baseball Cap","How do I check a complete look?":"How do I check a complete look?","Swipe to switch outfits. Tap + to view a product. Select pieces to see the total and save them.":"Swipe to switch outfits. Tap + to view a product. Select pieces to see the total and save them.","Are outfit images QC photos?":"Are outfit images QC photos?","No. AI images show styling ideas. Check the actual listing and warehouse photos separately.":"No. AI images show styling ideas. Check the actual listing and warehouse photos separately.","This site uses referral links.":"This site uses referral links.","Blue Hour":"Blue Hour","Court Heat":"Court Heat","Soft Light":"Soft Light","Off Grid":"Off Grid","Compare the item number with":"Compare the item number with the seller link, then read the size and color on the warehouse tag. A previous buyer may have chosen a different option from the one in your cart.","Open the listing and select":"Open the listing and select the exact color and size. A lower advertised price can apply to a different option. Check the domestic shipping charge at checkout.","Review your own order":"Review your own order when it reaches the warehouse and before you submit the international parcel.","Compare the chargeable weight":"Compare the chargeable weight shown for each route. Look for battery, liquid or size restrictions and check what tracking and compensation are included.","Photos are matched by":"Photos are matched by listing ID. Size, color and batch can vary between orders.","Seller changes,":"Seller changes, selected variants and exchange rates can affect the amount. Use the price shown at checkout.","Open your parcel record":"Open your parcel record to get its tracking number. Keep the parcel number as well as the carrier code so support can find the right shipment.","Select the heart on":"Select the heart on a product. Saved items stay in this browser until you remove them or clear site storage."})
 langCache??=fetch('/languages.bin').then(r=>{if(!r.ok)throw Error(code);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()}).catch(e=>{langCache=null;throw e})
 return langCache.then(d=>d[code])
}
function menu(box,isMoney=false){
 box.className=isMoney?'funds':'langs'
 box.innerHTML='<button type=button class=langBtn aria-expanded=false>'+svg('M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20')+'<b></b>'+svg('m6 9 6 6 6-6')+'</button><div class=langList hidden>'+(isMoney?currencies.map(c=>[c,c]):Object.entries(languages)).map(([k,l])=>'<button lang="'+k+'" data-code="'+k+'">'+l+'</button>').join('')+'</div>'
 let btn=box.firstChild,panel=box.lastChild;btn.disabled=true
 panel.id=box.id+'Menu'
 btn.setAttribute('aria-controls',panel.id)
 panel.append($(isMoney?'moneyLink':'langLink'))
 function close(){panel.hidden=true;btn.setAttribute('aria-expanded','false')}
 btn.onclick=()=>{if(!panel.hidden)return close();panel.hidden=false;btn.setAttribute('aria-expanded','true');const selected=panel.querySelector('[aria-pressed=true]')||panel.firstElementChild;selected.focus({preventScroll:true});panel.scrollTop=Math.max(0,selected.offsetTop-75);panel.style.translate='';const r=panel.getBoundingClientRect();const shift=Math.max(8-r.left,Math.min(0,document.documentElement.clientWidth-8-r.right));panel.style.translate=shift+'px 0'}
 panel.onclick=e=>{if(e.target.dataset.code){close();btn.focus({preventScroll:true});isMoney?setCurrency(e.target.dataset.code):language(e.target.dataset.code)}}
 box.onkeydown=e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();e.stopPropagation();close();btn.focus()}else if(!panel.hidden&&['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const cells=[...panel.children],i=cells.indexOf(e.target);cells[i+({ArrowDown:2,ArrowUp:-2,ArrowRight:1,ArrowLeft:-1})[e.key]]?.focus()}}
 document.addEventListener('pointerdown',e=>{if(!box.contains(e.target))close()})
 box.onfocusout=e=>{if(e.relatedTarget&&!box.contains(e.relatedTarget))close()}
 document.addEventListener('focusin',e=>{if(!box.contains(e.target))close()})
}
function localize(){
 document.documentElement.lang=locale
 document.title='KakoBuy Spreadsheet Check · '+t('Warehouse QC')
 document.querySelectorAll('.langs').forEach(box=>{
 const btn=box.firstChild;btn.disabled=false
 btn.querySelector('b').textContent=locale==='zh-CN'?'中文':locale.toUpperCase()
 btn.title=languages[locale];btn.setAttribute('aria-label',t('Language')+' · '+languages[locale])
 box.querySelectorAll('[data-code]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.code===locale)))})
 for(let [sel,k] of Object.entries({'#home':'Spreadsheet','#qc':'Warehouse QC','#guideLink':'How to Buy','#faqLink':'FAQ','.tools .btn':'Join KakoBuy','aside h2':'Shop the look','#all':'All','#photos':'With QC photos','#more':'Show more'}))find(sel).textContent=t(k)
 for(let [sel,k] of Object.entries({'#query':'Search','#lens':'Search','#currency':'Currency','#favs':'Saved','#category':'Item type','#sort':'Sort products'}))find(sel).setAttribute('aria-label',t(k))
 if(isHome){
  $('browseAll').textContent=t('All products');$('reveal').textContent=t('Shop the look')
  $('theme').textContent=t(outfit.edit)
 }
 extras()
 if(!(page==='search'&&params.has('photo')))(refreshSearchHints??=setupSearchHints($('query')))()
 labels=['All categories','Shoes','Hoodies','T-Shirts','Jackets','Pants & Shorts','Accessories','Headwear','Electronics','Jerseys','Matching Sets','Other'].map(t)
 if(studio){
  buildCategories()
 }
 $('category').innerHTML=labels.map(x=>'<option>'+esc(x)+'</option>').join('')
 ;['Recommended','Newest','Price low to high','Price high to low'].forEach((k,i)=>$('sort').options[i].textContent=t(k))
 helpPages()
 find('footer').innerHTML=locale==='en'?footEN:'<a class=brand href="/">KakoBuy <em>Check</em></a> · FindSpreadsheet · '+['Independent shopping guide','Estimated prices','Shipping not included','This site uses referral links.'].map(t).join(' · ')
}
async function language(code,first=false){
 const id=++request
 try{
 const table=await loadLang(code)
 if(id!==request)return
 if(code!=='en'&&table.names?.length!==data.length)throw Error('Catalog mismatch')
 locale=code;dict=table;data.forEach((x,i)=>{x.original??=x.t;x.t=dict.names?.[i]||x.original})
 localize()
 preferences()
 if(first){if(isHome)prepare();window.onhashchange=route;paint();route();if(page==='search'&&!q&&!visualMatches)$('query').focus()}
 else {paint()}
 if(!first)try{sessionStorage.setItem('kakoSessionLanguage',code)}catch{}
 }catch(e){console.error(e);if(first&&code!=='en')return language('en',true);if(id===request)alert(languages[code]+' · '+t('Language')+' ⚠')}
}
menu($('languageBox'));menu($('moneyBox'),true)
let initial='en'
try{const choice=sessionStorage.getItem('kakoSessionLanguage');if(Object.hasOwn(languages,choice))initial=choice}catch{}
loadLang(initial).catch(()=>{})
fetch('/db.json').then(r=>r.json()).then(d=>{data=d;rememberCatalog();initPrices();const ready=language(initial,true);if(page==="how-to-buy")schedulePriceCheck();return ready})
