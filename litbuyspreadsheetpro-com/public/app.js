import messages from '/messages.js'
import {brands,brandText,brandWall} from '/brands.js'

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
const $=s=>document.querySelector(s),main=$('main'),dlg=$('dialog'),path=document.body.dataset.path,home=!path,prod=path==='product',id=document.body.dataset.id,params=new URLSearchParams(location.search),lang=Object.hasOwn(languages,localStorage.language)?localStorage.language:'en',json=u=>fetch('/'+u+'.json').then(r=>r.json()),read=k=>JSON.parse(localStorage[k]||'[]'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let brand=path==='shop'?brands.find(b=>b.slug===params.get('brand')):null
const refs=path==='qc-photos'&&params.has('references')
let money=localStorage.money||'USD',saved=read('saved'),compare=read('compare'),photos,dist,amount=Number(params.get('max'))||0,q=params.get('q')||'',page=+params.get('page')||1,order=params.get('order')||'',only=params.has('qc'),cat=params.has('cat')?+params.get('cat'):slugs.indexOf(path),mode=params.get('view')||'grid'
const [all,rates,L]=await Promise.all([json('products'),json('rates'),json('lang/'+lang).catch(()=>json('lang/en'))])
const t=s=>messages[lang][s]||L.ui?.[s]||s,category=i=>L.cats?.[keys[i]]||cats[i],title=d=>esc(L.titles?.[d.i]||d.t),byId=new Map(all.map(d=>[d.i,d])),find=i=>byId.get(String(i)),price=d=>formatter.format(money==='USD'?Number((d.p/7.26).toFixed(2)):d.p/7.26*rates[money]),url=d=>'/product/'+d.i+'/',link=(p,label)=>`<a href="/${p?p+'/':''}" class="${path===p?'active':''}">${label||t(pages[p])}</a>`,icon=(k,act,name,cl='')=>`<button class="round ${cl}" data-do="${act}" title="${name}" aria-label="${name}">${I(k)}</button>`
document.documentElement.lang=lang
if(!Object.hasOwn(rates,money))money='USD'
saved=saved.filter(i=>byId.has(i))
compare=compare.filter(i=>byId.has(i))
if(!['sheet','grid'].includes(mode))mode='grid'
if(!Number.isInteger(page)||page<1)page=1
const formatter=new Intl.NumberFormat(lang,{style:'currency',currency:money,currencyDisplay:'narrowSymbol'})
const budgetText=n=>money==='USD'?t('Under $'+n):'&lt; '+formatter.format(n*rates[money])
const weidian=new Map(all.map(d=>[String(d.w),d]))
const join=`<a class="join" rel="sponsored noopener" target="_blank" href="${register}">${t('Join LitBuy')}</a>`
const nav=link('',t('Home'))+link('spreadsheet')+link('image-search')+link('qc-photos')+link('how-to-buy')+link('faq')
$('header').innerHTML=`<div class="wrap bar">${icon('menu','menu','Menu','hamb')}<a href="/" class="logo"><img src="/logo.png" alt="LitBuy"></a><nav>${nav}</nav><div class="tools"><div class="prefGroup"><button class="pref" aria-controls="prefs" aria-expanded="false" data-do="languageMenu" aria-label="${esc(t('Language'))}">${I('globe')}${lang.toUpperCase()}${I('chevron-down')}</button><button class="pref" aria-controls="prefs" aria-expanded="false" data-do="currencyMenu" aria-label="${esc(t('Currency'))}">${money}${I('chevron-down')}</button><div id="prefs" class="pickBox" hidden></div></div><a href="/saved/" aria-label="${esc(t('Saved finds'))}">${I('heart')}<b id="count"></b></a>${join}</div></div>`
const footGroups=[['shop','new','under-30'],['request-product','saved','compare'],['how-to-buy','faq','privacy']]
const footNav=home?footGroups.map((group,i)=>`<nav><b>${I(['shopping-bag','heart','circle-help'][i])}${[t('Spreadsheet'),t('Saved finds'),t('Buying guides')][i]}</b>${group.map(slug=>link(slug)).join('')}</nav>`).join(''):''
{
 const bar=$('.bar')
 new ResizeObserver(()=>{
  bar.classList.remove('compactNav')
  if(bar.scrollWidth>bar.clientWidth+1)bar.classList.add('compactNav')
 }).observe(bar)
}
$('footer').innerHTML=`<div class="wrap">${home?footNav:`<nav>${link('shop')}${link('new')}${link('under-30')}${link('request-product')}${link('saved')}${link('compare')}${link('privacy')}</nav>`}<p>${t('Independent guide. We may earn a commission from referral links. USD estimates exclude international shipping. Confirm prices on LitBuy.')}</p></div>`
function status(){
 $('#count').textContent=saved.length||''
 document.querySelectorAll('[data-do^="save:"],[data-do^="add:"]').forEach(el=>{let [op,i]=el.dataset.do.split(':');el.classList.toggle('chosen',(op==='save'?saved:compare).includes(i))})
 $('#tray')?.remove()
 if(compare.length&&path!=='compare')document.body.insertAdjacentHTML('beforeend',`<div id="tray"><a href="/compare/">${I('scale')} ${t('Compare')} (${compare.length}/3)</a>${icon('x','clearCompare','Clear comparison')}</div>`)
}
function show(s){dlg.innerHTML=icon('x','close','Close','close')+s;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function search(){return `<form class="search">${I('search')}<input aria-label="${esc(t('Search'))}" type="search" value="${esc(q)}" placeholder="${t('Search products, brands or Weidian ID')}"><a aria-label="${esc(t('Image search'))}" href="/image-search/">${I('camera')}</a><button>${t('Search')}</button></form>`}
const coupons=`<a href="${register}" target="_blank" rel="sponsored">${t('Join LitBuy')}</a>`
function heart(d){return icon('heart','save:'+d.i,t('Saved finds'),'heart')}
const photo=(d,u=d.img)=>`<img src="${esc(u)}" alt="${title(d)}" loading="lazy" data-img="${d.i}" referrerpolicy="no-referrer">`
const pay=d=>`<a class="pay" rel="sponsored noopener" target="_blank" href="${buy(d.w)}">${t('Buy on LitBuy')}</a>`
function card(d,table=false,inspect=false){
 let dest=url(d)+(inspect?'?qc=1':''),img=photo(d,inspect&&(d.n||d.ref)?(photos[d.i][1][0]):d.img)
 return `<article><div class="pic"><a href="${dest}">${img}</a>${heart(d)}${!table?'<a class="fast" rel="sponsored noopener" target="_blank" href="'+buy(d.w)+'">'+I('shopping-bag')+' '+t('Buy on LitBuy')+'</a>':''}${d.n||d.ref?`<a href="${url(d)}?qc=1" class="qc">${d.ref?L.history.reference:"QC"} · ${d.n||d.ref}</a>`:''}</div><div class="info"><a href="${dest}">${title(d)}</a>${table?`<small>${category(d.c)} · ${d.w}</small>`:''}</div><strong>${price(d)}</strong>${table?`<small>${d.ref?L.history.reference:"QC"} · ${d.n||d.ref}</small>${pay(d)}`:''}${icon('scale','add:'+d.i,t('Compare'),'scale')}</article>`
}
const grid=(ds,m='grid',inspect=false)=>`<div class="${m}">${ds.map(d=>card(d,m==='sheet',inspect)).join('')}</div>`
const listFAQ=n=>L.faq.slice(0,n).map(([h,a])=>`<details><summary>${esc(h)}${I('plus')}</summary><p>${esc(a)}</p></details>`).join('')
const posts=n=>`<div class="posts">${articles.slice(0,n).map((a,i)=>link('blog/'+(i+1),`<b>${t(a)}</b><p>${esc(L.posts[i][0])}</p>`)).join('')}</div>`
const searchText=s=>/weidian|litbuy\.com/i.test(s)?s.match(/\d{9,12}/)?.[0]||s:s
const norm=s=>s.toLowerCase().replace(/sneakers?|trainers?/g,'shoes').replace(/air force ?1|af1/g,'air force 1').replace(/air max|am(?=\d)/g,'air max ').replace(/new balance|nb(?=\d)/g,'nb ').replace(/[^a-z0-9\p{L}]+/gu,' ').trim()
function filter(){
 const words=norm(q).split(' ')
 let ds=all.filter(d=>(!brand||brand.matches(d))&&(cat<0||d.c===cat)&&(path==='qc-photos'?(refs?d.ref:d.n):!only||d.n)&&(!(amount||path==='under-30')||d.p/7.26<(amount||30))&&(path!=='saved'||saved.includes(d.i))&&(!q||words.every(v=>norm([d.i,d.w,d.t,cats[d.c],category(d.c),L.titles?.[d.i]].join(' ')).includes(v))))
 if(order==='asc'||order==='desc')ds.sort((a,b)=>(a.p-b.p)*(order==='asc'?1:-1))
 else if(order==='new'||path==='new')ds.sort((a,b)=>b.time-a.time)
 else if(order==='hot')ds.sort((a,b)=>b.views-a.views)
 else if(dist)ds.sort((a,b)=>dist.get(a.i)-dist.get(b.i))
 return ds
}
function categories(){
 if(home)return `<section class="categoryWall"><h2>${esc(L.history['All categories'])}</h2><nav>${categoryPairs.map(([c,a,b])=>`<a href="/${slugs[c]||'shop'}/"><img src="/p/${a}.webp" alt=""><img src="/p/${b}.webp" alt=""><span>${esc(c<0?t('All finds'):category(c))}</span></a>`).join('')}</nav></section>`
 return `<nav class="cats">${[-1,0,1,4,2,3,8,9,5,7,6,10].map(i=>`<a data-cat="${i}" class="${i===cat?'active':''}" href="/${slugs[i]||'shop'}/">${i<0?I('layout-grid')+t('All finds'):category(i)}</a>`).join('')}</nav>`
}
function render(){
 if(home&&!q&&!amount&&!only&&!order&&cat<0){$('#results').replaceChildren();status();return}
 let ds=filter(),size=path==='spreadsheet'?80:96,total=Math.ceil(ds.length/size);page=Math.min(Math.max(page,1),total||1)
 let head=(brand?.name||(cat>=0?category(cat):t('All finds')))+' · '+ds.length.toLocaleString(lang)
 let budget=[10,20,30,50,100]
 $('#results').innerHTML=`<div class="top"><h2>${home?'<i class="featureMark" aria-hidden="true"></i>':''}${head}</h2><div class="filters">${path!=='qc-photos'?`<button class="filter ${only?'selected':''}" data-do="only">${I('camera')}${t('With QC')}</button>`:''}${path!=='under-30'?`<label>${I('sliders-horizontal')}<select id="budget" aria-label="${esc(t('Price'))}"><option value="0">${t('Price')}</option>${budget.map(n=>`<option value="${n}" ${amount===n?'selected':''}>${budgetText(n)}</option>`).join('')}</select>${I('chevron-down')}</label>`:''}<label>${I('arrow-down-up')}<select id="sort" aria-label="${esc(t('Sort by'))}">${[['',dist?'Similarity':'Sort by'],['hot','Popular picks'],['new','New arrivals'],['asc','Price low to high'],['desc','Price high to low']].map(([v,n])=>`<option value="${v}" ${order===v?'selected':''}>${t(n)}</option>`).join('')}</select>${I('chevron-down')}</label><div class="toggle">${icon('grid-2x2','grid',t('Grid'),mode==='grid'?'on':'')}${icon('rows-3','sheet',t('Spreadsheet'),mode==='sheet'?'on':'')}</div></div></div>${brand||q||amount||only||order||dist||!ds.length?`<div class="summary"> ${esc(q)} <button data-do="reset">${I('x')} ${brandText[lang][1]}</button></div>`:''}${ds.length?grid(ds.slice((page-1)*size,page*size),mode,path==='qc-photos'):`<div class="empty">${t(path==='saved'?'No saved items yet. Tap a heart to save a product.':'No results')} · ${link('shop')}</div>`}${total>1?`<div class="pager">${page>1?icon('chevron-left','prev',t('Previous')):''}${page} / ${total}${page<total?icon('chevron-right','next',t('Next')):''}</div>`:''}`
 status()
}
function update(reset=true){
 if(reset)page=1
 let u=new URLSearchParams()
 for(let [k,v] of Object.entries({q,brand:brand?.slug,references:refs?'1':'',cat:cat>=0?String(cat):'',max:amount,order,page:page>1?page:'',qc:only?'1':'',view:mode}))if(v)u.set(k,v)
 // Keep the ranking on this history entry only. Never store the uploaded image.
 const state=uploads&&dist?{ranking:dist,label:$('#progress').textContent}:null
 history.replaceState(state,'','?'+u);render()
}


let gp
function galleries(){return gp??=json('photos').then(x=>photos=x)}
document.addEventListener('error',async e=>{
 let im=e.target;if(!im.dataset?.img)return
 let i=im.dataset.img,a=(await galleries())[i][0]
 if(im.closest('.qcgroup')||im.src.includes('/inspection/')||im.closest('dialog')){im.alt='Photo unavailable';return}
 let k=Number(im.dataset.fail||0)
 if(k<a.length&&k<3){im.dataset.fail=k+1;im.src=a[k]}else im.alt='Image unavailable'
},true)
const prefs=$('#prefs')
let anchor
function hidePrefs(){
 prefs.hidden=true
 anchor?.setAttribute('aria-expanded','false')
 anchor=null
}
document.addEventListener('click',e=>{if(!e.target.closest('.pref,#prefs'))hidePrefs()})
document.addEventListener('focusin',e=>{if(!e.target.closest('.pref,#prefs'))hidePrefs()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&anchor){anchor.focus();hidePrefs()}})
function popupSettings(type){
 const locale=type==='lang',v=locale?lang:money,opts=locale?Object.entries(languages):Object.keys(rates).map(c=>[c,c])
 const btn=$(locale?'[data-do=languageMenu]':'[data-do=currencyMenu]')
 if(btn===anchor)return hidePrefs()
 hidePrefs()
 anchor=btn
 btn.setAttribute('aria-expanded','true')
 prefs.hidden=false
 prefs.innerHTML='<div class="options">'+opts.map(([code,label])=>`<button class="${code===v?'selected':''}" aria-pressed="${code===v}" data-do="${type}:${code}">${label}</button>`).join('')+'</div>'
 const sel=prefs.querySelector('.selected')
 sel?.focus({preventScroll:true})
 if(sel)sel.parentNode.scrollTop=sel.offsetTop-95
}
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
    img.src=arr[i];img.alt=out.textContent||d.t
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
  select(0,false)
 }
 draw(rows?.length?rows:pics.map(src=>[src]),real)
}

function upload(){return `<label class="drop">${I('cloud-upload')}<b>${t('Choose image')}</b>${t('Drop a photo here to search the catalogue. Your file stays in this browser.')}<input hidden id="file" type="file" accept="image/*"><span id="progress"></span></label>`}
async function similar(file){
 if(!file)return
 $('#progress').textContent=t('Searching…')
 try{
 let image=await createImageBitmap(file),canvas=document.createElement('canvas');canvas.width=canvas.height=8;let c=canvas.getContext('2d');c.drawImage(image,0,0,8,8);image.close()
 let px=c.getImageData(0,0,8,8).data.filter((v,i)=>i%4!==3),raw=new Uint8Array(await (await fetch('/visual.bin')).arrayBuffer()),sc=new Map()
 if(raw.length%194)throw Error()
 for(let k=0;k<raw.length;k+=194){let n=raw[k]+raw[k+1]*256,s=0;for(let j=0;j<192;j++)s+=(px[j]-raw[k+2+j])**2;sc.set(n,Math.min(sc.get(n)??Infinity,s))}
 dist=new Map(all.map(d=>[d.i,Math.min(...[d.i,...d.alt].map(v=>sc.get(+v)??Infinity))]))
 if(crypto.subtle){
 let hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())),n=>n.toString(16).padStart(2,'0')).join('')
 for(let key of (await json('matches'))[hash]||[])dist.set(key,-1)
 }
 q=order='';cat=-1;amount=0;only=false;$('.search input').value='';$('#progress').textContent=file.name;if($('.cats'))$('.cats').outerHTML=categories();update();$('#results').scrollIntoView()
 }catch{$('#progress').textContent=t('Try a JPG or PNG.')}
}
let gallery=[],ix=0
function large(i){ix=(i+gallery.length)%gallery.length;show(`<div class="zoom">${icon('chevron-left','backPhoto','Previous')}<img src="${esc(gallery[ix])}" alt="Photo ${ix+1}">${icon('chevron-right','nextPhoto','Next')}</div><center>${ix+1} / ${gallery.length}</center>`)}
function thumbnails(a,offset){return a.map((src,j)=>`<button data-do="zoom:${offset+j}"><img src="${esc(src)}" alt="Photo ${j+1}" loading="lazy" referrerpolicy="no-referrer"></button>`).join('')}
async function detail(){
 const d=find(id);const label=d.ref?(d.source==='sharedNote'?L.history.sharedPhoto:L.history.reference):t('QC photos');let [pics,qc]=(await galleries())[id];pics=[...new Set([d.img,...pics])];gallery=pics.concat(qc)
 main.innerHTML=`<div class="crumb">${link('',t('Home'))} / ${link(slugs[d.c],category(d.c))} / ${d.w}</div><div class="detail"><div><div class="big"><button data-do="zoom:0">${photo(d)}</button>${icon('chevron-left','prevPic','Previous')}${icon('chevron-right','nextPic','Next')}</div><div class="thumbs">${thumbnails(pics,0)}</div></div><div><h1>${title(d)}</h1><p>${t('Product ID')} · ${d.w}</p><h2 id="quote">${price(d)}</h2><div class="actions">${pay(d)}${heart(d)}${icon('scale','add:'+d.i,t('Compare'))}</div><p>${t('Reference price before shipping. Confirm the selected size, colour and total on LitBuy.')}</p><p>${coupons} · ${link('how-to-buy')}</p><a href="#qc">${esc(label)} (${qc.length})</a><div id="variants"></div></div></div><section id="qc" class="qcgroup"><h2>${esc(label)} · ${qc.length}</h2><p>${d.source?esc(L.history[d.source]):t(qc.length?'Archived warehouse photos. Your order may differ.':'No warehouse QC available. These are listing photos.')}</p><div class="thumbs">${qc.length?thumbnails(qc,pics.length):thumbnails(pics,0)}</div></section>`
 stylesFor(d,pics)
 if(pics.length<2)document.querySelectorAll('.big .round').forEach(b=>b.remove())
 if(params.has('qc'))$('#qc').scrollIntoView()
 let pos=0
 function slide(v){pos=(v+pics.length)%pics.length;$('.big button').dataset.do='zoom:'+pos;$('.big img').src=pics[pos];$('.big img').alt=d.t;document.querySelectorAll('.variants button').forEach(b=>b.setAttribute('aria-pressed','false'));if($('#variants output'))$('#variants output').textContent=''}
 if(pics.length>1){$('.big [data-do="prevPic"]').onclick=()=>slide(pos-1);$('.big [data-do="nextPic"]').onclick=()=>slide(pos+1)}
}
const uploads=['image-search','request-product'].includes(path)
const headline=`<h1>LitBuy Spreadsheet <em>PRO</em></h1>`
const {walk}=await import('/walk.js')
const checkoutCopy={
de:'Zahle jetzt die Ware. Der internationale Versand wird später berechnet.',fr:'Réglez les articles. Les frais de livraison internationale seront à payer plus tard.',es:'Paga los productos. El envío internacional se paga después.',it:'Paga gli articoli. La spedizione internazionale si paga in seguito.',pt:'Pague os produtos agora. O envio internacional é pago depois.',nl:'Betaal de artikelen. Internationale verzendkosten betaal je later.',pl:'Zapłać za produkty. Wysyłkę międzynarodową opłacisz później.',sv:'Betala för varorna nu. Utrikesfrakten betalas senare.',da:'Betal for varerne nu. International fragt betales senere.',no:'Betal for varene. Internasjonal frakt betales senere.',fi:'Maksa tuotteet nyt. Kansainvälisen toimituksen maksat myöhemmin.',ro:'Achită produsele. Transportul internațional se plătește ulterior.',cs:'Zaplaťte za zboží. Mezinárodní dopravu zaplatíte později.',hu:'Fizesd ki a termékeket. A nemzetközi szállítást később fizeted.',el:'Πλήρωσε τα προϊόντα. Τα διεθνή μεταφορικά πληρώνονται αργότερα.',tr:'Ürünleri ödeyin. Uluslararası kargo ücreti daha sonra ödenir.',uk:'Оплатіть товари. Міжнародну доставку оплатите пізніше.',ja:'商品の代金を支払います。国際送料は後で別途支払います。',ko:'상품 금액을 결제하세요. 국제 배송비는 나중에 별도로 결제합니다.',ar:'ادفع ثمن المنتجات الآن. ستدفع رسوم الشحن الدولي لاحقًا.'}
const tutorials=walk.map(([file,h,p,zh,zp],j)=>{
 const i=[0,1,2,2,2,3,4,5,6][j]
 const sentences=L.steps[2].split(/(?<=[.。])\s*/)
 const local=j===2?sentences.slice(0,2).join(' '):j===3?sentences.slice(2).join(' ')||L.steps[2]:j===4?checkoutCopy[lang]:L.steps[i]
 return [file,lang==='en'?h:lang==='zh'?zh:[L.stepTitles[0],L.stepTitles[1],...labels[lang].slice(1,4),...L.stepTitles.slice(3)][j],lang==='en'?p:lang==='zh'?zp:local.replaceAll('7868172389','7850735532')]
})
function walkthrough(compact){
 return `<div class="lesson ${compact?'brief':'expanded'}" role="region" aria-label="${t('How to buy')}"><div class="steps9">${tutorials.map(([,h,p],i)=>`<div id="step-${i+1}"><button data-do="jump:${i}" aria-controls="guidePhoto"><b>${i+1}</b><span><strong>${esc(h)}</strong><span class="steptext">${esc(p)}</span></span></button></div>`).join('')}</div><div class="photoWrap"><div class="stage" id="guidePhoto">${tutorials.map(([file,h],i)=>`<article class="frame" ${i?'inert':''}><button class="shot" data-do="tutorial:${i}" aria-label="${esc(h)}"><img src="/guide/${file}" alt="${esc(h)}"><span>${I('maximize-2')}</span></button></article>`).join('')}</div><div class="switches">${icon('chevron-left','earlier',t('Previous'))}<button data-do="toggleGuide" class="round"></button>${icon('chevron-right','later',t('Next'))}<b class="pos">1 / 9</b></div></div></div>`
}
function startGuide(){
 const root=$('.lesson')
 if(!root)return
 const frames=[...root.querySelectorAll('.frame')],dots=[...root.querySelectorAll('.steps9 button')],toggle=root.querySelector('[data-do=toggleGuide]'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let index=0,paused=reduce.matches,timer,origin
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
  if(home){
   const list=root.querySelector('.steps9'),item=dots[index]
   const offset=item.getBoundingClientRect().top-list.getBoundingClientRect().top
   if(offset<0||offset+item.offsetHeight>list.clientHeight)
    list.scrollTo({top:list.scrollTop+offset-8,behavior:animate&&!reduce.matches?'smooth':'instant'})
  }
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
 root.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();let d=e.key==='ArrowUp'?-1:1;go(index+d,d)}}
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
 function atHash(){go(Math.max(0,Math.min(8,(+location.hash.split('step-')[1]||1)-1)),1,false)}
 window.addEventListener('hashchange',atHash)
 atHash();updatePlay()
}
function previewStep(n){ix=(n+9)%9;
 const i=(n+9)%9,[file,h,p]=tutorials[i]
 show(`<div class="tutorial"><div class="stepbar">${icon('chevron-left','tutorial:'+((i+8)%9),t('Previous'))}<b>${i+1} / 9</b>${icon('chevron-right','tutorial:'+((i+1)%9),t('Next'))}</div><h2>${esc(h)}</h2><p>${esc(p)}</p><img src="/guide/${file}" alt="${esc(h)}"></div>`)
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
 const action=i===1?'<a href="https://litbuy.com/pages/forwarding/index" target="_blank" rel="noopener">LitBuy · '+esc(L.services[3])+' ↗</a>':i===5?'<a href="https://litbuy.com/shipping-estimate" target="_blank" rel="noopener">'+esc(t('Estimate international shipping'))+' ↗</a>':''
 show(`<section class="serviceDetail" dir="auto"><h2 id="serviceTitle">${esc(L.services[1+i*2])}</h2>${questions.map(n=>`<h3>${esc(L.faq[n][0])}</h3><p>${esc(L.faq[n][1])}</p>`).join('')}<div><a href="/how-to-buy/#step-${step+1}">${esc(tutorials[step][1])} →</a>${action}</div></section>`)
 dlg.setAttribute('aria-labelledby','serviceTitle')
 dlg.addEventListener('close',()=>dlg.removeAttribute('aria-labelledby'),{once:true})
}
function homeFAQ(){
 return `<section class="homefaq"><div class="top"><h2>${esc(t('FAQ'))}</h2>${link('faq',t('View all')+' (21)')}</div><div class="faqGrid">${[0,9,10,4,7,2,3,14].map(i=>L.faq[i]).map(([h,p])=>`<details><summary>${esc(h)}${I('plus')}</summary><p>${esc(p)}</p></details>`).join('')}</div></section>`
}
function homeTop(){
 const lead=lang==='en'?intro:lang==='zh'?'优先浏览运动鞋、卫衣和短袖，比较商品价格，查看已有的仓库实拍，再前往 LitBuy 选款购买。':t('Explore 8,087 finds, compare prices and check QC photos.').replace(/8[,.\s]?087/,'8,085')
 return `<div class="lead"><div class="heroCopy">${headline}<p>${esc(lead)}</p>${search()}</div></div>`
}
function homeGuide(){
 return `<section class="how"><div class="top"><h2>${t('How to buy')}</h2><div class="actions">${link('how-to-buy',t('Open the guide'))}</div></div>${walkthrough(true)}</section>`
}
function info(){
 let body=''
 if(path==='compare')body=compare.length?`<div class="compare">${compare.map(find).map(d=>`<div><a href="${url(d)}">${photo(d)}<h3>${title(d)}</h3></a><h2>${price(d)}</h2><p>${category(d.c)}</p><p>${t('Product ID')} · ${d.w}</p><p>${t('QC photos')} · ${d.n}</p>${pay(d)}${icon('trash-2','add:'+d.i,'Remove')}</div>`).join('')}</div>`:`${I('scale')} ${t('Compare')} · ${link('shop',t('Choose a product'))}`
 if(path==='blog')body=posts(10)
 if(path.startsWith('blog/'))body=L.posts[+path.split('/')[1]-1].map(p=>`<p>${esc(p)}</p>`).join('')+link('blog')
 if(path==='how-to-buy')body=`<div class="sources">${join}<a href="https://litbuy.com/static/no-redirect/guides/how-to-order.html" target="_blank" rel="noopener">${t('Official ordering guide')}</a><a href="https://litbuy.com/shipping-estimate">${t('Estimate international shipping')}</a></div>${walkthrough(false)}`
 if(path==='faq')body=listFAQ(21)
 if(path==='privacy')body=`<div dir="auto"><p>${esc(t('Independent guide. We may earn a commission from referral links. USD estimates exclude international shipping. Confirm prices on LitBuy.'))}</p><p>${esc(t('storage'))}</p><p>${esc(t('orders'))}</p></div>`
 main.innerHTML=`<section class="${['compare','blog','how-to-buy'].includes(path)?'':'reading'}"><h1>${t(pages[path])}</h1>${body}</section>`
}
if(prod)await detail()
else if(['blog','faq','how-to-buy','privacy','compare'].includes(path)||path.startsWith('blog/'))info()
else{
 if(path==='qc-photos')await galleries()
 const tabs=path==='qc-photos'?`<nav class="archiveTabs"><a href="/qc-photos/" aria-current="${!refs}">${t('QC photos')} · ${all.filter(d=>d.n).length}</a><a href="/qc-photos/?references=1" aria-current="${refs}">${L.history.reference} · ${all.filter(d=>d.ref).length}</a></nav>`:''
 main.innerHTML=(home?homeTop():`<div class="sub"><h1>${slugs.includes(path)?category(cat):t(pages[path])}</h1>${search()}</div>${uploads?upload():''}`)+tabs+categories()+`<div id="results"></div>`+(home?brandWall(all,lang)+homeGuide()+homeFAQ()+services():'')
 if(uploads&&history.state?.ranking instanceof Map){
  dist=history.state.ranking
  $('#progress').textContent=history.state.label||''
 }
 render()
 $('.search').onsubmit=e=>{e.preventDefault();q=$('.search input').value.trim();q=searchText(q);
 if(weidian.has(q)&&!filter().length){location.assign('/shop/?q='+encodeURIComponent(q));return}
 if(uploads)$('#progress').textContent=''
 if(home&&!q){location.assign('/shop/');return}dist=null;order='';update();$('#results').scrollIntoView()}
 if(uploads){$('#file').onchange=e=>{const file=e.target.files[0];e.target.value='';if(file)similar(file)};$('.drop').ondragover=e=>e.preventDefault();$('.drop').ondrop=e=>{e.preventDefault();similar(e.dataTransfer.files[0])}}
}
status()
startGuide()
document.onchange=e=>{if(e.target.id==='budget'){amount=+e.target.value;update()}if(e.target.id==='sort'){order=e.target.value;update()}}
document.onclick=e=>{
 let a=e.target.closest('[data-cat]');if(a&&(path==='spreadsheet'||uploads||path==='qc-photos'||path==='saved'||path==='shop'||path==='under-30'||path==='new')){e.preventDefault();cat=+a.dataset.cat;if($('.cats'))$('.cats').outerHTML=categories();update();return}
 if(e.target===dlg)dlg.close()
 let b=e.target.closest('[data-do]');if(!b)return
 let [op,v]=b.dataset.do.split(':')
 if(op==='service')serviceDetail(+v)
 if(op==='tutorial')previewStep(+v)
 if(op==='close')dlg.close()
 if(op==='languageMenu'||op==='currencyMenu')popupSettings(op==='languageMenu'?'lang':'money')
 if(op==='lang'||op==='money'){localStorage[op==='lang'?'language':op]=v;location.reload()}
 if(op==='menu')show(`<div class="mobileNav">${nav}${link('shop')}${link('saved')}${link('compare')}${join}</div>`)
 if(op==='zoom')large(+v)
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
 if(op==='reset'){if(uploads)$('#progress').textContent='';brand=null;if(home)window.scrollTo({top:0});amount=0;q=order='';dist=null;only=false;cat=slugs.indexOf(path);$('.search input').value='';if($('.cats'))$('.cats').outerHTML=categories();update()}
}
document.onkeydown=e=>{if(dlg.open&&$('.tutorial')&&['ArrowLeft','ArrowRight'].includes(e.key))$('.stepbar button:'+(e.key==='ArrowLeft'?'first':'last')+'-child').click()
 if(dlg.open&&$('.zoom')&&e.key.startsWith('Arrow'))large(ix+(e.key==='ArrowLeft'?-1:1))}


const field=$('.search input')
if(field){
 const form=field.closest('form')
 form.insertAdjacentHTML('beforeend','<div id="hints" hidden></div>')
 const hints=$('#hints')
 function shortHint(){field.placeholder=innerWidth<760?labels[lang][0]:t('Search products, brands or Weidian ID')}
 shortHint();window.addEventListener('resize',shortHint)
 field.addEventListener('input',()=>{
  const v=norm(searchText(field.value))
  let a=weidian.has(v)?[weidian.get(v)]:v?all.filter(d=>(!brand||brand.matches(d))&&norm([d.i,d.w,d.t,cats[d.c],category(d.c),L.titles?.[d.i]].join(' ')).includes(v)).slice(0,4):[]
  hints.innerHTML=a.map(d=>`<a href="${url(d)}">${photo(d)}<span>${title(d)}</span><b>${price(d)}</b></a>`).join('')
  hints.hidden=!a.length
 })
 form.addEventListener('submit',()=>hints.hidden=true)
 field.addEventListener('keydown',e=>{if(e.key==='Escape')hints.hidden=true})
 document.addEventListener('click',e=>{if(!form.contains(e.target))hints.hidden=true})
}
