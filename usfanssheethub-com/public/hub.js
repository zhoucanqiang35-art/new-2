const languages={'en':'English','zh-CN':'简体中文',de:'Deutsch',fr:'Français',es:'Español',it:'Italiano',pt:'Português',nl:'Nederlands',pl:'Polski',sv:'Svenska',da:'Dansk',no:'Norsk',fi:'Suomi',cs:'Čeština',ro:'Română',hu:'Magyar',el:'Ελληνικά',tr:'Türkçe',ru:'Русский',ja:'日本語',ko:'한국어',ar:'العربية'}
const page=location.pathname.split('/')[1],params=new URLSearchParams(location.search);let lang=Object.hasOwn(languages,localStorage.hubLang)?localStorage.hubLang:'en',main=el('main')
let formatter=new Intl.NumberFormat(lang,{style:'currency',currency})
const keys=['Shoes','Hoodies','Jackets','Pants','T-Shirts','Headwear','Electronics','Accessories','Sets','Jerseys','Other items']
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const T=k=>dict[k]||k,link=(u,t)=>`<a href="/${u}/" class="${page===u?'current':''}">${t}</a>`,get=async url=>{let r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error();return r.json()}
const buyURL=x=>'https://usfans.com/product/3/'+x.w
const fresh=x=>x.ts&&Date.now()-x.ts<45000,usd=x=>currency==='CNY'?x.p/rate:Number((x.p/7.26).toFixed(2)),price=x=>x.p===20028?'—':money(usd(x)),url=x=>'/product/?id='+x.id,unit=x=>`<span data-value="${x.id}">${price(x)}</span>`,stat=x=>`<small data-state="${x.id}">${T(fresh(x)?'Verified':'Reference price')}</small>`
let db,by,dict,watching=[],list=[],seq=0,offset=0,sorting='new',filter='',term='',running=false,remote=[],imageIds=null,images=[],photoIndex=0
let localeRequest=0,hintTimer,stopLooks,productObserver,renderVersion=0
function remember(key,value){try{localStorage.setItem(key,value)}catch{}}
function setMoney(code){
 currency=code;rate=rates[code];formatter=new Intl.NumberFormat(lang,{style:'currency',currency})
}
function changeCurrency(code){
 if(!dict||!Object.hasOwn(rates,code)||code===currency)return
 setMoney(code);remember('hubCurrency',code)
 header()
 document.querySelectorAll('[data-value]').forEach(n=>{const x=by[n.dataset.value];if(x)n.textContent=price(x)})
 if(el('outfitTotal')){
  el('outfitTotal').textContent=outfitTotal()
  el('fitCurrency').textContent=currency
 }
}
function indexItem(x){
 x.index=norm([x.title,x.name,x.w,x.id,T(keys[x.c]),keys[x.c]].join(' '))+(x.brandIndex||'')
}
async function setLang(l){
 const ticket=++localeRequest
 if(!dict||l===lang||!Object.hasOwn(languages,l)){el('nav').removeAttribute('aria-busy');return}
 const full=db.length>1
 const nav=el('nav')
 nav.setAttribute('aria-busy','true')
 const [labels,titles]=await Promise.all([get('/i18n/'+l+'.json'),full?get('/titles/'+l+'.json'):null]).catch(()=>[])
 if(ticket!==localeRequest)return
 nav.removeAttribute('aria-busy')
 if(!labels||full&&titles?.length!==db.length){
  const retry=document.createElement('button')
  retry.textContent='↻ '+languages[l]
  retry.onclick=()=>{retry.remove();setLang(l)}
  el('langs').prepend(retry)
  toggleMenu(el('langs').previousElementSibling)
  return
 }
 const y=window.scrollY,photo=images[photoIndex]
 const open=[...main.querySelectorAll('details')].map(d=>d.open)
 const expanded=[...main.querySelectorAll('.expanded[id]')].map(s=>s.id)
 const draft=main.querySelector('.find input')?.value,oldDisplay=displayTerm()
 const fields=['faqInput','brandQuery'].map(id=>[id,el(id)?.value])
 const flags=['refsOnly','archiveOnly'].map(id=>[id,el(id)?.checked])
 const paused=el('toggleLook')?.getAttribute('aria-pressed')==='false'
 const query=term&&(findBrand(term)?.name||keys.find(k=>T(k)===term)||db.find(x=>x.title===term)?.name||term)
 const anchor=[...main.children].find(n=>n.getBoundingClientRect().bottom>0)
 const anchorTop=anchor?.getBoundingClientRect().top
 const pos=Array.from(main.children).indexOf(anchor)
 const version=++renderVersion
 lang=l;dict=labels;term=query;setMoney(currency);remember('hubLang',lang)
 db.forEach((x,i)=>{x.title=titles?.[i]||x.titles?.[l]||x.name;indexItem(x)})
 for(const b of brandMap)b.label=brandLabel(b.name)
 for(const id of saved)if(by[id]&&!db.includes(by[id]))delete by[id]
 clearInterval(hintTimer);stopLooks?.();productObserver?.disconnect()
 header()
 if(page)await openPage(true)
 else home(paused)
 if(version!==renderVersion)return
 hints()
 if(photo&&images.includes(photo))selectImage(images.indexOf(photo))
 for(const id of expanded)el(id)?.querySelector('.expandList')?.click()
 main.querySelectorAll('details').forEach((d,i)=>{d.open=!!open[i]})
 const input=main.querySelector('.find input')
 if(input&&draft!=null&&draft!==oldDisplay){input.value=draft;input.dispatchEvent(new Event('input'))}
 for(const [id,value] of fields)if(value&&el(id)){el(id).value=value;el(id).dispatchEvent(new Event('input'))}
 if(page==='qc'){for(const [id,value] of flags)el(id).checked=value;draw()}
 if(dialog.open&&dialog.onclose)collection()
 const next=main.children[pos]
 window.scrollTo({top:y&&next?window.scrollY+next.getBoundingClientRect().top-anchorTop:y,behavior:'instant'})
}
let visibleItems=[]
function updateWatch(items){
 const next=[...new Set(items)]
 if(watching.length===next.length&&next.every((x,i)=>watching[i]===x))return
 watching=next;refresh()
}
function watchSaved(items){
 dialog.onclose=()=>{dialog.onclose=null;updateWatch(visibleItems)}
 updateWatch([...items,...visibleItems])
}
function watch(a){
 visibleItems=a
 if(dialog.open&&dialog.onclose)updateWatch([...saved.map(id=>by[id]).filter(Boolean),...a])
 else updateWatch(a)
}
const priceWait=[1800,6000],failedPrices=new Map()
let priceTimer
function schedulePrices(){
 if(priceTimer)clearTimeout(priceTimer)
 priceTimer=null
 if(document.hidden||running)return
 let next=Infinity
 for(const [x,entry] of failedPrices){
  if(!watching.includes(x))failedPrices.delete(x)
  else if(entry.at<next&&entry.count<=priceWait.length)next=entry.at
 }
 if(Number.isFinite(next)){
  priceTimer=setTimeout(refresh,Math.max(0,next-Date.now()))
  priceTimer.unref?.()
 }
}
async function priceRows(a){
 try{
  const options={cache:'no-store'}
  if(typeof AbortSignal!=='undefined'&&AbortSignal.timeout)options.signal=AbortSignal.timeout(19000)
  const r=await fetch('/api/prices?ids='+a.map(x=>x.id),options)
  if(r.ok)return {rows:await r.json()}
  const wait=r.headers?.get('retry-after')
  if(wait)return {delay:Math.max(30000,Number(wait)*1000||Date.parse(wait)-Date.now()||30000)}
  if(r.status>=400&&r.status<500&&r.status!==408)return {delay:60000}
 }catch{}
 return {}
}
async function refresh(){
 if(running||document.hidden)return
 running=true
 const batch=watching
 try{
 for(let j=0;j<batch.length&&batch===watching;j+=5){
 let a=batch.slice(j,j+5).filter(x=>failedPrices.has(x)?failedPrices.get(x).at<=Date.now():!x.ts||Date.now()-x.ts>24000)
 if(!a.length)continue
 const {rows:r,delay}=await priceRows(a)
 for(let x of a){
 let row=Array.isArray(r)&&r.find(y=>y?.id===x.id)
 if(row&&row.w===x.w&&Number.isFinite(row.value)&&row.value>0&&row.value<100000&&row.value!==20028&&Number.isFinite(row.time)&&Math.abs(Date.now()-row.time)<45000){failedPrices.delete(x);x.p=row.value;x.ts=row.time;if(Array.isArray(row.images))x.more=row.images}
 else {
 x.ts=0
 const count=delay?priceWait.length+1:(failedPrices.get(x)?.count||0)+1
 failedPrices.set(x,{count,at:Date.now()+(delay||priceWait[count-1]||24000)})
 }
 document.querySelectorAll('[data-value="'+x.id+'"]').forEach(n=>n.textContent=price(x))
 document.querySelectorAll('[data-state="'+x.id+'"]').forEach(n=>n.textContent=T(fresh(x)?'Verified':'Reference price'))
 }

 if(!page&&el('outfitTotal'))el('outfitTotal').textContent=outfitTotal()
 if(page==='product'&&a.includes(activeItem)&&activeItem?.more)gallery(activeItem)
 }
 }finally{running=false;schedulePrices();if(batch!==watching)setTimeout(refresh,50)}
}
window.addEventListener('online',()=>{
 for(const entry of failedPrices.values())if(entry.count<=priceWait.length)entry.at=0
 refresh()
})
window.addEventListener('pageshow',e=>{if(e.persisted){
 changeCurrency(localStorage.hubCurrency||'USD')
 setLang(localStorage.hubLang||'en')
 refresh()
}});setInterval(refresh,30000);document.addEventListener('visibilitychange',refresh)
function exactQuery(q){
 return /\b\d{9,12}\b/.test(q)||/^#?\d{1,6}$/.test(q)||/^https?:\/\//i.test(q)
}
function resetForDirectLookup(){
 if(!exactQuery(term))return
 filter='';selectedBrand=null
 if(el('cat'))el('cat').value=''
 if(el('brandQuery'))el('brandQuery').value=''
}
function displayTerm(){
 if(!term)return ''
 return findBrand(term)?.label||(keys.includes(term)?T(term):db.find(x=>x.name===term)?.title||term)
}
function form(){return `<form class="find" action="/spreadsheet/"><input type="search" required name="q" aria-label="${T('Search')}" placeholder="${T('Search products, paste a link or ID')}" value="${esc(displayTerm())}"><button>${T('Search')}</button><a href="/image-search/" aria-label="${esc(T('Image search'))}" title="${esc(T('Image search'))}"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h4l2-3h6l2 3h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/></svg><span>${T('Image search')}</span></a></form>`}
function albumFor(x){return x.qc.length?x.qc:(x.sharedPhotos||[])}
function reference(x){return x.kind==='gallery'||!!x.sharedPhotos?.length}
function provenance(x){return T(x.sharedPhotos?.length?'sharedNote':x.coverRef?'coverRef':x.kind==='gallery'?'inspectRef':'archiveQC')}
function photoTag(x){return x.sharedPhotos?.length?T('sharedPhoto'):reference(x)?'QC*':'QC'}
// Read only a small sample. The original media and the zoom view stay untouched.
function measureCover(pixels,w,h){
 const nearWhite=i=>pixels[i+3]<32||Math.min(pixels[i],pixels[i+1],pixels[i+2])>=245
 let plain=0,edges=0,left=w,top=h,right=-1,bottom=-1
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=4*(w*y+x),white=nearWhite(i)
  if(x===0||y===0||x===w-1||y===h-1){edges++;if(white)plain++}
  if(white)continue
  left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)
 }
 if(plain<edges*.91||right<left||bottom<top)return null
 const size=Math.max(w,h),extent=Math.max(right-left+1,bottom-top+1)
 if(extent<size*.32||Math.min(right-left+1,bottom-top+1)<size*.1)return null
 const scale=Math.min(1.48,.79*size/extent)
 return [scale,50*scale*(w-left-right-1)/size,50*scale*(h-top-bottom-1)/size]
}
function fitCover(img){
 if(!img.naturalWidth||!img.naturalHeight)return
 const cv=document.createElement('canvas'),ratio=96/Math.max(img.naturalWidth,img.naturalHeight)
 const w=cv.width=Math.max(1,Math.round(img.naturalWidth*ratio))
 const h=cv.height=Math.max(1,Math.round(img.naturalHeight*ratio))
 try{
  const ctx=cv.getContext('2d')
  ctx.drawImage(img,0,0,w,h)
  const bounds=measureCover(ctx.getImageData(0,0,w,h).data,w,h)
  if(!bounds)return
  const [scale,x,y]=bounds
  img.style.transform='translate('+x+'%,'+y+'%) scale('+scale+')'
  img.classList.add('plainCover')
 }catch{ /* Cross-origin or unsupported images keep the complete contain view. */ }
}
function coverAttrs(src){
 return 'class="productCover" onload="fitCover(this)"'+(src.startsWith('https://findspreadsheet.com/uploads/')?' crossorigin="anonymous" onerror="this.onerror=null;this.removeAttribute(\'crossorigin\');this.src=this.getAttribute(\'src\')"':'')
}
function card(x,priority=false){
 const photos=albumFor(x)
 const badge=photos.length?'<em class="qctag" title="'+esc(provenance(x))+'">'+esc(photoTag(x))+' · '+photos.length+'</em>':''
 return `<a class="tile" href="${url(x)}"><div>${badge}<img ${page==='qc'?'':coverAttrs(x.img)} loading="${priority===true?'eager':'lazy'}" referrerpolicy="no-referrer" src="${esc(page==='qc'&&photos.length?photos[0]:x.img)}" alt="${esc(x.title)}"></div><span>${esc(x.title)}</span><b>${unit(x)}</b> ${stat(x)}</a>`
}
const brandList=['Nike','Jordan','adidas','New Balance','ASICS','Ralph Lauren','Supreme','The North Face','Moncler','Stüssy','Essentials','Carhartt','Dior','Louis Vuitton','Gucci','Burberry','Balenciaga','Prada','Chanel','Chrome Hearts','BAPE','Stone Island','Lacoste','Corteiz','Trapstar','AMIRI','Puma','Yeezy','Loewe','Canada Goose','Fendi','Off-White','Palm Angels','Denim Tears','Versace','Hellstar','Timberland','UGG','Converse','Vans','Salomon','Oakley','Patagonia','Arcteryx','Casablanca','Rhude','Maison Margiela','Ami Paris','Balmain','Celine','Miu Miu','Goyard','Birkenstock','Tommy Hilfiger','Coach','Lululemon','Mizuno','Crocs','Under Armour','Reebok','Onitsuka Tiger']
const localizedBrands={"zh-CN": ["耐克", "乔丹", "阿迪达斯", "新百伦", "亚瑟士", "拉夫劳伦", "Supreme", "北面", "盟可睐", "斯图西", "Essentials", "卡哈特", "迪奥", "路易威登", "古驰", "博柏利", "巴黎世家", "普拉达", "香奈儿", "克罗心", "BAPE", "石头岛", "拉科斯特", "Corteiz", "Trapstar", "阿米里", "彪马", "椰子", "罗意威", "加拿大鹅", "芬迪", "Off-White", "Palm Angels", "Denim Tears", "范思哲", "Hellstar", "添柏岚", "UGG", "匡威", "万斯", "萨洛蒙", "欧克利", "巴塔哥尼亚", "始祖鸟", "卡萨布兰卡", "Rhude", "梅森马吉拉", "AMI 巴黎", "巴尔曼", "思琳", "缪缪", "戈雅", "勃肯", "汤米希尔费格", "蔻驰", "露露乐蒙", "美津浓", "卡骆驰", "安德玛", "锐步", "鬼塚虎"], "ja": ["ナイキ", "ジョーダン", "アディダス", "ニューバランス", "アシックス", "ラルフ ローレン", "シュプリーム", "ザ・ノース・フェイス", "モンクレール", "ステューシー", "エッセンシャルズ", "カーハート", "ディオール", "ルイ・ヴィトン", "グッチ", "バーバリー", "バレンシアガ", "プラダ", "シャネル", "クロムハーツ", "ベイプ", "ストーンアイランド", "ラコステ", "コーテイズ", "トラップスター", "アミリ", "プーマ", "イージー", "ロエベ", "カナダグース", "フェンディ", "オフホワイト", "パーム・エンジェルス", "デニム ティアーズ", "ヴェルサーチェ", "ヘルスター", "ティンバーランド", "アグ", "コンバース", "ヴァンズ", "サロモン", "オークリー", "パタゴニア", "アークテリクス", "カサブランカ", "ルード", "メゾン マルジェラ", "アミ パリ", "バルマン", "セリーヌ", "ミュウミュウ", "ゴヤール", "ビルケンシュトック", "トミー ヒルフィガー", "コーチ", "ルルレモン", "ミズノ", "クロックス", "アンダーアーマー", "リーボック", "オニツカタイガー"], "ko": ["나이키", "조던", "아디다스", "뉴발란스", "아식스", "랄프 로렌", "슈프림", "노스페이스", "몽클레르", "스투시", "에센셜", "칼하트", "디올", "루이 비통", "구찌", "버버리", "발렌시아가", "프라다", "샤넬", "크롬하츠", "베이프", "스톤 아일랜드", "라코스테", "코르테이즈", "트랩스타", "아미리", "푸마", "이지", "로에베", "캐나다구스", "펜디", "오프화이트", "팜 엔젤스", "데님 티어스", "베르사체", "헬스타", "팀버랜드", "어그", "컨버스", "반스", "살로몬", "오클리", "파타고니아", "아크테릭스", "카사블랑카", "루드", "메종 마르지엘라", "아미 파리", "발망", "셀린느", "미우미우", "고야드", "버켄스탁", "타미 힐피거", "코치", "룰루레몬", "미즈노", "크록스", "언더아머", "리복", "오니츠카 타이거"], "ar": ["نايكي", "جوردن", "أديداس", "نيو بالانس", "أسيكس", "رالف لورين", "سوبريم", "ذا نورث فيس", "مونكلير", "ستوسي", "إسنشالز", "كارهارت", "ديور", "لويس فويتون", "غوتشي", "بربري", "بالنسياغا", "برادا", "شانيل", "كروم هارتس", "بايب", "ستون آيلاند", "لاكوست", "كورتيز", "تراب ستار", "أميري", "بوما", "ييزي", "لويفي", "كندا غوس", "فندي", "أوف وايت", "بالم أنجلز", "دينم تيرز", "فيرساتشي", "هيل ستار", "تيمبرلاند", "أغ", "كونفرس", "فانز", "سالومون", "أوكلي", "باتاغونيا", "أركتيريكس", "كازابلانكا", "رود", "ميزون مارجيلا", "آمي باريس", "بالمان", "سيلين", "ميو ميو", "غويارد", "بيركنستوك", "تومي هيلفيغر", "كوتش", "لولوليمون", "ميزونو", "كروكس", "أندر آرمور", "ريبوك", "أونيتسوكا تايغر"], "ru": ["Найк", "Джордан", "Адидас", "Нью Баланс", "Асикс", "Ральф Лорен", "Суприм", "Норт Фейс", "Монклер", "Стюсси", "Эссеншиалс", "Кархартт", "Диор", "Луи Виттон", "Гуччи", "Барберри", "Баленсиага", "Прада", "Шанель", "Кром Хартс", "Бейп", "Стоун Айленд", "Лакост", "Кортез", "Трапстар", "Амири", "Пума", "Изи", "Лоэве", "Канада Гус", "Фенди", "Офф-Уайт", "Палм Энджелс", "Деним Тирс", "Версаче", "Хеллстар", "Тимберленд", "Угг", "Конверс", "Ванс", "Саломон", "Окли", "Патагония", "Арктерикс", "Касабланка", "Руд", "Мезон Маржела", "Ами Пари", "Бальман", "Селин", "Миу Миу", "Гояр", "Биркеншток", "Томми Хилфигер", "Коуч", "Лулулемон", "Мизуно", "Крокс", "Андер Армор", "Рибок", "Оницука Тайгер"], "el": ["Νάικι", "Τζόρνταν", "Αντίντας", "Νιου Μπάλανς", "Άσικς", "Ραλφ Λόρεν", "Σουπρίμ", "Δε Νορθ Φέις", "Μονκλέρ", "Στούσι", "Εσένσιαλς", "Κάρχαρτ", "Ντιόρ", "Λουί Βιτόν", "Γκούτσι", "Μπέρμπερι", "Μπαλενσιάγκα", "Πράντα", "Σανέλ", "Κρομ Χαρτς", "Μπέιπ", "Στόουν Άιλαντ", "Λακόστ", "Κορτέιζ", "Τραπστάρ", "Αμίρι", "Πούμα", "Γίζι", "Λοέβε", "Κάναντα Γκους", "Φέντι", "Οφ Γουάιτ", "Παλμ Έιντζελς", "Ντένιμ Τιρς", "Βερσάτσε", "Χελστάρ", "Τίμπερλαντ", "Αγκ", "Κόνβερς", "Βανς", "Σάλομον", "Όκλεϊ", "Παταγόνια", "Αρκτέριξ", "Καζαμπλάνκα", "Ρουντ", "Μεζόν Μαργκελά", "Αμί Παρί", "Μπαλμέν", "Σελίν", "Μίου Μίου", "Γκογιάρ", "Μπίρκενστοκ", "Τόμι Χίλφιγκερ", "Κόουτς", "Λουλούλεμον", "Μιζούνο", "Κροκς", "Άντερ Άρμορ", "Ρίμποκ", "Ονιτσούκα Τάιγκερ"]}
brandList.push(...["ALYX", "Acne Studios", "Alexander McQueen", "Alo Yoga", "Apple", "Armani", "Bally", "Bose", "Bottega Veneta", "Broken Planet", "Bulgari", "CP Company", "Cactus Jack", "Calvin Klein", "Carsicko", "Cartier", "Champion", "Comme des Garçons", "Dickies", "Diesel", "Dolce & Gabbana", "Dr. Martens", "Drew House", "Dsquared2", "Dyson", "ERD", "Eric Emanuel", "Fear of God", "Ferragamo", "GAP", "Gallery Dept", "Givenchy", "Godspeed", "Golden Goose", "Hermès", "Hoka", "Hugo Boss", "JBL", "KAWS", "Kenzo", "Kipling", "LEGO", "Lanvin", "Longchamp", "Loro Piana", "Louboutin", "MLB", "Marc Jacobs", "Minus Two", "Moose Knuckles", "Moschino", "NBA", "New Era", "Nocta", "Omega", "On Cloud", "On Running", "PSD", "Palace", "Patek Philippe", "Philipp Plein", "Ray-Ban", "Represent", "Rick Owens", "Rolex", "Sacai", "Saint Laurent", "Saint Michael", "Samsung", "Saucony", "Scuffers", "Sony", "Sp5der", "Swarovski", "Syna World", "The Row", "Thom Browne", "Tom Ford", "Travis Scott", "Umbro", "Undercover", "Valentino", "Van Cleef", "Vetements", "Vivienne Westwood", "Vlone", "Wales Bonner", "Zegna"])
for(const [locale,labels]of Object.entries(localizedBrands))labels.push(...(locale==='zh-CN'?["ALYX", "Acne Studios", "亚历山大·麦昆", "Alo Yoga", "苹果", "阿玛尼", "Bally", "Bose", "葆蝶家", "Broken Planet", "宝格丽", "CP Company", "Cactus Jack", "卡尔文·克莱恩", "Carsicko", "卡地亚", "Champion", "Comme des Garçons", "Dickies", "Diesel", "杜嘉班纳", "Dr. Martens", "Drew House", "Dsquared2", "戴森", "ERD", "Eric Emanuel", "Fear of God", "菲拉格慕", "GAP", "Gallery Dept", "纪梵希", "Godspeed", "Golden Goose", "爱马仕", "霍卡", "Hugo Boss", "JBL", "KAWS", "Kenzo", "Kipling", "乐高", "Lanvin", "Longchamp", "Loro Piana", "Louboutin", "MLB", "Marc Jacobs", "Minus Two", "Moose Knuckles", "Moschino", "NBA", "纽亦华", "Nocta", "欧米茄", "On Cloud", "On Running", "PSD", "Palace", "百达翡丽", "Philipp Plein", "雷朋", "Represent", "Rick Owens", "劳力士", "Sacai", "圣罗兰", "Saint Michael", "三星", "Saucony", "Scuffers", "索尼", "Sp5der", "施华洛世奇", "Syna World", "The Row", "Thom Browne", "汤姆·福特", "Travis Scott", "Umbro", "Undercover", "华伦天奴", "Van Cleef", "Vetements", "薇薇安·威斯特伍德", "Vlone", "Wales Bonner", "Zegna"]:brandList.slice(61)))
const brandLabel=name=>localizedBrands[lang]?.[brandList.indexOf(name)]||name
let brandMap=[],hintIndex=0
function buildBrands(){
 const titles=db.map(x=>' '+norm(x.name)+' ')
 brandMap=brandList.map((name,j)=>{
 const aliases=[norm(name),...({'Stone Island':['stone lsland'],'Louis Vuitton':['lv'],'Alo Yoga':['alo'],Bulgari:['bvlgari'],'Gallery Dept':['gallery dept'],BAPE:['a bathing ape','bathing ape'],'Off-White':['offwhite'],Arcteryx:['arc teryx'],Stüssy:['stussy']}[name]||[])]
 const searches=new Set([...aliases,...Object.values(localizedBrands).map(v=>norm(v[j])),...({Nike:['耐克'],Moncler:['蒙口'],adidas:['阿迪'],Crocs:['洞洞鞋'],Lacoste:['鳄鱼'],'New Balance':['纽巴伦']}[name]||[])])
 const ids=new Set(),extra=' '+[...searches].join(' ')
 titles.forEach((t,i)=>{if(aliases.some(a=>t.includes(' '+a+' '))){ids.add(db[i].id);db[i].index+=extra;db[i].brandIndex=(db[i].brandIndex||'')+extra}})
 return {name,label:brandLabel(name),ids,searches}
 }).filter(b=>b.ids.size)
}
function findBrand(q){const k=norm(q);return brandMap.find(b=>b.searches.has(k))}
function brands(all=false){return `<section class="directory"><div class="bar"><h2>${T('brands')}</h2>${all?'':link('brands',T('allBrands')+' →')}</div><div class="brandGrid">${brandMap.slice(0,all?Infinity:12).map(b=>`<a href="/spreadsheet/?brand=${encodeURIComponent(b.name)}" title="${esc(b.name)}"><strong dir="auto">${b.label}</strong><span>${b.ids.size.toLocaleString(lang)} ${T('Items')} ↗</span></a>`).join('')}</div></section>`}
function calls(){return `<div class="cta"><a href="/spreadsheet/">${T('browse')}</a><a href="/image-search/">${T('Image search')}</a></div>`}
function hero(){return `<section class="intro"><div class="box"><div class="introCopy"><div class="mastTitle"><h1>USFans ${T('Spreadsheet')}<span>.</span></h1><p>${T('intro')}</p></div><div class="mastSearch">${form()}<div class="quick"><a href="/spreadsheet/">${esc(T('allProducts'))} →</a>${['Nike','Jordan','New Balance','adidas','ASICS'].map(k=>`<a href="/spreadsheet/?brand=${encodeURIComponent(k)}">${esc(brandLabel(k))}</a>`).join('')}</div></div></div></div></section>`}
function hints(){
 const f=document.querySelector('.find input');if(!f)return
 const words=!page&&matchMedia('(max-width:780px)').matches?[brandLabel('New Balance')+' 9060',T('Shoes'),brandLabel('Jordan')+' 4',T('Weidian ID')]:[T('hint'),['Nike','Jordan','adidas'].map(brandLabel).join(' · '),T('Hoodies')+' · '+T('Shoes'),T('Weidian ID')+' 7868781997',brandLabel('New Balance')+' 9060']
 f.placeholder=words[0];const opts=document.createElement('datalist');opts.id='suggest';f.after(opts);f.setAttribute('list','suggest');f.autocomplete='off'
 function suggest(){const v=norm(f.value);let matches=[...brandMap.filter(b=>[...b.searches].some(a=>a.includes(v))).map(b=>b.label),...keys.map(T).filter(s=>norm(s).includes(v))];if(v)matches.push(...db.filter(x=>x.index.includes(v)).slice(0,8).map(x=>x.title));opts.replaceChildren(...[...new Set(matches)].slice(0,8).map(t=>new Option(t,t)))}
 suggest();f.addEventListener('input',suggest)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)hintTimer=setInterval(()=>{if(!f.value&&document.activeElement!==f)f.placeholder=words[++hintIndex%words.length]},2800)
}

function header(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr'
 el('nav').innerHTML=`<a class="brand" href="/"><img src="/usfans.webp" alt="USFans">Sheet Hub</a><div id="links">${link('spreadsheet',T('Spreadsheet'))}${link('brands',T('brands'))}${link('how-to-buy',T('Shopping Guide'))}${link('faq',T('FAQ'))}${link('qc','QC')}</div><button id="saved" aria-label="${esc(T('Saved'))} (${saved.length})" onclick="collection()">${icon('save')}${T('Saved')}${saved.length?' ('+saved.length+')':''}</button>${controls()}<a class="join" href="https://www.usfans.com/register?ref=T2JMMC" target="_blank" rel="sponsored noopener">${T('join')} ↗</a>`
 el('foot').innerHTML=T('note')+' · '+T('faq')[1][1]
 el('close').ariaLabel=T('Close')
}
const looks=[['7368','6833','1095'],['4861','8510','236'],['5463','6548','3594']]
let lookIndex=0
const outfitItems=()=>looks[lookIndex].map(id=>by[id])
function outfitTotal(){
 const items=outfitItems()
 if(items.some(x=>x.p===20028))return '—'
 const scale=10**formatter.resolvedOptions().maximumFractionDigits
 const total=items.reduce((sum,x)=>sum+Math.round((usd(x)*rate+1e-9)*scale),0)/scale
 return currency==='USD'?'$'+total.toFixed(2):formatter.format(total)
}
function lookDetails(){
 const items=outfitItems()
 return `<h2>${T('Your fit')}</h2><div>${items.map((x,i)=>`<a class="row" href="${url(x)}" title="${esc(x.title)}"><img class="thumb" src="/${x.id}.webp" alt=""><span class="info"><small>0${i+1} / ${T(['Tops','Bottoms','Shoes'][i])}</small><span>${esc(x.title)}</span></span><strong>${unit(x)}</strong></a>`).join('')}</div>
 <div><div class="sum"><strong>${T('Subtotal')}</strong><b id="outfitTotal">${outfitTotal()}</b></div><p class="note">${T('Reference price')} · <span id="fitCurrency">${currency}</span> · ${T('Price excludes shipping')}</p></div>
 `
}
function lookTags(){return outfitItems().map((x,i)=>`<span class="tag t${i}"><b>0${i+1}</b> ${unit(x)}</span>`).join('')}
function outfit(){
 return `<div class="layout" id="outfits">
 <section id="board" class="runway" dir="ltr" aria-label="${esc(T('Your fit'))}">
 <div class="lookPhoto">${looks.map((ids,i)=>`<img class="model" src="/style-${i}.webp" fetchpriority="${i?'low':'high'}" alt="${esc(ids.map(id=>by[id].title).join(' · '))}" aria-hidden="${i!==lookIndex}" draggable="false">`).join('')}
 <span class="illustration">${esc(T('styleDemo'))}</span><div id="lookTags">${lookTags()}</div></div>
 <div class="lookControls">
 <button data-step="-1" aria-label="${esc(T('Prev'))}">‹</button>
 <span id="lookCount">0${lookIndex+1} / 03</span>
 <button data-step="1" aria-label="${esc(T('Next'))}">›</button>
 <button id="toggleLook" aria-label="${esc(T('motion'))}" aria-pressed="true">Ⅱ</button>
 </div></section>
 <section id="receipt">${lookDetails()}</section></div>`
}
function startLooks(keepPaused){
 const root=el('outfits'),board=el('board'),toggle=el('toggleLook')
 const slides=[...board.querySelectorAll('.model')]
 let timer,hover=false,drag=null,paused=keepPaused||matchMedia('(prefers-reduced-motion: reduce)').matches
 function schedule(){
  clearTimeout(timer)
  toggle.setAttribute('aria-pressed',String(!paused));toggle.textContent=paused?'▶':'Ⅱ'
  if(!paused&&!hover&&!document.hidden&&!drag)timer=setTimeout(()=>move(1),6500)
 }
 function move(step,manual=false){
  if(manual)paused=true
  if(!manual&&el('receipt').contains(document.activeElement)){schedule();return}
  const next=(lookIndex+step+looks.length)%looks.length
  if(!slides[next].naturalWidth){schedule();return}
  lookIndex=next
  slides.forEach((img,i)=>img.setAttribute('aria-hidden',String(i!==next)))
  el('lookTags').innerHTML=lookTags()
  el('receipt').innerHTML=lookDetails()
  el('lookCount').textContent='0'+(next+1)+' / 03'
  schedule()
 }
 board.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>move(Number(b.dataset.step),true))
 toggle.onclick=()=>{paused=!paused;hover=false;schedule()}
 root.onmouseenter=()=>{if(matchMedia('(hover:hover)').matches){hover=true;schedule()}}
 root.onmouseleave=()=>{hover=false;schedule()}
 board.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1,true)}}
 board.onpointerdown=e=>{if(e.target.closest('button'))return;drag=[e.clientX,e.clientY];board.setPointerCapture(e.pointerId);schedule()}
 board.onpointerup=e=>{if(!drag)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=null;if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy))move(dx<0?1:-1,true);else schedule()}
 board.onpointercancel=()=>{drag=null;schedule()}
 stopLooks=()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',schedule)}
 document.addEventListener('visibilitychange',schedule)
 schedule()
}
function compactHome(){
 const more=(section,selector,total)=>{
 const group=section.querySelector(selector)
 const btn=document.createElement('button')
 btn.className='expandList'
 const label=section.querySelector('h2').textContent
 btn.setAttribute('aria-controls',group.id||(group.id=selector.slice(1)))
 function update(open){
 section.classList.toggle('expanded',open)
 btn.setAttribute('aria-expanded',String(open))
 btn.setAttribute('aria-label',(open?T('Close'):T('View all'))+' · '+label+' · '+total)
 btn.textContent=open?T('Close')+' ↑':T('View all')+' ('+total+') ↓'
 }
 update(false)
 btn.onclick=()=>{
 const was=section.classList.contains('expanded')
 update(!was)
 if(was&&section.getBoundingClientRect().top<0)section.scrollIntoView()
 }
 group.after(btn)
 }
 more(main.querySelector('.directory'),'.brandGrid',12)
 more(el('guide'),'.steps',8)
 main.classList.add('compact')
}
const homeCategories=[
 ['allProducts','4070','7153','5293','1095'],
 ['Shoes','3594'],['Hoodies','7302'],['T-Shirts','4605'],['Jackets','6192'],
 ['Pants','6769'],['Headwear','8928'],['Electronics','8700'],['Accessories','7775'],
 ['Sets','8395'],['Jerseys','7658'],['Other items','8150']
]
function categoryDirectory(){
 const totals=keys.map(()=>0)
 for(const item of db)totals[item.c]++
 const cards=homeCategories.map(([key,...ids])=>{
  const n=keys.indexOf(key),all=n<0
  const label=esc(T(key)),count=(all?db.length:totals[n]).toLocaleString(lang)
  const photos=ids.map(id=>{
   const src=by[id].img
   return `<span class="categoryImage"><img ${coverAttrs(src)} src="${esc(src)}" alt="" decoding="async"></span>`
  }).join('')
  return `<a class="categoryCard" href="/spreadsheet/${all?'':'?c='+n}" aria-label="${label} · ${count} ${esc(T('Items'))}"><span class="categoryArt${all?' categoryMix':''}">${photos}</span><strong>${label}</strong><span class="categoryMeta"><span>${count}</span><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 10h13m-6-6 6 6-6 6"/></svg></span></a>`
 }).join('')
 return `<section class="categoryDirectory" aria-labelledby="categoryHeading"><div class="bar"><h2 id="categoryHeading">${esc(T('All categories'))}</h2></div><div class="categoryGrid">${cards}</div></section>`
}
function home(keepPaused=false){
 document.title='USFans '+T('Spreadsheet')+' | Sheet Hub'
 main.innerHTML=hero()+categoryDirectory()+outfit()+brands()+guideBlock()+faqBlock()+`<section class="continue"><div class="box"><h2>${T('continue')}</h2><p>${T('confirm')}</p>${calls()}</div></section>`
 startLooks(keepPaused);compactHome()
 watch([...new Set(looks.flat().map(id=>by[id]))])
}
const firstPageIds='4515 7368 4089 5308 4195 6192 4179 7109 4041 5463 4494 7108 4070 7079 3483 5293 3764 1692 3511 7046 3873 4663 3594 7084'.split(' ')
function prioritizeFirstPage(items){
 const chosen=new Set(firstPageIds)
 return [...firstPageIds.map(id=>by[id]).filter(Boolean),...items.filter(x=>!chosen.has(x.id))]
}
let selectedBrand=null
function brandPanel(){
 return `<details id="sheetBrands"><summary><b>${esc(T('brands'))}</b><span id="brandChoice"></span></summary><div class="brandSearch"><input type="search" id="brandQuery" placeholder="${esc(T('Search'))}" aria-label="${esc(T('brands'))}"></div><div id="brandChoices"></div></details>`
}
function showBrands(){
 const panel=el('sheetBrands')
 if(!panel?.querySelector)return
 const query=norm(el('brandQuery').value)
 const choice=el('brandChoice')
 choice.textContent=selectedBrand?.label||T('allBrands')
 panel.classList.toggle('chosen',!!selectedBrand)
 const choices=brandMap.filter(b=>!query||[...b.searches].some(a=>a.includes(query)))
 choices.sort((a,b)=>a.label.localeCompare(b.label,lang))
 const cat=filter===''?null:Number(filter)
 function button(b){
  const count=b?(cat===null?b.ids.size:[...b.ids].filter(i=>by[i].c===cat).length):(cat===null?db.length:db.filter(x=>x.c===cat).length)
  return `<button type="button" data-brand="${esc(b?.name||'')}" aria-pressed="${selectedBrand===b}" aria-controls="grid" ${count?'':'disabled'}><span dir="auto">${esc(b?.label||T('allBrands'))}</span><small>${count.toLocaleString(lang)}</small></button>`
 }
 el('brandChoices').innerHTML=button(null)+choices.map(button).join('')+(choices.length?'':'<span>'+esc(T('No items here yet.'))+'</span>')
}
function categoryPanel(){
 const totals=keys.map(()=>0)
 for(const x of db)totals[x.c]++
 return `<div id="categories" role="group" aria-label="${esc(T('All categories'))}">${['allProducts',...keys].map((key,n)=>`<button type="button" data-category="${n?n-1:''}" aria-controls="grid" aria-pressed="${filter===(n?String(n-1):'')}"><span>${esc(T(key))}</span><small>${(n?totals[n-1]:db.length).toLocaleString(lang)}</small></button>`).join('')}</div>`
}
function openPage(switching=false){
 const title=({'brands':T('brands'),'faq':T('FAQ'),'how-to-buy':T('Shopping Guide'),'spreadsheet':T('Spreadsheet'),'image-search':T('Image search'),qc:'QC · '+T('Photos'),product:T('Details')})[page]
 if(switching||lang!=='en')document.title=title+' | USFans Sheet Hub'
 main.innerHTML='<h1 class="head">USFans '+title+'<span>.</span></h1>'
 if(page==='brands'){main.innerHTML+=form()+brands(true);return}
 if(page==='faq'||page==='how-to-buy'){
 const faq=page==='faq'
 main.innerHTML+=faq?faqBlock():guideBlock();if(faq)setupFAQ();return
 }
 if(page==='product')return product(by[params.get('id')],switching)
 if(page==='image-search'){
 main.innerHTML+=`<div class="upload"><p>${esc(T('faq')[4][1])}</p><button onclick="el('pic').click()">${T('Image search')} ↑</button> <input type="file" accept="image/*" hidden id="pic" onchange="match(this.files[0])"><button onclick="sample()">${T('sample')} ↗</button><div role="status" id="matching"></div></div>`
 if(!switching)try{
   const prior=JSON.parse(sessionStorage.hubImage8092||'null')
   if(Array.isArray(prior))imageIds=prior.filter(id=>by[id]).slice(0,96)
  }catch{}
 if(!switching){filter=params.get('c')||'';sorting=params.get('s')||'new';offset=Number(params.get('n'))||0}
 }else{
 if(!switching){
 term=params.get('q')||'';filter=params.get('c')||'';sorting=params.get('s')||(page==='spreadsheet'?'recommended':'new');offset=Number(params.get('n'))||0
 if(page==='spreadsheet'){
  selectedBrand=findBrand(params.get('brand')||'')||null
  resetForDirectLookup()
  if(!selectedBrand&&term&&findBrand(term)){selectedBrand=findBrand(term);term=''}
 }
 if(filter!==''&&!keys.some((_,i)=>String(i)===filter))filter=''
 }
 main.innerHTML+=form();let f=main.querySelector('form')
 f.querySelector('input').required=false;f.onsubmit=e=>{e.preventDefault();term=f.q.value.trim()
 resetForDirectLookup()
 if(page==='spreadsheet'&&term&&findBrand(term)){selectedBrand=findBrand(term);term='';f.q.value=''}
 offset=0;search()}
 f.q.onsearch=()=>{if(!f.q.value){term='';offset=0;search()}}
 }
 main.insertAdjacentHTML('beforeend',`<div class="tools"><select id="cat" aria-label="${T('All categories')}" onchange="filter=this.value;offset=0;draw()">${['All categories',...keys].map((k,j)=>`<option value="${j?j-1:''}">${T(k)}</option>`).join('')}</select><select id="sort" aria-label="${T('Sort')}" onchange="sorting=this.value;offset=0;draw()">${Object.entries({...(page==='spreadsheet'?{recommended:T('recommended')}:{}),new:page==='image-search'?T('Photo matches'):T('New'),hot:T('Hot'),low:T('Low first'),high:T('High first')}).map(([s,t])=>`<option value="${s}">${t}</option>`).join('')}</select><b id="count" role="status"></b></div><div id="grid"></div><div id="pager"></div>`)
 if(page==='spreadsheet'){
  el('cat').hidden=true
  main.querySelector('.tools').insertAdjacentHTML('beforebegin',categoryPanel())
  main.querySelector('.tools').insertAdjacentHTML('afterbegin',brandPanel())
  el('categories').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
  el('brandQuery').oninput=showBrands
  el('brandChoices').onclick=e=>{
   const b=e.target.closest('button[data-brand]')
   if(!b||b.disabled)return
   if(exactQuery(term)){
    term='';main.querySelector('form input').value='';remote=[];seq++
   }
   selectedBrand=b.dataset.brand?findBrand(b.dataset.brand):null
   el('brandQuery').value='';el('sheetBrands').open=false
   offset=0;draw()
  }
  el('categories').onclick=e=>{
   const button=e.target.closest('button[data-category]')
   if(!button)return
   filter=button.dataset.category;offset=0;el('cat').value=filter
   if(!filter){selectedBrand=null;el('brandQuery').value='';el('sheetBrands').open=false}
   if(term&&(filter===''||exactQuery(term))){
    term='';main.querySelector('form input').value='';search()
   }else draw()
  }
 }
 if(page==='qc'){
  main.querySelector('.tools').insertAdjacentHTML('beforebegin',`<div class="qcTypes"><label><input type="checkbox" id="refsOnly" onchange="offset=0;draw()"> QC* · ${esc(T('inspectRef'))} · ${esc(T('sharedPhoto'))}</label><label><input type="checkbox" id="archiveOnly" onchange="offset=0;draw()"> QC · ${esc(T('archiveQC'))}</label></div>`)
  el('refsOnly').checked=params.get('origin')==='gallery'
  el('archiveOnly').checked=params.get('origin')==='archive'
 }
 el('cat').value=filter;el('sort').value=sorting;if(switching)draw();else search()
}
const norm=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
async function search(){
 let ticket=++seq;remote=[];draw()
 if(term&&!keys.some(k=>norm(k)===norm(term)||norm(T(k))===norm(term))&&!findBrand(term)&&!exactQuery(term)&&term.length<=90){
 let r=await get('/api/search?q='+encodeURIComponent(term)).catch(()=>[])
 if(seq===ticket&&r.length){remote=r;draw()}
 }
}
function textMatcher(term,remote=[]){
 const ids=term.match(/\b\d{9,12}\b/g),key=norm(term),tokens=key.split(' '),exact=by[term.match(/(?:^#?|[?&]id=)(\d{1,6})(?:$|[&#])/i)?.[1]||term],lookup=term.toLowerCase()
 const brand=findBrand(term),cat=keys.findIndex(k=>norm(T(k))===key||norm(k)===key)
 return x=>cat>=0?x.c===cat:brand?brand.ids.has(x.id):(x.title===term||x.name===term||remote.includes(x.id)||(ids?ids.includes(x.w):exact?x===exact:lookup.includes(x.u.toLowerCase())||tokens.every(k=>x.index.includes(k))))
}
function draw(){
 let all=page==='image-search'?(imageIds||[]).map(i=>by[i]).filter(Boolean):db
 if(page==='spreadsheet'&&selectedBrand)all=all.filter(x=>selectedBrand.ids.has(x.id))
 if(term)all=all.filter(textMatcher(term,remote))
 let origin=''
 if(page==='qc'){
  if(el('refsOnly').checked!==el('archiveOnly').checked)origin=el('refsOnly').checked?'gallery':'archive'
  all=all.filter(x=>albumFor(x).length&&(!origin||(origin==='gallery')===reference(x)))
 }
 if(filter!=='')all=all.filter(x=>x.c===Number(filter))
 list=[...all]
 if(sorting==='hot')list.sort((a,b)=>b.views-a.views)
 else if(sorting==='low'||sorting==='high')list.sort((a,b)=>(a.p===20028)-(b.p===20028)||(a.p-b.p)*(sorting==='low'?1:-1))
 else if(page!=='image-search')list.sort((a,b)=>(remote.includes(a.id)?remote.indexOf(a.id):a.rank+100)-(remote.includes(b.id)?remote.indexOf(b.id):b.rank+100))
 if(page==='spreadsheet'){
  showBrands()
  if(sorting==='recommended'&&!selectedBrand&&!term&&filter==='')list=prioritizeFirstPage(list)
  for(const btn of el('categories').children)btn.setAttribute('aria-pressed',String(btn.dataset.category===filter))
 }
 if(!Number.isSafeInteger(offset)||offset>=list.length||offset<0)offset=0
 if(page!=='image-search'||imageIds)history.replaceState(null,'',location.pathname+'?'+new URLSearchParams({q:term,c:filter,s:sorting,n:offset,...(selectedBrand?{brand:selectedBrand.name}:{}),...(origin?{origin}:{})}))
 const shown=list.slice(offset,offset+24)
 const countLabel=list.length.toLocaleString(lang)+' '+(lang==='en'&&list.length===1?'Item':T('Items'))
 const selected=filter!==''?T(keys[Number(filter)]):''
 el('count').textContent=[selected,page==='spreadsheet'&&selectedBrand?.label,countLabel].filter(Boolean).join(' · ')
 const empty=page==='image-search'&&!imageIds?'':`<div class="emptyGrid"><p>${esc(T('No items here yet.'))}</p><a href="/${page}/">${esc(T('Clear all'))}</a></div>`
 el('grid').innerHTML=shown.length?shown.map(card).join(''):empty
 el('pager').innerHTML=list.length>24?`<button onclick="step(-24)" ${offset?'':'disabled'}>${T('Prev')}</button>${1+Math.floor(offset/24)} / ${Math.ceil(list.length/24)}<button onclick="step(24)" ${offset+24>=list.length?'disabled':''}>${T('Next')}</button>`:''
 watch(shown)
}
function step(n){offset+=n;draw();main.querySelector('.tools').scrollIntoView()}
let activeItem,groups=[],picked=[],qcSlides=[],qcIndex=0
function swipe(node,step){
 if(!node?.addEventListener)return
 let start
 node.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
 node.addEventListener('touchend',e=>{
  if(!start)return
  const end=e.changedTouches[0],dx=end.clientX-start.clientX
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(end.clientY-start.clientY)*1.5)step(dx<0?1:-1)
  start=null
 },{passive:true})
}
function detailView(option){
 const [w,h,x,y,dx,dy]=option.crop
 return `<svg class="optionView" viewBox="${x} ${y} ${dx} ${dy}" role="img" aria-label="${esc(option.label)}"><image href="${esc(option.image)}" width="${w}" height="${h}"/></svg>`
}
function showFocus(){
 const stage=el('gallery').querySelector?.('.stage')
 if(!stage)return
 stage.querySelector('.focusView')?.remove()
 const option=groups.map((g,i)=>g.options[picked[i]]).find(v=>v?.crop&&v.image===images[photoIndex])
 if(option)stage.insertAdjacentHTML('afterbegin',`<button class="focusView" aria-label="${esc(option.label)}" onclick="openQC(photoIndex)">${detailView(option)}</button>`)
}
function selectImage(n){
 if(!images.length)return
 photoIndex=(n+images.length)%images.length
 const photo=el('photo')
 photo.src=images[photoIndex]
 showFocus()
 for(const id of ['gallery','album']){
  const strip=el(id).querySelector?.('.thumbs')
  if(!strip)continue
  strip.querySelector('[aria-current=true]')?.removeAttribute('aria-current')
  const b=strip.children[photoIndex]
  b.setAttribute('aria-current','true')
  const delta=b.getBoundingClientRect().left-strip.getBoundingClientRect().left
  if(delta<0||delta+b.offsetWidth>strip.clientWidth)strip.scrollLeft+=delta-(strip.clientWidth-b.offsetWidth)/2
 }
}
function skipBrokenPhoto(node){
 const u=node.getAttribute('src'),x=activeItem
 if(!images.includes(u)||u===x.img||albumFor(x).includes(u))return
 ;(x.failedPhotos??=new Set()).add(u)
 gallery(x)
}
function gallery(x,target){
 if(x!==activeItem)return
 const current=target||images[photoIndex],qc=albumFor(x)
 const next=[...new Set([x.variant,x.img,...qc,...(x.more||[]).map(u=>x.localLooks?.get(u)||u),...(x.saved||[]),...(x.extra||[])].filter(u=>u&&!x.failedPhotos?.has(u)))]
 if(next.length===images.length&&next.every((u,i)=>images[i]===u)){
  if(target)selectImage(Math.max(0,images.indexOf(target)))
  return
 }
 images=qcSlides=next
 photoIndex=Math.max(0,images.indexOf(current))
 const strip=bottom=>'<div class="thumbs">'+images.map((u,i)=>{
  const tag=qc.includes(u)?photoTag(x):T('Photos')
  return `<button onclick="${bottom?'openQC':'selectImage'}(${i})" title="${esc(tag)} ${i+1}"><img onerror="skipBrokenPhoto(this)" loading="${i<8?'eager':'lazy'}" referrerpolicy="no-referrer" src="${esc(u)}" alt="${esc(tag)} ${i+1}">${bottom&&qc.includes(u)?'<span>'+esc(tag)+'</span>':''}</button>`
 }).join('')+'</div>'
 const arrow=(dir,key,s)=>`<button class="turn" aria-label="${T(key)}" onclick="selectImage(photoIndex+${dir})">${s}</button>`
 el('gallery').innerHTML=`<div class="stage"><img fetchpriority="high" id="photo" onerror="skipBrokenPhoto(this)" onclick="openQC(photoIndex)" referrerpolicy="no-referrer" src="${esc(images[photoIndex])}" alt="${esc(x.title)}">${images.length>1?arrow(-1,'Prev','‹')+arrow(1,'Next','›'):''}</div>`+strip(false)
 el('album').innerHTML=(qc.length?`<p class="provenance"><strong>${esc(photoTag(x))} × ${qc.length}</strong> · ${esc(provenance(x))}</p>`:'')+strip(true)
 if(el('albumTitle')?.setAttribute)el('albumTitle').textContent=qc.length?'QC · '+T('Photos'):T('Product photos')
 selectImage(photoIndex)
 swipe(el('gallery').querySelector?.('.stage'),dir=>selectImage(photoIndex+dir))
 if(dialog?.open&&dialog.querySelector('.qcZoom'))openQC(photoIndex)
}
// Match the selected prefix against the actual SKU combinations, keeping
// later choices when possible. Never infer stock from a saved combination.
function resolvePicks(spec,requested){
 let rows=spec.combinations
 return spec.groups.map(({options},i)=>{
  const allowed=rows?.length?new Set(rows.map(row=>row[i])):null
  const j=allowed&&!allowed.has(requested[i])?Math.min(...allowed):requested[i]
  if(allowed)rows=rows.filter(row=>row[i]===j)
  return {j,allowed}
 })
}
function pickVariant(i,j){
 const spec=activeItem.spec
 picked[i]=j
 const result=resolvePicks(spec,picked)
 for(const [n,{j:k,allowed}] of result.entries()){
  const box=el('opt'+n)
  picked[n]=k
  box.querySelector('output').textContent=groups[n].options[k].label
  Array.from(box.querySelectorAll('button')).forEach((b,m)=>{
   b.setAttribute('aria-pressed',String(m===k))
   b.disabled=!!allowed&&!allowed.has(m)
  })
 }
 if(spec===activeItem.localSpec){
  params.set('variant',picked.join('.'))
  history.replaceState(null,'',location.pathname+'?'+params+location.hash)
 }
 const src=spec.sharedStyle?.file||groups[i].options[j].image||groups.map((g,n)=>g.options[picked[n]].image).find(Boolean)
 if(spec.sharedStyle||src!==activeItem.variant||groups[i].options[j].image){
  activeItem.variant=src
  gallery(activeItem,src||activeItem.img)
 }
}
function imageFallback(node){node.replaceWith(node.alt)}
async function savedOptions(x){
 const path='/options/'+(Number(x.id)%256)
 const res=await fetch(path+'.bin',{cache:'no-store'})
 if(!res.ok||res.headers.get('content-type')?.includes('text/html'))return (await get(path+'.json'))[x.id]
 const decoded=res.body.pipeThrough(new DecompressionStream('gzip'))
 return (await new Response(decoded).json())[x.id]
}
function archiveColors(x,saved){
 const palette={white:'#fafafa',black:'#171717',brown:'#754326',orange:'#ed732c',grey:'#989d9e',yellow:'#f3db41',red:'#c33235',pink:'#f4aabd',purple:'#8745a2',blue:'#4e88c4',green:'#c2d747',beige:'#d5bea8',silver:'#c4cbd3',gold:'#ba943c'}
 const looks=saved.archiveLooks
 x.referencePhotos=looks.map(a=>a.file)
 return `<div class="referenceSet"><b>${esc(T('pastColors'))}</b><div class="tiles">${looks.map(({colors,file,crop},j)=>`<button type="button" class="pastLook" onclick="previewReference(${j})" aria-label="${esc(T('Color'))} ${j+1}">${crop?detailView({crop,image:file,label:T('Color')}):`<img alt="" src="${esc(file)}">`}<span>${colors.map(c=>`<i style="background:${palette[c]}"></i>`).join('')}</span></button>`).join('')}</div>${saved.archiveMeasure?`<p>${T('Size')} · ${esc(saved.archiveMeasure)}</p>`:''}</div>`
}
function referenceStrip(x,saved){
 if(saved.archiveLooks?.length)return archiveColors(x,saved)
 if(saved.sharedStyle||saved.colorRefs){
  x.referencePhotos=(saved.colorRefs||[saved.sharedStyle]).map(a=>a.file)
  return `<div class="referenceSet"><b>${esc(T(saved.sharedStyle?'sharedStyle':'pastColors'))}</b><div class="tiles">${x.referencePhotos.map((file,j)=>`<button type="button" onclick="previewReference(${j})"><img alt="${esc(T('Style'))} ${j+1}" src="${esc(file)}"></button>`).join('')}</div></div>`
 }
 if(!saved.referencePhotos?.length)return ''
 const refs=saved.referencePhotos.map(u=>u.startsWith('/uploads/')?'https://findspreadsheet.com'+u:u)
 x.referencePhotos=refs
 return `<div class="referenceSet"><b>${esc(T('sellerRef'))}</b><div class="tiles">${refs.map((u,j)=>`<button type="button" onclick="previewReference(${j})"><img alt="${esc(T('Photos'))} ${j+1}" referrerpolicy="no-referrer" loading="lazy" src="${esc(u)}" onerror="this.parentElement.hidden=true"></button>`).join('')}</div></div>`
}
function previewReference(j){
 const n=images.indexOf(activeItem.referencePhotos[j])
 if(n>=0)openQC(n)
}
async function loadOptions(x,version=renderVersion){
 const local=x.optionsRow||await savedOptions(x).catch(()=>null)
 if(activeItem!==x||version!==renderVersion)return
 const saved=local?.w===x.w?local:{}
 x.extra=saved.images||[]
 x.localLooks=new Map([...[...(saved.archiveLooks||[]),...(saved.colorRefs||[]),saved.sharedStyle].filter(Boolean).map(a=>[a.url,a.file]),...(saved.groups||[]).flatMap(g=>g.options.filter(b=>b.archiveMatch).map(b=>[b.image,b.backup]))])
 x.extra=x.extra.map(u=>x.localLooks.get(u)||u)
 x.saved=(saved.gallery||[]).filter(p=>p.startsWith('/uploads/')).map(p=>'https://findspreadsheet.com'+p).map(u=>x.localLooks.get(u)||u)
 gallery(x)
 const spec=x.spec||((saved.groups?.length||saved.listingState)?saved:await get('/api/options?ids='+x.id).catch(()=>null))
 if(activeItem!==x||version!==renderVersion)return
 const dest=el('variants')
 if(spec?.w!==x.w||!spec.groups?.length){
  if(spec?.w===x.w&&spec.images?.length){x.extra=spec.images.map(u=>x.localLooks.get(u)||u);gallery(x)}
  dest.innerHTML=referenceStrip(x,saved)+(saved.listingState?`<p class="listingNote">${esc(T(saved.listingState==='single'?'noVariants':'verifyOptions'))}</p>`:'')+`<a class="checkOptions" target="_blank" rel="sponsored noopener" href="${buyURL(x)}">${saved.listingState?'':T('Style')+' / '+T('Size')+' · '}USFans ↗</a>`
  return
 }
 x.spec=spec
 x.localSpec=saved
 groups=spec.groups.map(g=>({
  name:saved.sharedStyle?T("Size"):lang==='zh-CN'&&g.zh||g.name,
  options:g.options.map(v=>({...v,label:lang==='zh-CN'&&v.zh||v.label,image:v.backup||v.image}))
 }))
 x.extra=(spec.images||[]).map(u=>x.localLooks.get(u)||u)
 const last=picked.length?picked:spec===saved?(params.get('variant')||'').split('.').map(Number):[]
 const initial=resolvePicks(spec,groups.map((g,i)=>Number.isInteger(last[i])&&last[i]>=0&&last[i]<g.options.length?last[i]:0))
 picked=initial.map(v=>v.j)
 dest.innerHTML=referenceStrip(x,saved)+groups.map(({name,options},i)=>{
  const label=/^(colors?|color classification|color scheme|颜色|颜色分类)$/i.test(name)?T('Color'):/^(size|shoe size|尺码|尺寸)$/i.test(name)?T('Size'):/^(style|款式)$/i.test(name)?T('Style'):name
  const tiles=options.some(b=>b.image)
  return `<div role="group" id="opt${i}" aria-label="${esc(label)}"><b>${esc(label)} <output>${esc(options[picked[i]].label)}</output></b><div class="${tiles?'tiles':'chips'}">${options.map(({label,image,crop},j)=>`<button type="button" aria-label="${esc(label)}" aria-pressed="${j===picked[i]}" ${initial[i].allowed&&!initial[i].allowed.has(j)?"disabled":""} title="${esc(label)}" onclick="pickVariant(${i},${j})">${crop?detailView(options[j]):image?`<img referrerpolicy="no-referrer" src="${esc(image)}" alt="${esc(label)}" loading="${j<12?'eager':'lazy'}" decoding="async" onerror="imageFallback(this)">`:esc(label)}</button>`).join('')}</div></div>`
 }).join('')
 x.variant=groups.map((g,n)=>g.options[picked[n]].image).find(Boolean)
 gallery(x,x.variant)
}
async function product(x,switching=false){
 if(!x?.id){main.innerHTML+=link('spreadsheet',T('Spreadsheet'));return}
 document.title=x.title+' | USFans Sheet Hub'
 main.innerHTML=`<a class="back" href="/spreadsheet/" onclick="if(document.referrer.startsWith(location.origin+'/')&&history.length>1){event.preventDefault();history.back()}">← ${T('Spreadsheet')}</a><div class="product"><div id="gallery"></div><section><small>${T(keys[x.c])} · #${x.id}</small><h1>${esc(x.title)}</h1><h2>${unit(x)} ${stat(x)}</h2>${x.w?`<p>${T('Weidian ID')} · ${x.w}</p><div id="variants" aria-live="polite">…</div><p class="buyNote">${esc(T('previewOnly'))} ${esc(T('info'))}</p><a class="buy" target="_blank" rel="sponsored noopener" href="${buyURL(x)}">${T('buy')} ↗</a>`:`<a class="buy" target="_blank" rel="noopener" href="https://findspreadsheet.com${esc(x.u)}">${T('View source')} ↗</a>`}<div class="bar detailLinks">${pinButton(x.id)}${link('how-to-buy',T('Shopping Guide'))}${link('faq',T('FAQ'))}</div></section></div><section class="detailAlbum"><h2 id="albumTitle">QC · ${T('Photos')}</h2><div id="album"></div></section>`
 const buy=main.querySelector?.('.product .buy')
 if(buy && x.w && typeof IntersectionObserver!=='undefined'){
  const dock=buy.cloneNode(true)
  dock.classList.add('buyDock')
  dock.hidden=true
  main.append(dock)
  productObserver=new IntersectionObserver(([entry])=>{dock.hidden=entry.boundingClientRect.bottom>0});productObserver.observe(buy)
 }
 activeItem=x;images=[];groups=[];if(!switching)picked=[]
 if(el('variants')?.querySelector)await loadOptions(x)
 else gallery(x)
 watch([x])
}
function openQC(n){
 if(!qcSlides.length)return
 qcIndex=(n+qcSlides.length)%qcSlides.length
 selectImage(qcIndex)
 const x=activeItem,isQC=albumFor(x).includes(images[qcIndex])
 const qcTag=isQC?photoTag(x):T('Product photos'),qcRefLabel=isQC?provenance(x):''
 const src=esc(qcSlides[qcIndex])
 show(qcTag+' · '+(qcIndex+1)+' / '+qcSlides.length,`<div class="qcZoom">${qcRefLabel?'<p>'+esc(qcRefLabel)+'</p>':''}<img referrerpolicy="no-referrer" src="${src}" alt="${esc(qcTag)} ${qcIndex+1}">${qcSlides.length>1?`<div><button onclick="openQC(qcIndex-1)">← ${T('Prev')}</button><button onclick="openQC(qcIndex+1)">${T('Next')} →</button></div>`:''}</div>`)
 swipe(dialog.querySelector?.('.qcZoom img'),dir=>openQC(qcIndex+dir))
}
document.addEventListener('keydown',e=>{
 if(dialog.open&&dialog.querySelector('.qcZoom')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();openQC(qcIndex+(e.key==='ArrowRight'?1:-1))}
})
async function sample(){
 try{await match(await (await fetch('/7368.webp',{cache:'no-store'})).blob())}
 catch{el('matching').textContent=T('Temporarily unavailable')}
}
async function match(file){
 if(!file)return;el('pic').value='';let ticket=++seq;el('matching').textContent=T('Matching…')
 try{
 const [img,buf]=await Promise.all([createImageBitmap(file),fetch('/visual.bin',{cache:'no-store'}).then(r=>r.arrayBuffer())])
 const cv=document.createElement('canvas');cv.width=cv.height=8
 const c=cv.getContext('2d');c.fillStyle='white';c.fillRect(0,0,8,8);c.drawImage(img,0,0,8,8);img.close()
 let pix=c.getImageData(0,0,8,8).data.filter((_,i)=>i%4!==3),index=new Uint8Array(buf),scores=new Map()
 if(index.length%194||!index.length)throw Error()
 for(let k=0;k<index.length;k+=194){let ix=index[k]+index[k+1]*256,s=0
 for(let j=0;j<192;j++)s+=(pix[j]-index[k+j+2])**2
 scores.set(ix,Math.min(scores.get(ix)??Infinity,s))}
 if(ticket!==seq)return
 imageIds=[...scores].sort((a,b)=>a[1]-b[1]).slice(0,96).map(r=>r[0]);try{sessionStorage.hubImage8092=JSON.stringify(imageIds)}catch{}
 el('matching').textContent=scores.size+' → '+T('Photo matches');offset=0;el('cat').value=filter='';el('sort').value=sorting='new';draw()
 }catch{if(ticket!==seq)return;el('matching').textContent=T('Could not read this photo. Try a JPG or PNG.')}
}
async function catalogData(){
 try{
  const r=await fetch('/catalog.bin',{cache:'no-store'})
  if(!r.ok)throw Error()
  return await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()
 }catch{return get('/catalog.json')}
}
async function init(){
 const strings=get('/i18n/'+lang+'.json')
 const id=params.get('id')
 if(page==='faq'||page==='how-to-buy'){
  dict=await strings;db=[];by=Object.create(null);header();return openPage()
 }
 if(page==='product'&&/^\d{1,6}$/.test(id)){
  const [labels,row]=await Promise.all([strings,savedOptions({id}).catch(()=>null)])
  if(row?.item?.id===id&&row.w===row.item.w){
   dict=labels
   const x={...row.item,title:row.item.titles[lang]||row.item.name,optionsRow:row}
   db=[x];by=Object.create(null);by[id]=x
   header();return openPage()
  }
 }
 let titles;[dict,db,titles]=await Promise.all([strings,catalogData(),get('/titles/'+lang+'.json')])
 by=Object.create(null);db.forEach((x,i)=>{x.title=titles[i]||x.name;indexItem(x);by[x.id]=x})


 buildBrands();header();if(page)openPage();else home();hints()
 if(location.hash==='#guide'||location.hash==='#answers')el(location.hash.slice(1))?.scrollIntoView()
}
init().catch(err=>{console.error(err);main.innerHTML='<button onclick="location.reload()">↻ '+(dict?T('Home'):'USFans')+'</button>'})

function controls(){
 const make=(id,active,values,title)=>`<div class="chooser"><button aria-label="${title} · ${active}" aria-controls="${id}" aria-expanded="false" onclick="toggleMenu(this)">${active.split('-')[0].toUpperCase()}</button><div class="options" id="${id}" hidden>${Object.entries(values).map(([code,label])=>`<button aria-pressed="${code===active}" onclick="chooseOption('${id}','${code}')">${id==='fx'?code:label}</button>`).join('')}${id==='fx'?'<a href="https://www.exchangerate-api.com/" target="_blank" rel="noopener">USD 1 = CNY 7.26 · FindSpreadsheet<br>≈ ExchangeRate-API · 2026-12-24 ↗</a>':''}</div></div>`
 return '<div class="preferences">'+make('langs',lang,languages,T('Language'))+make('fx',currency,rates,new Intl.DisplayNames([lang],{type:'currency'}).of(currency))+'</div>'
}
function closeMenus(){
 document.querySelectorAll('.options:not([hidden])').forEach(m=>{m.hidden=true;m.previousElementSibling.setAttribute('aria-expanded','false')})
}
function toggleMenu(btn){
 const m=btn.nextElementSibling,open=m.hidden;closeMenus()
 if(open){m.hidden=false;btn.setAttribute('aria-expanded','true');const b=m.querySelector('[aria-pressed=true]');m.scrollTop=b.offsetTop-60;b.focus({preventScroll:true})}
}
function chooseOption(id,c){closeMenus();if(id==='langs')setLang(c);else{changeCurrency(c)}}
document.addEventListener('click',e=>{if(!e.target.closest('.preferences'))closeMenus()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelector('.options:not([hidden])')?.previousElementSibling.focus();closeMenus()}})
document.addEventListener('focusin',e=>{if(!e.target.closest('.preferences'))closeMenus()})
function sectionTop(path,key){
 return page?'':`<div class="bar"><h2>USFans ${T(key)}<span>.</span></h2><a href="/${path}/">${T('Details')} →</a></div>`
}
function guideTools(){
 const [ship,how,welcome,terms,mine]=T('guideTools').map(esc)
 const out=(path,label,ad=false)=>`<a href="https://www.usfans.com/${path}" target="_blank" rel="${ad?'sponsored ':''}noopener">${label} <span aria-hidden="true">↗</span></a>`
 const symbol=d=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`
 return `<div class="guideTools"><div>${symbol('M3 7 12 2 21 7V17L12 22 3 17Z M3 7 12 12 21 7 M12 12V22 M7.5 4.5 16.5 9.5V14')}<strong>${out('estimation',ship)}</strong><p>${how}</p></div><div>${symbol('M3 5H21V9a3 3 0 0 0 0 6V19H3V15a3 3 0 0 0 0-6Z M14 5V7 M14 11V13 M14 17V19')}<strong>${out('register?ref=T2JMMC',welcome,true)}</strong><p>${terms}</p><div>${out('register?ref=T2JMMC',esc(T('join')),true)}${out('user/coupon',mine)}</div></div></div>`
}
function guideBlock(){
 const assets=[0,1,2,4,3,5,8,9],paths=['/','/spreadsheet/?q=Nike+M2K','/product/?id=1095','https://usfans.com/estimation','https://usfans.com/product/3/7689279440','https://www.usfans.com/help/HCON_STATIC_047','https://usfans.com/beginner-guide','https://www.usfans.com/help/HCON_STATIC_045']
 return `<section class="learn" id="guide">${sectionTop('how-to-buy','Shopping Guide')}<div class="steps">${T('walk').map(([q,a],i)=>`<details name="guideSteps" ${page&&i===0?'open':''}><summary><b>0${i+1}</b>${esc(q)}</summary><div class="lesson"><div><p>${esc(a)}</p><a href="${paths[i]}" ${i>=3?'target="_blank" rel="noopener"':''}>${[T('Home'),T('Spreadsheet'),T('Details'),'USFans · '+T('Budget'),T('buy'),'USFans · QC','USFans · '+T('Shopping Guide'),'USFans · '+T('FAQ')][i]} ↗</a></div><figure><button onclick="show(this.firstElementChild.alt,this.firstElementChild.outerHTML)"><img loading="lazy" src="/steps/${assets[i]}.webp" alt="${esc(q)}"><span>⤢</span></button><figcaption>${i<3?'Sheet Hub':i<5?'USFans':'USFans · '+T('Shopping Guide')} · EN</figcaption></figure></div></details>`).join('')}</div>${guideTools()}</section>`
}
function question(q,answers){
 return `<details><summary>${esc(q)}</summary>${answers.map(a=>`<p>${esc(a)}</p>`).join('')}</details>`
}
function faqBlock(){
 if(page)return fullFAQ()
 const f=T('faq'),w=T('walk'),[start,buy,ship,track]=T('faqPopular')
 const rows=[[start,[T('aboutAgent'),f[0][1]]],[buy,[w[4][1],w[6][1]]],[f[8][0],[f[8][1],w[5][1]]],[f[5][0],[f[5][1]]],[ship,[w[3][1],f[17][1]]],[track,[w[7][1],f[16][1]]]]
 return `<section class="learn" id="answers"><h2>USFans ${esc(T('FAQ'))}<span>.</span></h2><div class="faqJump">${T('faqGroups').map((name,i)=>`<a href="/faq/#topic${i}">${esc(name)}</a>`).join('')}</div><div class="popular">${rows.map(([q,a])=>question(q,a)).join('')}</div><a class="allFAQ" href="/faq/">${esc(T('View all'))} (24) <span>→</span></a></section>`
}
function fullFAQ(){
 const groups=[[0,1,2,3,4],[6,7,9,10,11,12,23],[5,8,14,15],[13,16,17,18,19,20,21,22]]
 const names=T('faqGroups'),placeholder=esc(T('faqSearch'))
 const refs=['028','029','014','045'].map((code,i)=>`<a target="_blank" rel="noopener" href="https://www.usfans.com/help/HCON_STATIC_${code}">USFans · ${esc([T('Shopping Guide'),T('faq')[16][0],'QC',T('walk')[7][0]][i])} ↗</a>`).join('')
 return `<section class="learn faqPage" id="answers"><div class="faqTools"><label><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" id="faqInput" aria-label="${placeholder}" placeholder="${placeholder}"></label><div class="faqJump">${names.map((n,j)=>`<a href="#topic${j}">${esc(n)}</a>`).join('')}</div></div><p id="noFAQs" role="status" hidden>${esc(T('faqEmpty'))} <button id="faqReset">${esc(T('Clear all'))}</button></p><div class="topics">${groups.map((g,j)=>`<div id="topic${j}" tabindex="-1"><h3>${esc(names[j])}</h3>${g.map(i=>question(T('faq')[i][0],[T('faq')[i][1]])).join('')}</div>`).join('')}</div><div class="refs">${refs}</div></section>`
}
function setupFAQ(){
 const box=el('faqInput'),groups=Array.from(el('answers').querySelectorAll('.topics>div'))
 function filterQuestions(){
  const words=norm(box.value).split(' ').filter(Boolean)
  for(const g of groups){
   let found=0
   for(const d of g.querySelectorAll('details')){
    const text=norm([g.querySelector('h3').textContent,d.querySelector('summary').textContent,...Array.from(d.querySelectorAll('p'),p=>p.textContent)].join(' '))
    d.hidden=!words.every(w=>text.includes(w))
    if(!d.hidden)found++
   }
   g.hidden=!found
  }
  el('noFAQs').hidden=groups.some(g=>!g.hidden)
 }
 box.addEventListener('input',filterQuestions)
 const reset=()=>{box.value='';filterQuestions()}
 el('faqReset').onclick=()=>{reset();box.focus()}
 for(const a of el('answers').querySelectorAll('.faqJump a'))a.onclick=reset
 groups.find(g=>'#'+g.id===location.hash)?.scrollIntoView()
}
