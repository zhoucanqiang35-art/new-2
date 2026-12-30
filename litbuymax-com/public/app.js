import {startFeed} from './live.js'
import {converted,under,setRate} from './price.js'
import {guide,story,library14,heading14} from '/paper.js'
import {labels as groups,rules,groupName,groupTile,destination} from '/departments.js'
import {paper,mast,tile,picks,freshPool,featuredName} from '/paper.js'
import messages from '/messages.js'
import {brands,brandText} from '/brands.js'

const {cats,slugs,keys,articles,register,buy,icons:I,pages,categoryPairs,intro,steps}=await import('/config.js')
const languages={en:'English',zh:'简体中文',de:'Deutsch',fr:'Français',es:'Español',it:'Italiano',pt:'Português',nl:'Nederlands',pl:'Polski',sv:'Svenska',fi:'Suomi',da:'Dansk',no:'Norsk',ro:'Română',cs:'Čeština',hu:'Magyar',el:'Ελληνικά',tr:'Türkçe',uk:'Українська',ja:'日本語',ko:'한국어',ar:'العربية'}
const labels={
 en:["Name or ID", "Choose options", "Review order", "Payment", "Play", "Pause"],
 zh:["商品名或编号", "选择款式", "确认订单", "支付货款", "播放", "暂停"],
 de:["Name oder ID", "Optionen wählen", "Bestellung prüfen", "Artikel bezahlen", "Abspielen", "Pause"],
 fr:["Nom ou ID", "Choisir les options", "Vérifier la commande", "Payer les articles", "Lire", "Pause"],
 es:["Nombre o ID", "Elegir opciones", "Revisar el pedido", "Pagar los artículos", "Reproducir", "Pausar"],
 it:["Nome o ID", "Scegli le opzioni", "Controlla l’ordine", "Paga gli articoli", "Riproduci", "Pausa"],
 pt:["Nome ou ID", "Escolher opções", "Rever o pedido", "Pagar os artigos", "Reproduzir", "Pausar"],
 nl:["Naam of ID", "Opties kiezen", "Bestelling controleren", "Artikelen betalen", "Afspelen", "Pauzeren"],
 pl:["Nazwa lub ID", "Wybierz opcje", "Sprawdź zamówienie", "Zapłać za produkty", "Odtwórz", "Wstrzymaj"],
 sv:["Namn eller ID", "Välj alternativ", "Granska beställningen", "Betala för varorna", "Spela upp", "Pausa"],
 fi:["Nimi tai ID", "Valitse vaihtoehdot", "Tarkista tilaus", "Maksa tuotteet", "Toista", "Keskeytä"],
 da:["Navn eller ID", "Vælg muligheder", "Gennemgå ordren", "Betal for varerne", "Afspil", "Pause"],
 no:["Navn eller ID", "Velg alternativer", "Kontroller bestillingen", "Betal for varene", "Spill av", "Pause"],
 ro:["Nume sau ID", "Alege opțiunile", "Verifică comanda", "Plătește produsele", "Redă", "Pauză"],
 cs:["Název či ID", "Vyberte možnosti", "Zkontrolujte objednávku", "Zaplaťte za zboží", "Přehrát", "Pozastavit"],
 hu:["Név vagy ID", "Válassz változatot", "Ellenőrizd a rendelést", "Fizesd ki a termékeket", "Lejátszás", "Szünet"],
 el:["Όνομα ή ID", "Επιλογή χαρακτηριστικών", "Έλεγχος παραγγελίας", "Πληρωμή προϊόντων", "Αναπαραγωγή", "Παύση"],
 tr:["Ad veya ID", "Seçenekleri belirleyin", "Siparişi kontrol edin", "Ürünleri ödeyin", "Oynat", "Duraklat"],
 uk:["Назва чи ID", "Виберіть варіанти", "Перевірте замовлення", "Оплатіть товари", "Відтворити", "Пауза"],
 ja:["商品名・ID", "種類を選択", "注文内容を確認", "商品代金を支払う", "再生", "一時停止"],
 ko:["상품명 또는 ID", "옵션 선택", "주문 확인", "상품 결제", "재생", "일시정지"],
 ar:["الاسم أو الرقم", "اختيار المواصفات", "مراجعة الطلب", "دفع ثمن المنتجات", "تشغيل", "إيقاف مؤقت"]
}
const $=s=>document.querySelector(s),main=$('main'),dlg=$('dialog'),path=document.body.dataset.path,home=!path,prod=path==='product',id=document.body.dataset.id,params=new URLSearchParams(location.search),lang=Object.hasOwn(languages,localStorage.language)?localStorage.language:'en',json=u=>fetch('/'+u+'.json',{cache:u==='products'||u==='rates'?'no-cache':'default'}).then(r=>r.json()),read=k=>{try{const x=JSON.parse(localStorage[k]||'[]');return Array.isArray(x)?x:[]}catch{return []}},esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let group=path==='spreadsheet'?groups.findIndex((g,i)=>rules[i]&&g.toLowerCase()===params.get('group')):-1
let brand=path==='shop'?brands.find(b=>b.slug===params.get('brand')):null
const refs=path==='qc-photos'&&params.has('references')
let money=localStorage.money||'USD',saved=read('saved'),compare=read('compare'),photos,dist,amount=Number(params.get('max'))||0,q=params.get('q')||'',page=+params.get('page')||1,order=params.get('order')||'',only=params.has('qc'),cat=params.has('cat')?+params.get('cat'):slugs.indexOf(path),mode=params.get('view')||'grid'
const readingOnly=['faq','privacy','blog','how-to-buy'].includes(path)||path.startsWith('blog/')
const loadData=name=>json(name).catch(()=>json(name))
const [all,rates,L]=await Promise.all([readingOnly?[]:loadData('products'),loadData('rates'),loadData('lang/'+lang).catch(()=>loadData('lang/en'))]).catch(error=>{
 const reload=document.createElement('button')
 reload.className='outline'
 reload.textContent='↻ '+(lang==='zh'?'重新加载':'Reload')
 reload.onclick=()=>location.reload()
 main.prepend(reload)
 throw error
})
const t=s=>messages[lang]?.[s]||L.ui?.[s]||s,category=i=>L.cats?.[keys[i]]||cats[i],title=d=>esc(L.titles?.[d.i]||d.t),byId=new Map(all.map(d=>[d.i,d])),find=i=>byId.get(String(i)),price=d=>formatter.format(converted(d,money,rates)),url=d=>'/product/'+d.i+'/',link=(p,label)=>`<a href="/${p?p+'/':''}" class="${path===p?'active':''}">${label||(p==='request-product'&&lang!=='en'?L.stepTitles[0]:t(pages[p]))}</a>`,icon=(k,act,name,cl='')=>`<button class="round ${cl}" data-do="${act}" title="${name}" aria-label="${name}">${I(k)}</button>`
document.documentElement.lang=lang
if(L.headings?.[path]||path.startsWith('blog/')) document.title=heading14(path,L,t(pages[path]))+' | LitBuy MAX'

if(!Object.hasOwn(rates,money))money='USD'
if(!readingOnly)saved=saved.filter(i=>byId.has(i))
if(!readingOnly)compare=compare.filter(i=>byId.has(i)).slice(0,3)
if(!['sheet','grid'].includes(mode))mode='grid'
if(!Number.isInteger(cat)||cat< -1||cat>=slugs.length)cat=slugs.indexOf(path)
if(![0,10,20,30,50,100].includes(amount)||path==='under-30')amount=0
if(!['hot','new','asc','desc',''].includes(order))order=''
if(!Number.isInteger(page)||page<1)page=1
const formatter=new Intl.NumberFormat(lang,{style:'currency',currency:money,currencyDisplay:'narrowSymbol'})
const featured=featuredName(lang)
const budgetText=n=>money==='USD'?t('Under $'+n):'&lt; '+formatter.format(n*rates[money])
const weidian=new Map(all.map(d=>[String(d.w),d]))
const join=`<a class="join" rel="sponsored noopener" target="_blank" href="${register}">${t('Join LitBuy')}</a>`
$('header').innerHTML=mast(lang,t)
const prefs=$('#preferences')
prefs.innerHTML=[['lang',lang,Object.entries(languages)],['money',money,Object.keys(rates).map(c=>[c,c])]].map(([k,current,list])=>{
 const label=esc(t(k==='lang'?'Language':'Currency'))
 return `<button class="prefToggle" aria-label="${label} · ${current.toUpperCase()}" aria-controls="pick-${k}" aria-expanded="false">${k==='lang'?I('globe'):''}${current.toUpperCase()}${I('chevron-down')}</button><div id="pick-${k}" class="prefList" hidden role="group" aria-label="${label}">${list.map(([v,l])=>`<button data-do="${k}:${v}" aria-pressed="${v===current}">${l}</button>`).join('')}</div>`
}).join('')
function closePrefs(){
 for(const b of prefs.querySelectorAll('.prefToggle')){
  b.setAttribute('aria-expanded','false')
  document.getElementById(b.getAttribute('aria-controls')).hidden=true
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('.prefToggle')
 if(!b){if(!prefs.contains(e.target))closePrefs();return}
 const panel=document.getElementById(b.getAttribute('aria-controls')),open=panel.hidden
 closePrefs()
 if(open){
  b.setAttribute('aria-expanded','true')
  panel.hidden=false
  const selected=panel.querySelector('[aria-pressed=true]')
  panel.scrollTop=selected.offsetTop-panel.clientHeight/2+selected.offsetHeight/2
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){prefs.querySelector('[aria-expanded=true]')?.focus();closePrefs()}
})
prefs.addEventListener('focusout',e=>{if(e.relatedTarget&&!prefs.contains(e.relatedTarget))closePrefs()})
const drawer=$('.drawer')
function menu(open){drawer.hidden=!open;document.querySelectorAll('[data-open]').forEach(el=>el.setAttribute('aria-expanded',String(open)))}
document.addEventListener('click',e=>{if(e.target.closest('[data-open]'))menu(drawer.hidden);else if(!e.target.closest('.drawer'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})

const footGroups=[['shop','featured'],['request-product','saved','compare'],['how-to-buy','faq','blog','privacy']]
const footNav=home?footGroups.map((group,i)=>`<nav><b>${I(['shopping-bag','heart','circle-help'][i])}${[t('Spreadsheet'),t('Saved finds'),t('Buying guides')][i]}</b>${group.map(slug=>slug==="featured"?`<a href="#leaders" data-do="featured">${featured}</a>`:link(slug)).join('')}</nav>`).join(''):''
$('footer').innerHTML=`<div class="wrap">${home?footNav:`<nav>${link('shop')}${link('new')}${link('under-30')}${link('request-product')}${link('saved')}${link('compare')}${link('privacy')}</nav>`}<p>${t('Independent guide. We may earn a commission from referral links. USD estimates exclude international shipping. Confirm prices on LitBuy.')}</p></div>`
function status(){
 $('#count').textContent=saved.length||''
 document.querySelectorAll('[data-do^="save:"],[data-do^="add:"]').forEach(el=>{let [op,i]=el.dataset.do.split(':');el.classList.toggle('chosen',(op==='save'?saved:compare).includes(i));el.setAttribute('aria-pressed',String(el.classList.contains('chosen')))})
 $('#tray')?.remove()
 if(compare.length&&path!=='compare')document.body.insertAdjacentHTML('beforeend',`<div id="tray"><a href="/compare/">${I('scale')} ${t('Compare')} (${compare.length}/3)</a>${icon('x','clearCompare','Clear comparison')}</div>`)
}
function show(s){dlg.innerHTML=icon('x','close',t('Close'),'close')+s;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function search(){return `<form class="search">${I('search')}<input aria-label="${esc(t('Search'))}" type="search" value="${esc(q)}" placeholder="${t('Search products, brands or Weidian ID')}"><a aria-label="${esc(t('Image search'))}" href="/image-search/">${I('camera')}</a><button>${t('Search')}</button></form>`}
const coupons=`<a href="${register}" target="_blank" rel="sponsored">${t('Join LitBuy')}</a>`
function heart(d){return icon('heart','save:'+d.i,t('Saved finds'),'heart')}
const photo=(d,u=d.img)=>`<img src="${esc(u)}" alt="${title(d)}" loading="lazy" data-img="${d.i}" referrerpolicy="no-referrer">`
const pay=d=>`<a class="pay" rel="sponsored noopener" target="_blank" href="${buy(d.w)}">${t('Buy on LitBuy')}</a>`
function card(d,table=false,inspect=false){
 if(!table&&!inspect&&path!=='saved')return tile(d,0,price,title,lang)
 let dest=url(d)+(inspect?'?qc=1':''),img=photo(d,inspect&&(d.n||d.ref)?(photos[d.i][1][0]):d.img)
 return `<article><div class="pic"><a href="${dest}">${img}</a>${heart(d)}${!table?'<a class="fast" rel="sponsored noopener" target="_blank" href="'+buy(d.w)+'">'+I('shopping-bag')+' '+t('Buy on LitBuy')+'</a>':''}${d.n||(table&&d.ref)?`<a href="${url(d)}?qc=1" class="qc">${d.ref?L.history.reference:"QC"} · ${d.n||d.ref||0}</a>`:''}</div><div class="info"><a href="${dest}">${title(d)}</a>${table?`<small>${category(d.c)} · ${d.w}</small>`:''}</div><strong data-quote="${d.i}">${price(d)}</strong>${table?`<small>${d.ref?L.history.reference:"QC"} · ${d.n||d.ref||0}</small>${pay(d)}`:''}${icon('scale','add:'+d.i,t('Compare'),'scale')}</article>`
}
const grid=(ds,m='grid',inspect=false)=>`<div class="${m}">${ds.map(d=>card(d,m==='sheet',inspect)).join('')}</div>`
const listFAQ=n=>L.faq.slice(0,n).map(([h,a])=>`<details><summary>${esc(h)}${I('plus')}</summary><p>${esc(a)}</p></details>`).join('')
const posts=n=>`<div class="posts">${articles.slice(0,n).map((a,i)=>link('blog/'+(i+1),`<b>${t(a)}</b><p>${esc(L.posts[i][0])}</p>`)).join('')}</div>`
function searchText(s){
 if(!/weidian|litbuy\.com/i.test(s))return s
 return s.match(/(?:[?&]itemID=|\/product\/weidian\/)(\d{9,12})(?!\d)/i)?.[1]||s.match(/\b\d{9,12}\b/)?.[0]||s
}
const norm=s=>s.toLowerCase().replace(/sneakers?|trainers?/g,'shoes').replace(/air force ?1|af1/g,'air force 1').replace(/air max|am(?=\d)/g,'air max ').replace(/new balance|nb(?=\d)/g,'nb ').replace(/[^a-z0-9\p{L}]+/gu,' ').trim()
// Reuse a single index for the finder, catalogue suggestions and results.
const searchIndex=new Map()
function matchesQuery(d,words){
 if(!searchIndex.has(d.i))searchIndex.set(d.i,norm([d.i,d.w,d.t,cats[d.c],category(d.c),L.titles?.[d.i]].join(' ')))
 const text=searchIndex.get(d.i)
 return words.every(word=>text.includes(word))
}
function filter(){
 const words=norm(q).split(' ')
 let ds=all.filter(d=>(group<0||rules[group].test(d.t))&&(!brand||brand.matches(d))&&(cat<0||d.c===cat)&&(path==='qc-photos'?(refs?d.ref:d.n):!only||d.n)&&(!(amount||path==='under-30')||under(d,amount||30))&&(path!=='saved'||saved.includes(d.i))&&(!q||matchesQuery(d,words)))
 if(order==='asc'||order==='desc')ds.sort((a,b)=>(a.p-b.p)*(order==='asc'?1:-1))
 else if(order==='new'||(!order&&path==='new'))ds.sort((a,b)=>b.time-a.time)
 else if(order==='hot')ds.sort((a,b)=>b.views-a.views)
 else if(dist)ds.sort((a,b)=>dist.get(a.i)-dist.get(b.i))
 return ds
}
function categories(){

 return `<nav class="cats">${[-1,0,1,4,2,3,8,9,5,7,6,10].map(i=>`<a data-cat="${i}" class="${i===cat?'active':''}" href="/${slugs[i]||'shop'}/">${i<0?I('layout-grid')+t('All finds'):category(i)}</a>`).join('')}</nav>`
}
let resultCount=0
function render(){
 if(path==='qc-photos'&&!photos){$('#results').innerHTML=retryGallery();return}
 
 if(slugs.includes(path))$('.sub h1').textContent=cat<0?t('All finds'):category(cat)
 let ds=filter(),size=home?10:path==='spreadsheet'?80:96,total=Math.ceil(ds.length/size);page=Math.min(Math.max(page,1),total||1)
 resultCount=ds.length
 let head=(group>=0?groupName(group,lang):brand?.name||(cat>=0?category(cat):t('All finds')))+' · '+ds.length.toLocaleString(lang)
 let budget=[10,20,30,50,100]
 $('#results').innerHTML=`<div class="top"><h2>${home&&!q&&cat<0&&!amount&&!only&&!order?t('All finds')+' <small>'+ds.length.toLocaleString(lang)+'</small>':head}</h2><div class="filters">${path!=='qc-photos'?`<button aria-pressed="${only}" class="filter ${only?'selected':''}" data-do="only">${I('camera')}${t('With QC')}</button>`:''}${path!=='under-30'?`<label>${I('sliders-horizontal')}<select id="budget" aria-label="${esc(t('Price'))}"><option value="0">${t('Price')}</option>${budget.map(n=>`<option value="${n}" ${amount===n?'selected':''}>${budgetText(n)}</option>`).join('')}</select>${I('chevron-down')}</label>`:''}<label>${I('arrow-down-up')}<select id="sort" aria-label="${esc(t('Sort by'))}">${[['',dist?(lang==='en'?'Similarity':'Image search'):'Sort by'],['hot','Popular picks'],['new','New arrivals'],['asc','Price low to high'],['desc','Price high to low']].map(([v,n])=>`<option value="${v}" ${order===v?'selected':''}>${t(n)}</option>`).join('')}</select>${I('chevron-down')}</label><div class="toggle">${icon('grid-2x2','grid',t('Grid'),mode==='grid'?'on':'')}${icon('rows-3','sheet',t('Spreadsheet'),mode==='sheet'?'on':'')}</div></div></div>${cat!==slugs.indexOf(path)||group>=0||brand||q||amount||only||order||dist||!ds.length?`<div class="summary"> ${esc(q)} <button data-do="reset">${I('x')} ${brandText[lang][1]}</button></div>`:''}${ds.length?grid(ds.slice((page-1)*size,page*size),mode,path==='qc-photos'):`<div class="empty">${t(path==='saved'?'No saved items yet. Tap a heart to save a product.':'No results')} · ${link('shop')}</div>`}${total>1?`<div class="pager">${page>1?icon('chevron-left','prev',t('Previous')):''}${page} / ${total}${page<total?icon('chevron-right','next',t('Next')):''}</div>`:''}`
 status()
}
function update(reset=true){
 if(reset)page=1
 let u=new URLSearchParams()
 for(let [k,v] of Object.entries({q,group:groups[group]?.toLowerCase(),brand:brand?.slug,references:refs?'1':'',cat:cat!==slugs.indexOf(path)?String(cat):'',max:amount,order,page:page>1?page:'',qc:only?'1':'',view:mode}))if(v)u.set(k,v)
 // Keep the ranking on this history entry only. Never store the uploaded image.
 const state=uploads&&dist?{ranking:dist,label:$('#progress').textContent}:null
 history.replaceState(state,'','?'+u);render()
}


let gp
function galleries(){
 return gp??=json('photos').catch(()=>json('photos')).then(x=>photos=x).catch(()=>{gp=null;return {}})
}
const retryText={en:'Retry',zh:'重试',de:'Erneut versuchen',fr:'Réessayer',it:'Riprova',es:'Reintentar',pt:'Tentar novamente',nl:'Opnieuw proberen',pl:'Spróbuj ponownie',sv:'Försök igen',fi:'Yritä uudelleen',da:'Prøv igen',no:'Prøv igjen',ro:'Reîncearcă',cs:'Zkusit znovu',hu:'Újra',el:'Δοκιμή ξανά',tr:'Tekrar dene',uk:'Повторити',ja:'再試行',ko:'다시 시도',ar:'إعادة المحاولة'}
const retryGallery=()=>`<button class="outline" data-do="retryGallery">↻ ${retryText[lang]||retryText.en} · ${esc(t('QC photos'))}</button>`
document.addEventListener('error',async e=>{
 let im=e.target;if(!im.dataset?.img)return
 const i=im.dataset.img
 if(im.closest('.qcgroup,.archiveTabs')||path==='qc-photos'&&im.closest('.pic')){im.alt=t('QC photos');return}
 const a=((await galleries())[i]?.[0]||[]).filter(u=>u!==find(i)?.img)
 if(im.closest('.qcgroup')||im.src.includes('/inspection/')||im.closest('dialog')){im.alt='Photo unavailable';return}
 let k=Number(im.dataset.fail||0)
 if(k<a.length&&k<3){im.dataset.fail=k+1;im.src=a[k]}else im.alt='Image unavailable'
},true)
async function stylesFor(d,pics){
 const box=$('#variants')
 const langNames={en:'Style & color',zh:'款式与颜色',fr:'Modèle et couleur',de:'Stil & Farbe',es:'Estilo y color',it:'Modello e colore',pt:'Modelo e cor',nl:'Stijl en kleur',pl:'Wzór i kolor',sv:'Stil och färg',fi:'Tyyli ja väri',da:'Stil og farve',no:'Stil og farge',ro:'Stil și culoare',cs:'Styl a barva',hu:'Stílus és szín',el:'Σχέδιο και χρώμα',tr:'Stil ve renk',uk:'Стиль та колір',ja:'スタイルとカラー',ko:'스타일 및 색상',ar:'النمط واللون'}
 let real=false,rows=[]
 try{
  const chunk=await json('sku/'+(Number(d.w)%128))
  ;[real,rows]=chunk[d.w]
 }catch{}
 const original=gallery.slice()
 const mainBtn=$('.big button'),img=mainBtn.querySelector('img')
 function draw(variants,isStyle){
  box.innerHTML=`<div class="variantLabel"><b>${isStyle?(langNames[lang]||langNames.en):t('Product photos')}</b><output></output></div><div class="variants" role="group" aria-label="${isStyle?langNames.en:t('Product photos')}"></div>`
  const group=box.querySelector('.variants'),out=box.querySelector('output')
  const arr=variants.map(([u])=>u.startsWith('~')?'https://si.geilicdn.com/'+u.slice(1):u)
  gallery=original.concat(arr)
  let active=-1
  function select(i,update){
   active=i
   for(let j=0;j<group.children.length;j++)group.children[j].setAttribute('aria-pressed',String(j===i))
   out.textContent=group.children[i].title
   if(update){
    mainBtn.dataset.do='zoom:'+(original.length+i)
    delete img.dataset.fail;img.src=arr[i];img.alt=out.textContent||d.t
    if(innerWidth<=760&&mainBtn.getBoundingClientRect().bottom<60)mainBtn.scrollIntoView({block:'center'})
   }
  }
  for(const [i,[u,name,zh]] of variants.entries()){
   const button=document.createElement('button'),thumb=new Image()
   button.title=thumb.alt=String((lang==='zh'&&zh)||name||`${i+1} / ${arr.length}`)
   button.setAttribute('aria-label',button.title)
   thumb.referrerPolicy='no-referrer';thumb.decoding='async'
   thumb.onerror=()=>{
    if(!button.isConnected)return
    button.hidden=true
    let next=Array.from(group.children).findIndex(e=>!e.hidden)
    if(next<0){
     if(isStyle||arr[0]!==pics[0])draw(pics.map(src=>[src]),false)
     else box.innerHTML=`<a href="${buy(d.w)}" rel="sponsored">${t('Choose your options')} · LitBuy</a>`
    }else if(i===active)select(next,mainBtn.dataset.do==='zoom:'+(original.length+i))
   }
   button.onclick=()=>select(i,true)
   button.append(thumb);group.append(button);thumb.src=arr[i]
  }
  // Do not imply the first variant matches the cover photograph.
  if(!isStyle&&arr[0]===pics[0])select(0,false)
  else for(const b of group.children)b.setAttribute('aria-pressed','false')
 }
 draw(rows?.length?rows:pics.map(src=>[src]),real)
}

function upload(){return `<label class="drop" tabindex="0" role="button">${I('cloud-upload')}<b>${t('Choose image')}</b>${t('Drop a photo here to search the catalogue. Your file stays in this browser.')}<input hidden id="file" type="file" accept="image/*"><span id="progress"></span></label>`}
let imageJob=0
async function similar(file,fromHero=false){
 if(!file)return
 const job=++imageJob
 if(!file.type.startsWith('image/')){$('#progress').textContent=t('Try a JPG or PNG.');return}
 $('#progress').textContent=t('Searching…')
 try{
 let image=await createImageBitmap(file),canvas=document.createElement('canvas');canvas.width=canvas.height=8;let c=canvas.getContext('2d');c.drawImage(image,0,0,8,8);image.close()
 let px=c.getImageData(0,0,8,8).data.filter((v,i)=>i%4!==3),raw=new Uint8Array(await (await fetch('/visual.bin')).arrayBuffer()),sc=new Map()
 if(job!==imageJob)return
 if(!raw.length||raw.length%194)throw Error()
 for(let k=0;k<raw.length;k+=194){let n=raw[k]+raw[k+1]*256,s=0;for(let j=0;j<192;j++)s+=(px[j]-raw[k+2+j])**2;sc.set(n,Math.min(sc.get(n)??Infinity,s))}
 const scores=new Map(all.map(d=>[d.i,Math.min(...[d.i,...d.alt].map(v=>sc.get(+v)??Infinity))]))
 if(crypto.subtle)try{
 let hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())),n=>n.toString(16).padStart(2,'0')).join('')
 for(let key of (await json('matches'))[hash]||[])if(byId.has(key))scores.set(key,-1)
 }catch{/* The visual ranking still works without the optional exact index. */}
 if(job!==imageJob)return
 dist=scores
 if(fromHero){
  const ranking=Array.from(dist.entries()).sort((a,b)=>a[1]-b[1]).map(([i])=>i)
  sessionStorage.setItem('imageOrder',JSON.stringify(ranking))
  location.assign('/image-search/?match=1')
  return
 }
 q=order='';group=-1;cat=-1;amount=0;only=false;$('.search input').value='';$('#progress').textContent=file.name;if($('.cats'))$('.cats').outerHTML=categories();update();$('#results').scrollIntoView()
 }catch{if(job===imageJob)$('#progress').textContent=t('Try a JPG or PNG.')}
}
let gallery=[],album=[],ix=0,productEnd=0,qcEnd=0
function swipe(node,move){
 let start
 node.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
 node.addEventListener('touchend',e=>{
  if(!start||e.touches.length)return
  const dx=start.clientX-e.changedTouches[0].clientX,dy=start.clientY-e.changedTouches[0].clientY
  start=null
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5)move(Math.sign(dx))
 },{passive:true})
}
function openAlbum(index){
 const start=index<productEnd?0:index<qcEnd?productEnd:qcEnd
 const end=start===0?productEnd:start===productEnd&&index<qcEnd?qcEnd:gallery.length
 album=gallery.slice(start,end)
 if(start===qcEnd){
  const buttons=Array.from(document.querySelectorAll('.variants button'))
  const selected=gallery[index]
  album=album.filter((_,i)=>!buttons[i]?.hidden)
  index=start+Math.max(0,album.indexOf(selected))
 }
 if(album.length)large(index-start)
}
let featuredItems=[]
function large(i){
 ix=(i+album.length)%album.length
 const item=home?featuredItems[ix]:null
 const many=album.length>1
 show(`<div class="zoom">${many?icon('chevron-left','backPhoto',t('Previous')):''}<img src="${esc(album[ix])}" referrerpolicy="no-referrer" alt="${ix+1} / ${album.length}">${many?icon('chevron-right','nextPhoto',t('Next')):''}</div><center>${ix+1} / ${album.length}${item?` · <a href="${url(item)}"><u>${title(item)} ↗</u></a>`:''}</center>`)
 if(many)swipe($('.zoom'),d=>large(ix+d))
}
function thumbnails(a,offset){return a.map((src,j)=>`<button data-do="zoom:${offset+j}"><img src="${esc(src)}" alt="Photo ${j+1}" loading="lazy" referrerpolicy="no-referrer"></button>`).join('')}
async function detail(){
 const d=find(id);const label=!d.n&&!d.ref?t('Product photos'):d.ref?(d.source==='sharedNote'?L.history.sharedPhoto:L.history.reference):t('QC photos');let [pics,qc]=(await galleries())[id]||[[],[]];pics=[...new Set([d.img,...pics])];gallery=pics.concat(qc);productEnd=pics.length;qcEnd=gallery.length
 main.innerHTML=`<div class="crumb">${link('',t('Home'))} / ${link(slugs[d.c],category(d.c))} / ${d.w}</div><div class="detail"><div><div class="big"><button data-do="zoom:0">${photo(d)}</button>${icon('chevron-left','prevPic','Previous')}${icon('chevron-right','nextPic','Next')}</div><div class="thumbs">${thumbnails(pics,0)}</div></div><div><h1>${title(d)}</h1><p>${t('Product ID')} · ${d.w}</p><h2 id="quote" data-quote="${d.i}">${price(d)}</h2><div class="actions">${pay(d)}${heart(d)}${icon('scale','add:'+d.i,t('Compare'))}</div><p>${t('Reference price before shipping. Confirm the selected size, colour and total on LitBuy.')}</p><p>${coupons} · ${link('how-to-buy')}</p><a href="#qc">${esc(label)} (${qc.length||pics.length})</a><div id="variants"></div></div></div><section id="qc" class="qcgroup"><h2>${esc(label)} · ${qc.length||pics.length}</h2><p>${d.source?esc(L.history[d.source]):t(qc.length?'Archived warehouse photos. Your order may differ.':'No warehouse QC available. These are listing photos.')}</p><div class="thumbs">${qc.length?thumbnails(qc,pics.length):thumbnails(pics,0)}</div></section>`
 if(!photos?.[id]){
  $('#qc').innerHTML=retryGallery()
  main.querySelector('a[href="#qc"]').textContent=t('QC photos')
 }
 stylesFor(d,pics)
 if(pics.length<2)document.querySelectorAll('.big .round').forEach(b=>b.remove())
 if(params.has('qc'))$('#qc')?.scrollIntoView()
 let pos=0
 function slide(v){pos=(v+pics.length)%pics.length;$('.big button').dataset.do='zoom:'+pos;delete $('.big img').dataset.fail;$('.big img').src=pics[pos];$('.big img').alt=d.t;document.querySelectorAll('.variants button').forEach(b=>b.setAttribute('aria-pressed','false'));if($('#variants output'))$('#variants output').textContent=''}
 if(pics.length>1){
  swipe($('.big'),d=>slide(pos+d))
  $('.big [data-do="prevPic"]').onclick=()=>slide(pos-1);$('.big [data-do="nextPic"]').onclick=()=>slide(pos+1)}
}
const uploads=['image-search','request-product'].includes(path)

const {walk}=await import('/walk.js')
const tutorials=walk.map(([file,h,p,zh,zp],j)=>[file,...(lang==='en'?[h,p]:lang==='zh'?[zh,zp]:L.tutorial[j])])
function startGuide(){
 const root=$('.lesson')
 if(!root)return
 const frames=[...root.querySelectorAll('.frame')],dots=[...root.querySelectorAll('.steps9 button')],toggle=root.querySelector('[data-do=toggleGuide]'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let index=0,paused=true,timer,origin
 const sizeCaption=()=>root.style.setProperty("--caption",(root.querySelector("[aria-current=step]>span")?.offsetHeight||0)+12+"px")
 const captionObserver=new ResizeObserver(sizeCaption)
 dots.forEach(b=>captionObserver.observe(b.querySelector("span")))
 function schedule(){
  clearTimeout(timer)
  if(!paused&&!dlg.open&&!document.hidden)timer=setTimeout(()=>go(index+1),6000)
 }
 function go(n,direction=1,animate=true){
  const next=(n+frames.length)%frames.length
  frames.forEach((frame,i)=>{
   frame.getAnimations().forEach(a=>a.cancel())
   frame.inert=i!==next
   frame.classList.toggle('current',i===next)
   dots[i].setAttribute('aria-current',i===next?'step':'false')
   if(animate&&!reduce.matches&&index!==next&&(i===index||i===next)){
    const from=i===index?0:direction*100
    frame.animate([{transform:`translateY(${from}%)`,visibility:'visible'},{transform:`translateY(${from-direction*100}%)`,visibility:'visible'}],{duration:490,easing:'cubic-bezier(.33,.05,.2,1)'})
   }
  })
  index=next
  sizeCaption()
  root.querySelector('.pos').textContent=(index+1)+' / 9'
  schedule()
 }
 function updatePlay(){
  toggle.innerHTML=paused?'<svg viewBox="0 0 20 20" width="15" height="15"><path d="M5 2L18 10L5 18Z"/></svg>':'<svg viewBox="0 0 20 20" width="16" height="16"><path d="M4 3h4v14H4zm8 0h4v14h-4z"/></svg>'
  toggle.title=labels[lang][paused?4:5]
  toggle.setAttribute('aria-label',toggle.title);schedule()
 }
 root.addEventListener('click',e=>{
  const op=e.target.closest('[data-do]')?.dataset.do||''
  if(op==='toggleGuide'){paused=!paused;updatePlay()}
  if(op==='earlier')go(index-1,-1)
  if(op==='later')go(index+1)
  if(op.startsWith('jump:')){const to=+op.split(':')[1];go(to,to<index?-1:1)}
  if(op.startsWith('tutorial:'))clearTimeout(timer)
 })
 root.onkeydown=e=>{if(e.target.matches('input'))return;if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();let d=e.key==='ArrowUp'?-1:1;go(index+d,d)}}
 if(home){
  const list=root.querySelector('.steps9')
  function pauseReading(){if(!paused){paused=true;updatePlay()}}
  for(const type of ['wheel','touchmove','focusin'])list.addEventListener(type,pauseReading,{passive:true})
 }

 const stage=root.querySelector('.stage')
 stage.addEventListener('touchstart',e=>{origin=e.touches[0].clientY;clearTimeout(timer)},{passive:true})
 stage.addEventListener('touchend',e=>{let dy=origin-e.changedTouches[0].clientY;if(Math.abs(dy)>38){let d=Math.sign(dy);go(index+d,d)}else schedule()},{passive:true})
 stage.addEventListener('touchcancel',schedule)
 document.addEventListener('visibilitychange',schedule)
 dlg.addEventListener('close',()=>{if(dlg.querySelector('.tutorial'))go(ix,1,false);else schedule()})
 function atHash(){go(Math.max(0,Math.min(8,(+location.hash.split('step-')[1]||1)-1)),1,false)
  if(/^#step-[1-9]$/.test(location.hash))requestAnimationFrame(()=>root.scrollIntoView({block:'start'}))
 }
 window.addEventListener('hashchange',atHash)
 atHash();updatePlay()
}
function previewStep(n){ix=(n+9)%9;
 const i=(n+9)%9,[file,h,p]=tutorials[i]
 show(`<div class="tutorial"><div class="stepbar">${icon('chevron-left','tutorial:'+((i+8)%9),t('Previous'))}<b>${i+1} / 9</b>${icon('chevron-right','tutorial:'+((i+1)%9),t('Next'))}</div><h2>${esc(h)}</h2><p>${esc(p)}</p><a href="/guide/${file}" target="_blank" rel="noopener"><img src="/guide/${file}" alt="${esc(h)}"></a></div>`)
}
function services(){
 const [heading,...copy]=L.services
 const paths=['M2 4h3l3 12h11l3-9H6M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0M20 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0','M5 17H2V5h12v12H9m5-10h4l4 5v5h-2m-6 0h2m-7 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0m11 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0M15 12h6','M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0M8 15l-1 7 5-3 5 3-1-7','M3 21V9l9-6 9 6v12ZM8 21v-9h8v9M8 15h8m-8 3h8','M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6M7 10l2 2 4-4','M3 8l3-5h12l3 5v13H3ZM3 8h18m-12 0v6l3-2 3 2V8M10 3 9 8m5-5 1 5']
 return `<section class="services" dir="auto"><h2>${esc(heading)}</h2><div>${paths.map((d,i)=>`<article><button class="serviceOpen" aria-haspopup="dialog" data-do="service:${i}" aria-label="${esc(copy[i*2])}"></button><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></i><h3>${esc(copy[i*2])}${I('chevron-right')}</h3><p>${esc(copy[i*2+1])}</p></article>`).join('')}</div></section>`
}
function serviceDetail(i){
 const questions=[[5,6,2],[20,4],[13,17,19],[12,11],[3,10,13],[4,14,15]][i]
 if(!questions)return
 const step=[1,6,8,6,5,7][i]
 const action=i===1?'<a href="https://litbuy.com/pages/forwarding/index" target="_blank" rel="noopener">LitBuy · '+esc(L.services[3])+' ↗</a>':i===5?'<a href="https://litbuy.com/estimation" target="_blank" rel="noopener">'+esc(t('Estimate international shipping'))+' ↗</a>':''
 show(`<section class="serviceDetail" dir="auto"><h2 id="serviceTitle">${esc(L.services[1+i*2])}</h2>${questions.map(n=>`<h3>${esc(L.faq[n][0])}</h3><p>${esc(L.faq[n][1])}</p>`).join('')}<div><a href="/how-to-buy/#step-${step+1}">${esc(tutorials[step][1])} →</a>${action}</div></section>`)
 dlg.setAttribute('aria-labelledby','serviceTitle')
 dlg.addEventListener('close',()=>dlg.removeAttribute('aria-labelledby'),{once:true})
}
function info(){
 let body=''
 if(path==='compare')body=compare.length?`<div class="compare">${compare.map(find).map(d=>`<div><a href="${url(d)}">${photo(d)}<h3>${title(d)}</h3></a><h2 data-quote="${d.i}">${price(d)}</h2><p>${category(d.c)}</p><p>${t('Product ID')} · ${d.w}</p><p>${d.ref?esc(L.history.reference):t('QC photos')} · ${d.n||d.ref||0}</p>${pay(d)}${icon('trash-2','add:'+d.i,'Remove')}</div>`).join('')}</div>`:`${I('scale')} ${t('Compare')} · ${link('shop',t('Choose a product'))}`
 if(path==='blog')body=library14(L,lang,t)
 if(path.startsWith('blog/'))body=story(L,+path.split('/')[1]-1,lang,t)+link('blog')
 if(path==='how-to-buy')body=`<div class="sources">${join}<a href="https://litbuy.com/static/no-redirect/guides/how-to-order.html" target="_blank" rel="noopener">${t('Official ordering guide')}</a><a href="https://litbuy.com/estimation">${t('Estimate international shipping')}</a></div>${guide(tutorials,lang,t,L)}`
 if(path==='faq')body=listFAQ(L.faq.length)+`<div class="sources"><a href="/how-to-buy/">${t('How to buy')} →</a><a href="https://litbuy.com/static/no-redirect/guides/index.html">LitBuy · ${t('Official ordering guide')} ↗</a></div>`
 if(path==='privacy')body=`<div dir="auto"><p>${esc(t('Independent guide. We may earn a commission from referral links. USD estimates exclude international shipping. Confirm prices on LitBuy.'))}</p><p>${esc(t('storage'))}</p><p>${esc(t('orders'))}</p><p>LitBuy Max uses Google Analytics to measure page visits and traffic sources. Google Analytics may store cookies. <a href="https://policies.google.com/technologies/partner-sites">How Google uses site data</a></p></div>`
 main.innerHTML=`<section class="${['compare','blog','how-to-buy'].includes(path)?'':'reading'}"><h1>${heading14(path,L,t(pages[path]))}</h1>${body}</section>`
}
let refreshShelf
if(home){
 if(lang!=='en'||money!=='USD')main.innerHTML=paper(all,L,lang,price,title,t,category,tutorials)
 const coupon=$('.phoneCoupon .coupon')
 const compact=matchMedia('(max-width:359px), (max-width:760px) and (max-height:760px)')
 for(const section of main.querySelectorAll('#how-to-buy,.about')){
  const h=section.querySelector('h2'),btn=document.createElement('button'),title=h.textContent
  btn.type='button';btn.textContent=title
  function set(open){btn.setAttribute('aria-expanded',String(open));section.classList.toggle('folded24',!open)}
  function fit(){
   if(compact.matches){
    h.replaceChildren(btn)
    set(section.id==='how-to-buy'&&/^#(step-|how-to-buy)/.test(location.hash))
   }else{h.textContent=title;set(true)}
  }
  btn.onclick=()=>set(section.classList.contains('folded24'))
  fit();compact.addEventListener('change',fit)
  if(section.id==='how-to-buy')window.addEventListener('hashchange',()=>{if(/^#(step-|how-to-buy)/.test(location.hash))set(true)})
 }
 if(coupon){
  const details=document.createElement('details'),summary=document.createElement('summary')
  summary.textContent=coupon.querySelector('.ticketMid strong').textContent
  coupon.replaceWith(details);details.append(summary,coupon)
  const wide=matchMedia('(min-width:761px)')
  function fitCoupon(){details.open=wide.matches;summary.hidden=wide.matches}
  fitCoupon();wide.addEventListener('change',fitCoupon)
 }
 const faq=$('.explain')
 if(faq && faq.querySelectorAll('details').length>2){
  const more=document.createElement('button')
  more.className='faqMore'
  const toggleFaq=open=>{
   more.setAttribute('aria-expanded',String(open))
   more.textContent=(open?'− ':'+ ')+(faq.querySelectorAll('details').length-2)+' · '+t('FAQ')
  }
  toggleFaq(false)
  more.onclick=()=>{const open=more.getAttribute('aria-expanded')!=='true';toggleFaq(open);if(!open)faq.scrollIntoView({block:'start'})}
  faq.insertBefore(more,faq.querySelector('.jump'))
 }
 const ordered=freshPool(all).sort((a,b)=>Number(b.img.startsWith('/'))-Number(a.img.startsWith('/'))||b.views-a.views)
 function showSelection(mode,group=-1){
 const options={picks:[picks(all),featured,'#leaders'],qc:[ordered.filter(x=>x.n),t('QC photos'),'/qc-photos/']}
 let [items,label,dest]=group<0?options[mode]:[ordered.filter(x=>x.c===group),category(group),'/'+slugs[group]+'/']
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
 document.querySelectorAll('[data-index]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.index)===group)))
 $('#leaders').innerHTML=items.slice(0,28).map((x,j)=>tile(x,j+1,price,title,lang)).join('')

 $('#tabTitle').innerHTML=label+' ↗'
 $('#tabTitle').href=dest
 if(dest==='#leaders')$('#tabTitle').dataset.do='featured';else delete $('#tabTitle').dataset.do
 }
 refreshShelf=()=>{
  if(document.querySelector('[data-mode="picks"][aria-pressed=true]')){
   const active=Array.from(document.querySelectorAll('#leaders [data-quote]'),e=>e.dataset.quote)
   if(picks(all).some((x,i)=>x.i!==active[i]))showSelection('picks')

  }

 }
 if(sessionStorage.maxShelf){
  const state=sessionStorage.maxShelf;sessionStorage.removeItem('maxShelf')
  try{const [mode,index]=JSON.parse(state);if(index>=0&&index<slugs.length)showSelection('category',index);else if(mode==='qc')showSelection('qc')}catch{}
 }
 $('.modes').onclick=e=>{const b=e.target.closest('[data-mode]');if(b)showSelection(b.dataset.mode)}
 $('.tabs').onclick=e=>{
 const tab=e.target.closest('button[data-index]');if(!tab)return
 showSelection(tab.dataset.index==='-1'?'picks':'category',Number(tab.dataset.index))
 $('.workbook').scrollIntoView({block:'start'})
 }
 const hero=$('.heroFind'),origin=hero.querySelector('input'),zh=lang==='zh'
 const fullHint=origin.placeholder
 function sizeHint(){
  const short=lang==='en'?'Search items…':zh?'搜索商品…':t('Search')
  origin.placeholder=innerWidth<540?short:fullHint
  if($('.query input'))$('.query input').placeholder=origin.placeholder
 }
 sizeHint();addEventListener('resize',sizeHint)
 const panel=document.createElement('dialog')
 panel.className='finder'
 panel.setAttribute('aria-label',t('Search'))
 document.body.append(panel)
 const phrases=['Jordan 4','Moncler','Stone Island','Chrome Hearts','Corteiz','Ralph Lauren','Nike Tech','Trapstar']
 panel.innerHTML=`<form class="query">${I('search')}<input type="search" autofocus autocomplete="off" aria-label="${esc(t('Search'))}" placeholder="${esc(origin.placeholder)}"><button type="button" id="cam" aria-label="${t('Image search')}">${I('camera')}</button><button type="button" id="escape">Esc</button></form>
 <div class="finderBody"><div class="quickHits"></div>
 <label class="picker">${I('camera')}<span><b>${t('Image search')}</b><small>${zh?'粘贴图片 (Ctrl+V) 或拖入这里':'Paste an image (Ctrl+V) or drag it here'}</small></span><strong>${t('Choose image')}</strong><input hidden type="file" accept="image/*" id="heroUpload"></label>
 <div id="progress" role="status"></div>
 <button id="pasteLink">${I('copy')}${zh?'有商品链接或物流单号？点击粘贴':'Got a link or tracking number? Click to paste'}</button>
 <h3>${zh?'热门搜索':'Popular'}</h3><div class="popular">${phrases.map(v=>`<a href="/spreadsheet/?q=${encodeURIComponent(v)}">${v}</a>`).join('')}</div>
 <h3>${$('.categoryBand h2').textContent}</h3><div class="finderCats">${[1,4,2,3,26,8,14,19].map(i=>groupTile(i,lang)).join('')}</div>
 <h3>${zh?'快捷入口':'Shortcuts'}</h3><div class="shortcuts"><a href="/spreadsheet/">${I('layers')}${zh?'商品库':'Product Base'}</a><a href="/compare/">${I('scale')}${zh?'商品对比':'Compare items'}</a><button id="convertLink">${I('copy')}${zh?'链接转换':'Link Converter'}</button></div></div>
 <div class="keyHelp">↑ ↓ ${zh?'导航　↵ 打开　Esc 关闭':'Navigate　↵ Open　Esc Close'}<span>Ctrl + V　${t('Image search')}</span></div>`
 const input=$('.query input'),hits=$('.quickHits'),fileInput=$('#heroUpload'),notice=$('#progress')
 let selected=-1,restoring=false
 const open=()=>{
  if(panel.open||restoring)return
  input.value=origin.value
  panel.showModal();input.focus();suggest()
 }
 function suggest(){
  const raw=input.value.trim(),value=searchText(raw),v=norm(value)
  panel.querySelector('.pointed')?.classList.remove('pointed');selected=-1;notice.textContent=''
  if(!v){hits.innerHTML='';return}
  const item=weidian.get(value)
  const match=groups.findIndex((g,i)=>norm(g)===v||norm(groupName(i,lang))===v)
  const parcel=/^(?:[A-Z]{2}\d{9}[A-Z]{2}|[A-Z]{2,5}\d{8,18}|\d{12,22}|1Z[A-Z0-9]{16})$/i.test(raw)
  const actions=[
   match>=0?`<a href="${destination(match)}">${groupName(match,lang)} →</a>`:'',
   /^\d{8,11}$/.test(value)?`<a target="_blank" rel="noopener noreferrer" href="${buy(value)}">LitBuy · Weidian ${value} ↗</a>`:'',
   parcel?`<a target="_blank" rel="noopener noreferrer" href="https://www.17track.net/en#nums=${encodeURIComponent(raw)}">${zh?'在 17TRACK 查询物流':'Track on 17TRACK'} ↗</a>`:''
  ].join('')
  const rows=[]
  if(item)rows.push(item)
  else if(!parcel)for(const d of all){
   if(matchesQuery(d,v.split(' ')))rows.push(d)
   if(rows.length===3)break
  }
  hits.innerHTML=actions+rows.map(d=>`<a href="${url(d)}">${photo(d)}<span>${title(d)}</span><b data-quote="${d.i}">${price(d)}</b></a>`).join('')+`<a href="/spreadsheet/?q=${encodeURIComponent(value)}">${t('Search')} · ${esc(value)} →</a>`
  $('.finderBody').scrollTop=0
 }
 hero.addEventListener('submit',e=>{e.preventDefault();open()})
 origin.addEventListener('click',open)
 origin.addEventListener('input',e=>{if(!e.isComposing)open()})
 origin.addEventListener('compositionend',open)
 origin.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();open()}})
 $('.snap').onclick=()=>{open();fileInput.click()}
 $('#cam').onclick=()=>fileInput.click()
 $('#escape').onclick=()=>panel.close()
 panel.onclick=e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}}
 panel.addEventListener('close',()=>{imageJob++;origin.value=input.value;restoring=false;origin.focus({preventScroll:true})})
 panel.addEventListener('cancel',()=>{restoring=true})

 panel.addEventListener('focusout',()=>{if(!panel.open)restoring=true})
 input.oninput=suggest
 $('.query').onsubmit=e=>{
  e.preventDefault()
  const raw=input.value.trim()
  if(!raw)return
  const key=searchText(raw),item=weidian.get(key)
  const g=groups.findIndex((g,i)=>norm(g)===norm(raw)||norm(groupName(i,lang))===norm(raw))
  if(item)location.assign(url(item))
  else if(g>=0)location.assign(destination(g))
  else location.assign('/spreadsheet/?q='+encodeURIComponent(key))
 }
 input.addEventListener('keydown',e=>{
  if(!['ArrowDown','ArrowUp','Enter','Escape'].includes(e.key)||e.isComposing)return
  if(e.key==='Escape'){e.preventDefault();restoring=true;panel.close();return}
  const opts=Array.from(panel.querySelectorAll('.finderBody a,.finderBody button'))
  if(e.key==='Enter'){if(selected>=0){e.preventDefault();opts[selected]?.click()}return}
  e.preventDefault()
  selected=selected<0?(e.key==='ArrowDown'?0:opts.length-1):(selected+(e.key==='ArrowDown'?1:-1)+opts.length)%opts.length
  opts.forEach((a,i)=>a.classList.toggle('pointed',i===selected))
  opts[selected].scrollIntoView({block:'nearest'})
 })
 $('#pasteLink').onclick=async()=>{
  input.focus()
  try{const data=await navigator.clipboard.readText();if(!data)throw Error();input.value=data.trim();suggest()}
  catch{notice.textContent=zh?'请在搜索框粘贴链接或单号':'Paste the link or tracking number in the search field.'}
 }
 $('#convertLink').onclick=()=>{input.focus();input.select();notice.textContent=zh?'粘贴微店链接或商品 ID，点击 LitBuy 链接。':'Paste a Weidian URL or product ID, then select the LitBuy link.'}
 function uploadHere(f){if(f?.type.startsWith('image/'))similar(f,true);else notice.textContent=t('Try a JPG or PNG.')}
 fileInput.onchange=()=>{if(fileInput.files.length)uploadHere(fileInput.files[0]);fileInput.value=''}
 for(const el of [hero,panel]){
  el.ondragover=e=>e.preventDefault()
  el.ondrop=e=>{e.preventDefault();open();uploadHere(e.dataTransfer.files[0])}
  el.onpaste=e=>{if(e.clipboardData.files.length){e.preventDefault();open();uploadHere(e.clipboardData.files[0])}}
 }
 document.addEventListener('keydown',e=>{if(!panel.open&&!dlg.open&&e.key==='/'&&!/INPUT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();open()}})

}
else if(prod)await detail()
else if(['blog','faq','how-to-buy','privacy','compare'].includes(path)||path.startsWith('blog/'))info()
else{
 if(path==='qc-photos')await galleries()
 const tabs=path==='qc-photos'?`<nav class="archiveTabs"><a href="/qc-photos/" aria-current="${!refs}">${t('QC photos')} · ${all.filter(d=>d.n).length}</a><a href="/qc-photos/?references=1" aria-current="${refs}">${L.history.reference} · ${all.filter(d=>d.ref).length}</a></nav>`:''
 main.innerHTML=`<div class="sub"><h1>${slugs.includes(path)?(cat<0?t('All finds'):category(cat)):path==='request-product'&&lang!=='en'?L.stepTitles[0]:t(pages[path])}</h1>${search()}</div>${uploads?upload():''}`+tabs+categories()+`<div id="results"></div>`
 if(uploads&&params.has('match')&&sessionStorage.imageOrder){
  let ranking=[]
  try{ranking=JSON.parse(sessionStorage.imageOrder)}catch{}
  if(Array.isArray(ranking)&&ranking.length===all.length&&ranking.every(key=>byId.has(key))){
  dist=new Map(ranking.map((key,i)=>[key,i]))
  $('#progress').textContent=t('Image search')
  history.replaceState({ranking:dist,label:t('Image search')},'',location.pathname)
  }else sessionStorage.removeItem('imageOrder')
 }
 if(uploads&&history.state?.ranking instanceof Map){
  dist=history.state.ranking
  $('#progress').textContent=history.state.label||''
 }
 render()
 $('.search').onsubmit=e=>{e.preventDefault();q=$('.search input').value.trim();q=searchText(q);
 if(weidian.has(q)&&!filter().length){location.assign('/shop/?q='+encodeURIComponent(q));return}
 if(uploads){imageJob++;$('#progress').textContent=''}
 dist=null;order='';update();$('#results').scrollIntoView()}
 if(uploads){
 $('.drop').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#file').click()}}
 $('#progress').setAttribute('role','status')
 $('#file').onchange=e=>{const file=e.target.files[0];e.target.value='';if(file)similar(file)}
 document.addEventListener('paste',e=>{const f=e.clipboardData?.files[0];if(f?.type.startsWith('image/')){e.preventDefault();similar(f)}})
 $('.drop').ondragover=e=>e.preventDefault();$('.drop').ondrop=e=>{e.preventDefault();similar(e.dataTransfer.files[0])}}
}
status()
startGuide()
if((path==='faq'||home)&&/^#answer-\d+$/.test(location.hash)){
 const d=main.querySelectorAll('details')[Number(location.hash.slice(8))-1]
 if(d){
  const more=$('.faqMore')
  if(more&&d.closest('.explain')&&!d.getClientRects().length)more.click()
  d.open=true;d.scrollIntoView({block:'center'})
 }
}
document.onchange=e=>{if(e.target.id==='budget'){amount=+e.target.value;update()}if(e.target.id==='sort'){order=e.target.value;update()}}
document.onclick=e=>{
 let a=e.target.closest('[data-cat]')
 if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&$('#results')){
  e.preventDefault();group=-1;cat=+a.dataset.cat
  $('.cats').outerHTML=categories()
  update()
  $('.cats .active')?.scrollIntoView({block:'nearest',inline:'nearest'})
  return
 }
 if(e.target===dlg){
  const r=dlg.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()
 }
 let b=e.target.closest('[data-do]');if(!b)return
 let [op,v]=b.dataset.do.split(':')
 if(op==='retryGallery'){location.reload();return}
 if(op==='service')serviceDetail(+v)
 if(op==='tutorial')previewStep(+v)
 if(op==='close')dlg.close()

 if(op==='lang'||op==='money'){
 if(home){
  const active=$('[data-mode][aria-pressed=true]')?.dataset.mode||'category'
  sessionStorage.maxShelf=JSON.stringify([active,Number($('[data-index][aria-pressed=true]')?.dataset.index??-1)])
 }
 const lesson=$('.walkthrough14')
 const questions=[...main.querySelectorAll('details')]
 const isVisible=node=>node.getBoundingClientRect().top<innerHeight&&node.getBoundingClientRect().bottom>64
 const opened=questions.filter(d=>d.open&&d.getClientRects().length&&!d.closest('.phoneCoupon'))
 const answer=opened.find(isVisible)||opened.at(-1)
 if(answer&&(home||path==='faq')){
  history.replaceState(history.state,'','#answer-'+(questions.indexOf(answer)+1))
 }else if(lesson&&(path==='how-to-buy'||isVisible(lesson))){
  const current=[...lesson.querySelectorAll('.steps9 button')].findIndex(b=>b.getAttribute('aria-current')==='step')
  history.replaceState(history.state,'','#step-'+(current+1))
 }else if(/^#(answer|step)-/.test(location.hash)){
  history.replaceState(history.state,'',location.pathname+location.search)
 }
 localStorage[op==='lang'?'language':op]=v;location.reload()}
 if(op==='featured'&&home){
  e.preventDefault()
  featuredItems=picks(all)
  album=featuredItems.map(x=>x.img)
  if(album.length)large(0)
 }
 if(op==='zoom')openAlbum(+v)
 if(op==='nextPhoto')large(ix+1)
 if(op==='backPhoto')large(ix-1)
 if(op==='save'||op==='add'||op==='clearCompare'){
 let arr=op==='save'?saved:compare
 if(op==='clearCompare')arr.length=0
 else if(arr.includes(v))arr.splice(arr.indexOf(v),1)
 else if(op==='add'&&arr.length>=3)return show(`<h2>${t('Compare')} · 3 / 3</h2>${link('compare',t('View all'))}`)
 else arr.push(v)
 localStorage[op==='save'?'saved':'compare']=JSON.stringify(arr)
 if(path==='saved')render();if(path==='compare')info();status()
 }
 if(op==='only'){only=!only;update()}
 if(op==='grid'||op==='sheet'){mode=op;update(false)}
 if(op==='prev'||op==='next'){page+=op==='next'?1:-1;update(false);$('#results').scrollIntoView()}
 if(op==='reset'){if(uploads){imageJob++;$('#progress').textContent=''};group=-1;brand=null;amount=0;q=order='';dist=null;only=false;cat=slugs.indexOf(path);$('.search input').value='';if($('.cats'))$('.cats').outerHTML=categories();update()}
}
document.onkeydown=e=>{if(dlg.open&&$('.tutorial')&&['ArrowLeft','ArrowRight'].includes(e.key))$('.stepbar button:'+(e.key==='ArrowLeft'?'first':'last')+'-child').click()
 if(dlg.open&&$('.zoom')&&album.length>1&&['ArrowLeft','ArrowRight'].includes(e.key))large(ix+(e.key==='ArrowLeft'?-1:1))}


const field=$('.search input')
if(field){
 const form=field.closest('form')
 form.insertAdjacentHTML('beforeend','<div id="hints" hidden></div>')
 const hints=$('#hints')
 function shortHint(){field.placeholder=innerWidth<760?labels[lang][0]:t('Search products, brands or Weidian ID')}
 shortHint();window.addEventListener('resize',shortHint)
 field.addEventListener('input',()=>{
  const v=norm(searchText(field.value))
  const a=[],words=v.split(' ')
  if(weidian.has(v))a.push(weidian.get(v))
  else if(v)for(const d of all){
   if((!brand||brand.matches(d))&&matchesQuery(d,words))a.push(d)
   if(a.length===4)break
  }
  hints.innerHTML=a.map(d=>`<a href="${url(d)}">${photo(d)}<span>${title(d)}</span><b data-quote="${d.i}">${price(d)}</b></a>`).join('')
  hints.hidden=!a.length
 })
 form.addEventListener('submit',()=>hints.hidden=true)
 form.addEventListener('keydown',e=>{
  if(hints.hidden||e.isComposing)return
  const options=[field,...hints.querySelectorAll('a')]
  if(e.key==='Escape'){hints.hidden=true;field.focus();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return
  e.preventDefault()
  options[(options.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1)+options.length)%options.length].focus()
 })
 form.addEventListener('focusout',e=>{if(e.relatedTarget&&!form.contains(e.relatedTarget))hints.hidden=true})
 field.addEventListener('keydown',e=>{if(e.key==='Escape')hints.hidden=true})
 document.addEventListener('click',e=>{if(!form.contains(e.target))hints.hidden=true})
}const pin=()=>document.querySelector('header').classList.toggle('pinned',scrollY>10)
pin();addEventListener('scroll',pin,{passive:true})

if(all.length)startFeed({byId,rates,format:price,detail:prod?id:null,lang,refresh(changed,rateChanged){
 if(rateChanged)setRate(rates.CNY)
 if(home)refreshShelf()
 else if($('#results')&&(rateChanged||amount||path==='under-30'||order==='asc'||order==='desc')){
  const next=filter(),size=path==='spreadsheet'?80:96
  const visible=Array.from(document.querySelectorAll('#results [data-quote]'),e=>e.dataset.quote)
  const rows=next.slice((page-1)*size,page*size)
  if(rateChanged||next.length!==resultCount||rows.length!==visible.length||rows.some((d,i)=>visible[i]!==d.i))render()
 }
}})

// Restore collections changed by other tabs, including after browser Back.
function syncCollections(){
 const clean=k=>[...new Set(read(k))].filter(i=>readingOnly||byId.has(i))
 const nextSaved=clean('saved'),nextCompare=clean('compare').slice(0,3)
 if(JSON.stringify(nextSaved)===JSON.stringify(saved)&&JSON.stringify(nextCompare)===JSON.stringify(compare))return
 saved=nextSaved;compare=nextCompare
 if(path==='saved')render()
 if(path==='compare')info()
 status()
}
addEventListener('storage',e=>{if(!e.key||['saved','compare'].includes(e.key))syncCollections()})
addEventListener('pageshow',e=>{if(e.persisted)syncCollections()})

// Follow an early tap on the static anchor once the catalogue is ready.
if(home && location.hash==='#leaders' && !dlg.open){
 const opener=document.querySelector('[data-do="featured"]')
 if(opener){
  history.replaceState(history.state,'',location.pathname+location.search)
  opener.click()
 }
}
