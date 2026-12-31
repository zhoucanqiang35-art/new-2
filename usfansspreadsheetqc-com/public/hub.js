const languages={'en':'English','zh-CN':'简体中文',de:'Deutsch',fr:'Français',es:'Español',it:'Italiano',pt:'Português',nl:'Nederlands',pl:'Polski',sv:'Svenska',da:'Dansk',no:'Norsk',fi:'Suomi',cs:'Čeština',ro:'Română',hu:'Magyar',el:'Ελληνικά',tr:'Türkçe',ru:'Русский',ja:'日本語',ko:'한국어',ar:'العربية'}
const pathKey=location.pathname.split('/')[1],homeLocale=Object.hasOwn(languages,pathKey)?pathKey:'',page=homeLocale?'':pathKey,params=new URLSearchParams(location.search);let lang=homeLocale||(Object.hasOwn(languages,preference('hubLang'))?preference('hubLang'):'en'),main=el('main')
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
 setMoney(code);remember('hubCurrency',code);document.querySelectorAll('guide-example').forEach(n=>n.updatePrice?.());if(dialog.open)subtotal()
 header()
 document.querySelectorAll('[data-value]').forEach(n=>{const x=by[n.dataset.value];if(x)n.textContent=price(x)})


}
function subtotal(){
 const dest=el('shelfTotal')
 if(!dest||!shelfItems.length)return
 const value=shelfItems.reduce((sum,x)=>sum+usd(x),0)
 dest.textContent=(shelfItems.every(fresh)?'':'≈ ')+money(value)
}
function indexItem(x){
 x.index=norm([x.title,x.name,...(x.alternateNames||[]),T(keys[x.c]),keys[x.c]].join(' '))+(x.brandIndex||'')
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
 const fields=['faqInput','brandQuery','brandIndexQuery'].map(id=>[id,el(id)?.value])
 const flags=['allSources','refsOnly','archiveOnly'].map(id=>[id,el(id)?.checked])
 const paused=el('toggleLook')?.getAttribute('aria-pressed')==='false'
 const query=term&&(findBrand(term)?.name||keys.find(k=>T(k)===term)||db.find(x=>x.title===term)?.name||term)
 const anchor=[...main.children].find(n=>n.getBoundingClientRect().bottom>0)
 const anchorTop=anchor?.getBoundingClientRect().top
 const pos=Array.from(main.children).indexOf(anchor)
 const version=++renderVersion
 lang=l;dict=labels;term=query;setMoney(currency);remember('hubLang',lang)
 db.forEach((x,i)=>{x.title=localTitle(titles?.[i]||x.titles?.[l]||x.name);indexItem(x)})
 for(const b of brandMap)b.label=brandLabel(b.name)
 if(db.length<=1)for(const id of Object.keys(by))if(!db.includes(by[id]))delete by[id]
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
 if(dialog.open&&dialog.querySelector('.proof')){
  const photoPanel=dialog.querySelector('.proof')
  quickPhotos(photoPanel.dataset.item,+photoPanel.dataset.index)
 }else if(dialog.open&&dialog.onclose)collection(shelf)
 const next=main.children[pos]
 window.scrollTo({top:y&&next?window.scrollY+next.getBoundingClientRect().top-anchorTop:y,behavior:'instant'})
}
let searchPicture='',matchTotal=0
function showMatches(){
 const poster=el('sampleImage')
 if(searchPicture&&poster)poster.src=searchPicture
 if(imageIds?.length&&el('matching'))el('matching').textContent=imageIds.length.toLocaleString(lang)+' '+T('Photo matches')+' / '+(matchTotal||db.length).toLocaleString(lang)+' '+T('Items')
}
let visibleItems=[]
function updateWatch(items){
 const next=[...new Set(items)]
 if(watching.length===next.length&&next.every((x,i)=>watching[i]===x))return
 watching=next;refresh()
}
let shelfItems=[],finderItems=[]
function watchSaved(items){
 shelfItems=items
 dialog.onclose=()=>{dialog.onclose=null;updateWatch(visibleItems)}
 updateWatch([...items,...visibleItems])
}
function watch(a){
 visibleItems=a
 if(dialog.open&&dialog.classList.contains('finding'))updateWatch([...finderItems,...a])
 else if(dialog.open&&dialog.onclose)updateWatch([...shelfItems,...a])
 else updateWatch(a)
}
// Carry the last verified listing price across navigation during a short outage.
const priceKey=x=>x.id+':'+x.w
const quoteCache=Object.create(null)
try{Object.assign(quoteCache,JSON.parse(sessionStorage.getItem('usfans-list-v11')||'{}'))}catch{}
function restoreQuote(x){
 try{
  const row=quoteCache[priceKey(x)]
  if(row&&row.time<=Date.now()&&Date.now()-row.time<3600000&&Number.isFinite(row.value)&&row.value>0&&row.value<100000&&row.value!==20028)x.p=row.value
 }catch{}
 return x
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
  const r=await fetch('/api/prices?ids='+a.map(x=>x.id)+(page==='product'&&a.length===1&&!a[0].more?'&gallery='+a[0].id:''),options)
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
 let repriced=false
 for(let x of a){
 let row=Array.isArray(r)&&r.find(y=>y?.id===x.id)
 if(row&&row.w===x.w&&Number.isFinite(row.value)&&row.value>0&&row.value<100000&&row.value!==20028&&Number.isFinite(row.time)&&Math.abs(Date.now()-row.time)<45000){if(x.p!==row.value)repriced=true;failedPrices.delete(x);x.p=row.value;x.ts=row.time
 quoteCache[priceKey(x)]={time:x.ts,value:x.p}
 if(Array.isArray(row.images))x.more=row.images}
 else {
 x.ts=0
 const count=delay?priceWait.length+1:(failedPrices.get(x)?.count||0)+1
 failedPrices.set(x,{count,at:Date.now()+(delay||priceWait[count-1]||24000)})
 }
 document.querySelectorAll('[data-value="'+x.id+'"]').forEach(n=>n.textContent=price(x))
 document.querySelectorAll('[data-est="'+x.id+'"]').forEach(n=>n.textContent=fresh(x)?'':'≈')
 document.querySelectorAll('[data-state="'+x.id+'"]').forEach(n=>n.textContent=T(fresh(x)?'Verified':'Reference price'))
 }

 if(r?.length)try{sessionStorage.setItem('usfans-list-v11',JSON.stringify(quoteCache))}catch{}
 if(dialog.open)subtotal()
 if(repriced&&['spreadsheet','qc','image-search'].includes(page)&&(budget||sorting==='low'||sorting==='high'))draw()
 if(page==='product'&&a.includes(activeItem)&&activeItem?.more)gallery(activeItem)
 }
 }finally{running=false;schedulePrices();if(batch!==watching)setTimeout(refresh,50)}
}
window.addEventListener('online',()=>{
 for(const entry of failedPrices.values())if(entry.count<=priceWait.length)entry.at=0
 refresh()
})
window.addEventListener('pageshow',e=>{if(e.persisted){
 syncSaved()
 changeCurrency(preference('hubCurrency',currency))
 setLang(preference('hubLang',lang))
 refresh()
}});setInterval(refresh,30000);document.addEventListener('visibilitychange',refresh)
function exactQuery(q){
 if(productQuery(q))return true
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
function reference(x){return !['warehouse','USFans'].includes(x.kind)||!!x.sharedPhotos?.length}
function provenance(x){return T(x.sharedPhotos?.length?'sharedNote':x.coverRef?'coverRef':reference(x)?'inspectRef':'archiveQC')}
function photoTag(x){return x.sharedPhotos?.length?T('sharedPhoto'):reference(x)?T('Photos'):'QC'}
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
// Never substitute imagery from another listing.
document.addEventListener('error',e=>{
 const img=e.target
 if(img?.tagName!=='IMG'||!img.isConnected||img.hasAttribute('crossorigin'))return
 if(!img.matches('.pick:not(.archiveTile) img,.tile img,.pinLink img,.favFrame img,#photo,#quickResults img'))return
 const href=img.closest('a')?.getAttribute('href')||''
 const id=href.match(/[?&]id=(\d+)/)?.[1]
 const x=img.id==='photo'?activeItem:by?.[id]
 if(!x)return
 const src=img.getAttribute('src')
 if(img.id==='photo'&&src!==x.img&&src!==x.variant&&!img.dataset.failedUrls)return
 const options=[x.fallbackCover,...(x.altCovers||[]),...lookBook.filter(p=>p.id===x.id).map(p=>p.src),...(x.sellerArchive||[]),...albumFor(x),x.img,'/cover-fallback.svg']
 const used=img.dataset.failedUrls?JSON.parse(img.dataset.failedUrls):[]
 used.push(src)
 const alt=options.find(u=>u&&!used.includes(u))
 if(!alt)return
 img.dataset.failedUrls=JSON.stringify(used);img.src=alt
},true)
function coverAttrs(src){
 return 'class="productCover" onload="fitCover(this)"'+(src.startsWith('https://findspreadsheet.com/uploads/')?' crossorigin="anonymous" onerror="this.onerror=null;this.removeAttribute(\'crossorigin\');this.src=this.getAttribute(\'src\')"':'')
}
function quickPhotos(id,n=0){
 const x=by[id],photos=albumFor(x)
 if(!photos.length)return
 const i=(n+photos.length)%photos.length
 const nav=photos.length>1?`<button aria-label="${esc(T('Prev'))}" onclick="quickPhotos('${x.id}',${i-1})">‹</button><button aria-label="${esc(T('Next'))}" onclick="quickPhotos('${x.id}',${i+1})">›</button>`:''
 show(photoTag(x)+' · '+(i+1)+' / '+photos.length,`<div class="proof" data-item="${x.id}" data-index="${i}"><div><img src="${esc(x.zoom?.[photos[i]]||photos[i])}" alt="${esc(x.title)}" referrerpolicy="no-referrer">${nav}</div><p>${esc(provenance(x))}</p><a href="${url(x)}"><strong>${esc(x.title)}</strong><span>${T('Details')} ↗</span></a></div>`)
 swipe(dialog.querySelector('.proof img'),d=>quickPhotos(id,i+d))
}
document.addEventListener('keydown',e=>{
 if(!dialog.open||!['ArrowLeft','ArrowRight'].includes(e.key))return
 const panel=dialog.querySelector('.proof')
 if(panel){e.preventDefault();quickPhotos(panel.dataset.item,+panel.dataset.index+(e.key==='ArrowLeft'?-1:1))}
})
function listing(x,i){
 const photos=albumFor(x)
 return `<article>${card(x,i<5)}<button class="keep" onclick="saveItem('${x.id}');syncPins()" data-pin="${x.id}" aria-label="${T('Save')} ${esc(x.title)}">${icon('save')}</button>${photos.length?`<button class="glance" title="${esc(provenance(x))}" aria-label="${esc(photoTag(x)+' · '+x.title)}" onclick="quickPhotos('${x.id}')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="5" y="3" width="16" height="15" rx="2"/><path d="m5 15 5-5 4 4 3-3 4 4M2 7v12q0 2 2 2h13"/><circle cx="16" cy="7.5" r="1"/></svg>${photos.length}</button>`:''}</article>`
}
function card(x,priority=false){
 const photos=albumFor(x)
 const badge=photos.length&&(page==='qc'||x.sharedPhotos?.length)?'<em class="qctag" title="'+esc(provenance(x))+'">'+esc(page==='qc'&&lang==='en'?(x.sharedPhotos?.length?'Shared':reference(x)?'Seller':'QC'):photoTag(x))+'</em>':''
 return `<a class="tile" href="${url(x)}"><div>${badge}<img ${page==='qc'?'':coverAttrs(x.img)} loading="${priority===true?'eager':'lazy'}" referrerpolicy="no-referrer" src="${esc(page==='qc'&&photos.length?photos[0]:x.img)}" alt="${esc(x.title)}"></div><span>${esc(x.title)}</span><b>${unit(x)}</b> ${stat(x)}</a>`
}
const brandList=['Nike','Jordan','adidas','New Balance','ASICS','Ralph Lauren','Supreme','The North Face','Moncler','Stüssy','Essentials','Carhartt','Dior','Louis Vuitton','Gucci','Burberry','Balenciaga','Prada','Chanel','Chrome Hearts','BAPE','Stone Island','Lacoste','Corteiz','Trapstar','AMIRI','Puma','Yeezy','Loewe','Canada Goose','Fendi','Off-White','Palm Angels','Denim Tears','Versace','Hellstar','Timberland','UGG','Converse','Vans','Salomon','Oakley','Patagonia','Arcteryx','Casablanca','Rhude','Maison Margiela','Ami Paris','Balmain','Celine','Miu Miu','Goyard','Birkenstock','Tommy Hilfiger','Coach','Lululemon','Mizuno','Crocs','Under Armour','Reebok','Onitsuka Tiger']
const localizedBrands={"zh-CN": ["耐克", "乔丹", "阿迪达斯", "新百伦", "亚瑟士", "拉夫劳伦", "苏普瑞姆", "北面", "盟可睐", "斯图西", "艾森舍", "卡哈特", "迪奥", "路易威登", "古驰", "博柏利", "巴黎世家", "普拉达", "香奈儿", "克罗心", "猿人头", "石头岛", "拉科斯特", "科尔泰兹", "特拉普斯塔", "阿米里", "彪马", "椰子", "罗意威", "加拿大鹅", "芬迪", "奥芙怀特", "棕榈天使", "丹宁之泪", "范思哲", "海尔斯塔", "添柏岚", "UGG", "匡威", "万斯", "萨洛蒙", "欧克利", "巴塔哥尼亚", "始祖鸟", "卡萨布兰卡", "鲁德", "梅森马吉拉", "AMI 巴黎", "巴尔曼", "思琳", "缪缪", "戈雅", "勃肯", "汤米希尔费格", "蔻驰", "露露乐蒙", "美津浓", "卡骆驰", "安德玛", "锐步", "鬼塚虎", "艾利克斯", "艾克妮工作室", "亚历山大·麦昆", "阿洛瑜伽", "苹果", "阿玛尼", "巴利", "博士音响", "葆蝶家", "破碎星球", "宝格丽", "CP 公司", "仙人掌杰克", "卡尔文·克莱恩", "卡西科", "卡地亚", "冠军", "川久保玲", "迪凯思", "迪赛", "杜嘉班纳", "马汀博士", "德鲁之家", "D 二次方", "戴森", "ERD", "埃里克·伊曼纽尔", "敬畏上帝", "菲拉格慕", "盖璞", "画廊部门", "纪梵希", "戈德斯皮德", "黄金鹅", "爱马仕", "霍卡", "雨果博斯", "JBL", "考斯", "高田贤三", "凯浦林", "乐高", "浪凡", "珑骧", "诺悠翩雅", "路铂廷", "美国职棒大联盟", "马克·雅可布", "迈纳斯图", "剪刀鹅", "莫斯奇诺", "美国职业篮球联赛", "纽亦华", "诺克塔", "欧米茄", "昂跑 Cloud", "昂跑", "PSD", "帕拉斯", "百达翡丽", "菲利普·普莱因", "雷朋", "瑞普瑞森特", "瑞克·欧文斯", "劳力士", "萨卡伊", "圣罗兰", "圣迈克尔", "三星", "索康尼", "斯卡弗斯", "索尼", "蜘蛛", "施华洛世奇", "赛纳世界", "罗意", "汤姆·布朗", "汤姆·福特", "特拉维斯·斯科特", "茵宝", "高桥盾", "华伦天奴", "梵克雅宝", "维特萌", "薇薇安·威斯特伍德", "维隆", "威尔士·邦纳", "杰尼亚"], "ja": ["ナイキ", "ジョーダン", "アディダス", "ニューバランス", "アシックス", "ラルフ ローレン", "シュプリーム", "ザ・ノース・フェイス", "モンクレール", "ステューシー", "エッセンシャルズ", "カーハート", "ディオール", "ルイ・ヴィトン", "グッチ", "バーバリー", "バレンシアガ", "プラダ", "シャネル", "クロムハーツ", "ベイプ", "ストーンアイランド", "ラコステ", "コーテイズ", "トラップスター", "アミリ", "プーマ", "イージー", "ロエベ", "カナダグース", "フェンディ", "オフホワイト", "パーム・エンジェルス", "デニム ティアーズ", "ヴェルサーチェ", "ヘルスター", "ティンバーランド", "アグ", "コンバース", "ヴァンズ", "サロモン", "オークリー", "パタゴニア", "アークテリクス", "カサブランカ", "ルード", "メゾン マルジェラ", "アミ パリ", "バルマン", "セリーヌ", "ミュウミュウ", "ゴヤール", "ビルケンシュトック", "トミー ヒルフィガー", "コーチ", "ルルレモン", "ミズノ", "クロックス", "アンダーアーマー", "リーボック", "オニツカタイガー", "アリクス", "アクネ ストゥディオズ", "アレキサンダー・マックイーン", "アロヨガ", "アップル", "アルマーニ", "バリー", "ボーズ", "ボッテガ・ヴェネタ", "ブロークン プラネット", "ブルガリ", "シーピー カンパニー", "カクタス ジャック", "カルバン・クライン", "カーシコ", "カルティエ", "チャンピオン", "コム デ ギャルソン", "ディッキーズ", "ディーゼル", "ドルチェ＆ガッバーナ", "ドクターマーチン", "ドリュー ハウス", "ディースクエアード", "ダイソン", "イーアールディー", "エリック エマニュエル", "フィア オブ ゴッド", "フェラガモ", "ギャップ", "ギャラリー デプト", "ジバンシィ", "ゴッドスピード", "ゴールデン グース", "エルメス", "ホカ", "ヒューゴ ボス", "ジェイビーエル", "カウズ", "ケンゾー", "キプリング", "レゴ", "ランバン", "ロンシャン", "ロロ・ピアーナ", "ルブタン", "エムエルビー", "マーク ジェイコブス", "マイナス ツー", "ムースナックルズ", "モスキーノ", "エヌビーエー", "ニューエラ", "ノクタ", "オメガ", "オン クラウド", "オン ランニング", "ピーエスディー", "パレス", "パテック フィリップ", "フィリップ プレイン", "レイバン", "リプレゼント", "リック オウエンス", "ロレックス", "サカイ", "サンローラン", "セント マイケル", "サムスン", "サッカニー", "スカッファーズ", "ソニー", "スパイダー", "スワロフスキー", "シナ ワールド", "ザ・ロウ", "トム ブラウン", "トム フォード", "トラヴィス スコット", "アンブロ", "アンダーカバー", "ヴァレンティノ", "ヴァン クリーフ", "ヴェトモン", "ヴィヴィアン・ウエストウッド", "ヴィーローン", "ウェールズ ボナー", "ゼニア"], "ko": ["나이키", "조던", "아디다스", "뉴발란스", "아식스", "랄프 로렌", "슈프림", "노스페이스", "몽클레르", "스투시", "에센셜", "칼하트", "디올", "루이 비통", "구찌", "버버리", "발렌시아가", "프라다", "샤넬", "크롬하츠", "베이프", "스톤 아일랜드", "라코스테", "코르테이즈", "트랩스타", "아미리", "푸마", "이지", "로에베", "캐나다구스", "펜디", "오프화이트", "팜 엔젤스", "데님 티어스", "베르사체", "헬스타", "팀버랜드", "어그", "컨버스", "반스", "살로몬", "오클리", "파타고니아", "아크테릭스", "카사블랑카", "루드", "메종 마르지엘라", "아미 파리", "발망", "셀린느", "미우미우", "고야드", "버켄스탁", "타미 힐피거", "코치", "룰루레몬", "미즈노", "크록스", "언더아머", "리복", "오니츠카 타이거", "알릭스", "아크네 스튜디오", "알렉산더 맥퀸", "알로 요가", "애플", "아르마니", "발리", "보스", "보테가 베네타", "브로큰 플래닛", "불가리", "씨피컴퍼니", "캑터스 잭", "캘빈 클라인", "카시코", "까르띠에", "챔피온", "꼼데가르송", "디키즈", "디젤", "돌체앤가바나", "닥터마틴", "드류 하우스", "디스퀘어드2", "다이슨", "이알디", "에릭 엠마뉴엘", "피어 오브 갓", "페라가모", "갭", "갤러리 디파트먼트", "지방시", "갓스피드", "골든구스", "에르메스", "호카", "휴고 보스", "제이비엘", "카우스", "겐조", "키플링", "레고", "랑방", "롱샴", "로로피아나", "루부탱", "엠엘비", "마크 제이콥스", "마이너스 투", "무스너클", "모스키노", "엔비에이", "뉴에라", "녹타", "오메가", "온 클라우드", "온 러닝", "피에스디", "팔라스", "파텍 필립", "필립 플레인", "레이밴", "리프리젠트", "릭 오웬스", "롤렉스", "사카이", "생 로랑", "세인트 마이클", "삼성", "써코니", "스커퍼스", "소니", "스파이더", "스와로브스키", "시나 월드", "더 로우", "톰 브라운", "톰 포드", "트래비스 스콧", "엄브로", "언더커버", "발렌티노", "반클리프", "베트멍", "비비안 웨스트우드", "브이론", "웨일스 보너", "제냐"], "ar": ["نايكي", "جوردن", "أديداس", "نيو بالانس", "أسيكس", "رالف لورين", "سوبريم", "ذا نورث فيس", "مونكلير", "ستوسي", "إسنشالز", "كارهارت", "ديور", "لويس فويتون", "غوتشي", "بربري", "بالنسياغا", "برادا", "شانيل", "كروم هارتس", "بايب", "ستون آيلاند", "لاكوست", "كورتيز", "تراب ستار", "أميري", "بوما", "ييزي", "لويفي", "كندا غوس", "فندي", "أوف وايت", "بالم أنجلز", "دينم تيرز", "فيرساتشي", "هيل ستار", "تيمبرلاند", "أغ", "كونفرس", "فانز", "سالومون", "أوكلي", "باتاغونيا", "أركتيريكس", "كازابلانكا", "رود", "ميزون مارجيلا", "آمي باريس", "بالمان", "سيلين", "ميو ميو", "غويارد", "بيركنستوك", "تومي هيلفيغر", "كوتش", "لولوليمون", "ميزونو", "كروكس", "أندر آرمور", "ريبوك", "أونيتسوكا تايغر", "أليكس", "أكني ستوديوز", "ألكسندر ماكوين", "ألو يوغا", "آبل", "أرماني", "بالي", "بوز", "بوتيغا فينيتا", "بروكن بلانيت", "بولغري", "سي بي كومباني", "كاكتوس جاك", "كالفن كلاين", "كارسيكو", "كارتييه", "تشامبيون", "كوم دي غارسون", "ديكيز", "ديزل", "دولتشي آند غابانا", "دكتور مارتنز", "درو هاوس", "ديسكويرد تو", "دايسون", "إي آر دي", "إريك إيمانويل", "فير أوف غود", "فيراغامو", "غاب", "غاليري ديبت", "جيفنشي", "غودسبيد", "غولدن غوس", "هيرميس", "هوكا", "هوغو بوس", "جي بي إل", "كاوس", "كينزو", "كيبلينغ", "ليغو", "لانفان", "لونشان", "لورو بيانا", "لوبوتان", "إم إل بي", "مارك جاكوبس", "ماينس تو", "موس ناكلز", "موسكينو", "إن بي إيه", "نيو إيرا", "نوكتا", "أوميغا", "أون كلاود", "أون رانينغ", "بي إس دي", "بالاس", "باتيك فيليب", "فيليب بلين", "راي بان", "ريبريزنت", "ريك أوينز", "رولكس", "ساكاي", "سان لوران", "سانت مايكل", "سامسونج", "سوكوني", "سكافرز", "سوني", "سبايدر", "سواروفسكي", "سينا وورلد", "ذا رو", "توم براون", "توم فورد", "ترافيس سكوت", "أمبرو", "أندركفر", "فالنتينو", "فان كليف", "فيتمنتس", "فيفيان ويستوود", "فيلون", "ويلز بونر", "زينيا"], "ru": ["Найк", "Джордан", "Адидас", "Нью Баланс", "Асикс", "Ральф Лорен", "Суприм", "Норт Фейс", "Монклер", "Стюсси", "Эссеншиалс", "Кархартт", "Диор", "Луи Виттон", "Гуччи", "Барберри", "Баленсиага", "Прада", "Шанель", "Кром Хартс", "Бейп", "Стоун Айленд", "Лакост", "Кортез", "Трапстар", "Амири", "Пума", "Изи", "Лоэве", "Канада Гус", "Фенди", "Офф-Уайт", "Палм Энджелс", "Деним Тирс", "Версаче", "Хеллстар", "Тимберленд", "Угг", "Конверс", "Ванс", "Саломон", "Окли", "Патагония", "Арктерикс", "Касабланка", "Руд", "Мезон Маржела", "Ами Пари", "Бальман", "Селин", "Миу Миу", "Гояр", "Биркеншток", "Томми Хилфигер", "Коуч", "Лулулемон", "Мизуно", "Крокс", "Андер Армор", "Рибок", "Оницука Тайгер", "Аликс", "Акне Студиос", "Александр Маккуин", "Ало Йога", "Эппл", "Армани", "Балли", "Боуз", "Боттега Венета", "Брокен Планет", "Булгари", "Си Пи Компани", "Кактус Джек", "Кельвин Кляйн", "Карсико", "Картье", "Чемпион", "Ком де Гарсон", "Дикис", "Дизель", "Дольче и Габбана", "Доктор Мартенс", "Дрю Хаус", "Дискваред", "Дайсон", "И Ар Ди", "Эрик Эмануэль", "Фир оф Год", "Феррагамо", "Гэп", "Гэллери Депт", "Живанши", "Годспид", "Голден Гус", "Эрмес", "Хока", "Хьюго Босс", "Джей Би Эл", "Коус", "Кензо", "Киплинг", "Лего", "Ланвен", "Лоншан", "Лоро Пьяна", "Лубутен", "Эм Эл Би", "Марк Джейкобс", "Майнус Ту", "Мус Наклз", "Москино", "НБА", "Нью Эра", "Нокта", "Омега", "Он Клауд", "Он Раннинг", "Пи Эс Ди", "Палас", "Патек Филипп", "Филипп Пляйн", "Рэй-Бан", "Репрезент", "Рик Оуэнс", "Ролекс", "Сакай", "Сен-Лоран", "Сент Майкл", "Самсунг", "Сакони", "Скафферс", "Сони", "Спайдер", "Сваровски", "Сина Уорлд", "Зе Роу", "Том Браун", "Том Форд", "Трэвис Скотт", "Умбро", "Андеркавер", "Валентино", "Ван Клиф", "Ветман", "Вивьен Вествуд", "Вилон", "Уэйлс Боннер", "Зенья"], "el": ["Νάικι", "Τζόρνταν", "Αντίντας", "Νιου Μπάλανς", "Άσικς", "Ραλφ Λόρεν", "Σουπρίμ", "Δε Νορθ Φέις", "Μονκλέρ", "Στούσι", "Εσένσιαλς", "Κάρχαρτ", "Ντιόρ", "Λουί Βιτόν", "Γκούτσι", "Μπέρμπερι", "Μπαλενσιάγκα", "Πράντα", "Σανέλ", "Κρομ Χαρτς", "Μπέιπ", "Στόουν Άιλαντ", "Λακόστ", "Κορτέιζ", "Τραπστάρ", "Αμίρι", "Πούμα", "Γίζι", "Λοέβε", "Κάναντα Γκους", "Φέντι", "Οφ Γουάιτ", "Παλμ Έιντζελς", "Ντένιμ Τιρς", "Βερσάτσε", "Χελστάρ", "Τίμπερλαντ", "Αγκ", "Κόνβερς", "Βανς", "Σάλομον", "Όκλεϊ", "Παταγόνια", "Αρκτέριξ", "Καζαμπλάνκα", "Ρουντ", "Μεζόν Μαργκελά", "Αμί Παρί", "Μπαλμέν", "Σελίν", "Μίου Μίου", "Γκογιάρ", "Μπίρκενστοκ", "Τόμι Χίλφιγκερ", "Κόουτς", "Λουλούλεμον", "Μιζούνο", "Κροκς", "Άντερ Άρμορ", "Ρίμποκ", "Ονιτσούκα Τάιγκερ", "Άλιξ", "Άκνε Στούντιος", "Αλεξάντερ ΜακΚουίν", "Άλο Γιόγκα", "Άπλ", "Αρμάνι", "Μπάλι", "Μπόουζ", "Μποτέγκα Βένετα", "Μπρόκεν Πλάνετ", "Μπούλγκαρι", "Σι Πι Κόμπανι", "Κάκτους Τζακ", "Κάλβιν Κλάιν", "Καρσίκο", "Καρτιέ", "Τσάμπιον", "Κομ ντε Γκαρσόν", "Ντίκις", "Ντίζελ", "Ντόλτσε και Γκαμπάνα", "Ντοκ Μάρτενς", "Ντρου Χάους", "Ντισκουέρντ", "Ντάισον", "Ι Αρ Ντι", "Έρικ Εμάνουελ", "Φίαρ οφ Γκοντ", "Φεραγκάμο", "Γκαπ", "Γκάλερι Ντεπτ", "Ζιβανσί", "Γκόντσπιντ", "Γκόλντεν Γκους", "Ερμές", "Χόκα", "Χούγκο Μπος", "Τζέι Μπι Ελ", "Κοζ", "Κένζο", "Κίπλινγκ", "Λέγκο", "Λανβέν", "Λονγκσάν", "Λόρο Πιάνα", "Λουμπουτέν", "Εμ Ελ Μπι", "Μαρκ Τζέικομπς", "Μάινους Του", "Μους Νάκλς", "Μοσκίνο", "Εν Μπι Έι", "Νιου Έρα", "Νόκτα", "Ωμέγα", "Ον Κλάουντ", "Ον Ράνινγκ", "Πι Ες Ντι", "Πάλας", "Πατέκ Φιλίπ", "Φίλιπ Πλάιν", "Ρέι Μπαν", "Ρεπρεζέντ", "Ρικ Όουενς", "Ρόλεξ", "Σακάι", "Σεν Λοράν", "Σεντ Μάικλ", "Σάμσουνγκ", "Σοκόνι", "Σκάφερς", "Σόνι", "Σπάιντερ", "Σβαρόφσκι", "Σίνα Γουόρλντ", "Δε Ρόου", "Τομ Μπράουν", "Τομ Φορντ", "Τράβις Σκοτ", "Ούμπρο", "Άντερκαβερ", "Βαλεντίνο", "Βαν Κλιφ", "Βετμάν", "Βίβιαν Γουέστγουντ", "Βιλόν", "Γουέιλς Μπόνερ", "Ζένια"]}
brandList.push(...["ALYX", "Acne Studios", "Alexander McQueen", "Alo Yoga", "Apple", "Armani", "Bally", "Bose", "Bottega Veneta", "Broken Planet", "Bulgari", "CP Company", "Cactus Jack", "Calvin Klein", "Carsicko", "Cartier", "Champion", "Comme des Garçons", "Dickies", "Diesel", "Dolce & Gabbana", "Dr. Martens", "Drew House", "Dsquared2", "Dyson", "ERD", "Eric Emanuel", "Fear of God", "Ferragamo", "GAP", "Gallery Dept", "Givenchy", "Godspeed", "Golden Goose", "Hermès", "Hoka", "Hugo Boss", "JBL", "KAWS", "Kenzo", "Kipling", "LEGO", "Lanvin", "Longchamp", "Loro Piana", "Louboutin", "MLB", "Marc Jacobs", "Minus Two", "Moose Knuckles", "Moschino", "NBA", "New Era", "Nocta", "Omega", "On Cloud", "On Running", "PSD", "Palace", "Patek Philippe", "Philipp Plein", "Ray-Ban", "Represent", "Rick Owens", "Rolex", "Sacai", "Saint Laurent", "Saint Michael", "Samsung", "Saucony", "Scuffers", "Sony", "Sp5der", "Swarovski", "Syna World", "The Row", "Thom Browne", "Tom Ford", "Travis Scott", "Umbro", "Undercover", "Valentino", "Van Cleef", "Vetements", "Vivienne Westwood", "Vlone", "Wales Bonner", "Zegna"])

// Keep registered spellings for markets using the original brand name.
const brandNames=Object.fromEntries(Object.keys(languages).map(l=>[l,brandList.map((b,i)=>localizedBrands[l]?.[i]||b)]))
const brandLabel=name=>brandNames[lang][brandList.indexOf(name)]||name

const journalNames={"en": "Journal", "zh-CN": "购物专栏", "de": "Magazin", "fr": "Journal", "es": "Revista", "it": "Rivista", "pt": "Revista", "nl": "Magazine", "pl": "Magazyn", "sv": "Magasin", "da": "Magasin", "no": "Magasin", "fi": "Lehti", "cs": "Magazín", "ro": "Revistă", "hu": "Magazin", "el": "Περιοδικό", "tr": "Dergi", "ru": "Журнал", "ja": "コラム", "ko": "매거진", "ar": "المجلة"}
const brandTerms=new Map(brandList.map((n,i)=>[n.toLowerCase(),i]))
const namePattern=new RegExp('(?<![a-z0-9])('+[...brandList].sort((a,b)=>b.length-a.length).map(n=>n.replaceAll('.','\\.')).join('|')+')(?![a-z0-9])','gi')
function localTitle(t){
 const labels=brandNames[lang]
 return labels?t.replace(namePattern,m=>labels[brandTerms.get(m.toLowerCase())]||m):t
}
function directoryEntry(b){
 return `<a href="/spreadsheet/?brand=${encodeURIComponent(b.name)}"><bdi><b>${esc(b.label)}</b>${b.label!==b.name?'<span lang="en" dir="ltr">'+esc(b.name)+'</span>':''}</bdi><small>${b.ids.size.toLocaleString(lang)} ${esc(lang==='en'&&b.ids.size===1?'Item':T('Items'))}</small></a>`
}
let brandMap=[],hintIndex=0
function brandAliases(name){return [norm(name),...({'Stone Island':['stone lsland'],'Louis Vuitton':['lv'],'Alo Yoga':['alo'],Bulgari:['bvlgari'],'Gallery Dept':['gallery dept'],BAPE:['a bathing ape','bathing ape'],'Off-White':['offwhite'],Arcteryx:['arc teryx'],Stüssy:['stussy']}[name]||[])]}
function productBrands(x){
 const title=' '+norm(x.name)+' '
 return brandList.filter(name=>brandAliases(name).some(a=>title.includes(' '+a+' '))).map(name=>'<a dir="auto" href="/spreadsheet/?brand='+encodeURIComponent(name)+'">'+esc(brandLabel(name))+'</a>').join(' · ')
}
function buildBrands(){
 const titles=db.map(x=>' '+norm(x.name)+' ')
 brandMap=brandList.map((name,j)=>{
 const aliases=brandAliases(name)
 const searches=new Set([...aliases,...aliases.map(a=>a.replaceAll(' ','')),...Object.values(localizedBrands).map(v=>norm(v[j])),...({Nike:['耐克'],Moncler:['蒙口'],adidas:['阿迪'],Crocs:['洞洞鞋'],Lacoste:['鳄鱼'],'New Balance':['纽巴伦']}[name]||[])])
 const ids=new Set(),extra=' '+[...searches].join(' ')
 titles.forEach((t,i)=>{if(aliases.some(a=>t.includes(' '+a+' '))){ids.add(db[i].id);db[i].index+=extra;db[i].brandIndex=(db[i].brandIndex||'')+extra}})
 return {name,label:brandLabel(name),ids,searches}
 }).filter(b=>b.ids.size)
}
function findBrand(q){const k=norm(q);return brandMap.find(b=>b.searches.has(k))}
function brands(all=false){return `<section class="directory"><div class="bar"><h2>${T('brands')}</h2>${all?'':link('brands',T('allBrands')+'')}</div><div class="brandGrid">${brandMap.slice(0,all?Infinity:12).map(b=>`<a href="/spreadsheet/?brand=${encodeURIComponent(b.name)}" title="${esc(b.name)}"><strong dir="auto">${b.label}</strong><span>${b.ids.size.toLocaleString(lang)} ${T('Items')}</span></a>`).join('')}</div></section>`}
function calls(){return `<div class="cta"><a href="/spreadsheet/">${T('browse')}</a><a href="/image-search/">${T('Image search')}</a></div>`}
function hints(){
 const f=document.querySelector('.find input');if(!f)return
 const words=!page&&matchMedia('(max-width:780px)').matches?[brandLabel('New Balance')+' 9060',T('Shoes'),brandLabel('Jordan')+' 4',T('Weidian ID')]:[T('hint'),['Nike','Jordan','adidas'].map(brandLabel).join(' · '),T('Hoodies')+' · '+T('Shoes'),T('Weidian ID')+' 7868781997',brandLabel('New Balance')+' 9060']
 if(!page&&lang==="en")words.unshift(matchMedia('(max-width:760px)').matches?'Search or paste ID':'Search products, brands or links');f.placeholder=words[0];const opts=document.createElement('datalist');opts.id='suggest';f.after(opts);f.setAttribute('list','suggest');f.autocomplete='off'
 function suggest(){const v=norm(f.value);let matches=[...brandMap.filter(b=>[...b.searches].some(a=>a.includes(v))).map(b=>b.label),...keys.map(T).filter(s=>norm(s).includes(v))];if(v)matches.push(...db.filter(textMatcher(f.value.trim())).slice(0,8).map(x=>x.title));opts.replaceChildren(...[...new Set(matches)].slice(0,8).map(t=>new Option(t,t)))}
 if(page==='qc'){suggest();f.addEventListener('input',suggest)}else{f.removeAttribute('list');f.setAttribute('aria-haspopup','dialog')}
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)hintTimer=setInterval(()=>{if(!f.value&&document.activeElement!==f)f.placeholder=words[++hintIndex%words.length]},2800)
}

const budget=page==='spreadsheet'&&[10,20,30,50].includes(+params.get('max'))?+params.get('max'):0
function masthead(title){
 return `<div class="mast"><div><h1>${esc(title)}</h1></div></div>`
}
// Keep all directory and help entries searchable, including the folded tail.
const compactScreen=()=>typeof window!=='undefined'&&window.innerWidth<=760
function moreRows(parent,total,expand){
 const btn=document.createElement('button')
 btn.type='button';btn.className='revealRows'
 btn.textContent=T('View all')+' · '+total.toLocaleString(lang)+' ↓'
 btn.setAttribute('aria-controls',parent.id)
 btn.onclick=()=>{expand();btn.remove()}
 parent.append(btn)
}
let directoryFull=false
function indexBrands(){
 main.innerHTML+=`<div class="houses">${['Nike','adidas','New Balance','Jordan','The North Face','Puma'].map(label=>`<a href="${topicPath(label)}"><img src="/labels/${label.toLowerCase().replaceAll(' ','')}.svg" alt=""><bdi>${esc(brandLabel(label))}</bdi></a>`).join('')}</div><div class="brandIndex"><label>${searchArt}<input id="brandIndexQuery" type="search" placeholder="${esc(T('Search')+' · '+T('brands'))}" aria-label="${esc(T('brands'))}"></label><div id="letters"></div></div><div id="roll"></div>`
 const q=main.querySelector('.brandIndex input')
 const sorted=[...brandMap].sort((a,b)=>a.name.localeCompare(b.name,'en'))
 const letter=b=>b.name[0].toUpperCase()
 function update(){
 const v=norm(q.value),rows=sorted.filter(b=>!v||[...b.searches].some(a=>a.includes(v)))
 const alpha=[...new Set(rows.map(letter))]
 el('letters').innerHTML=alpha.map(l=>`<a href="#brand-${l}">${l}</a>`).join('')
 el('roll').innerHTML=alpha.map(l=>`<section id="brand-${l}"><h2>${l}</h2><div>${rows.filter(b=>letter(b)===l).map(directoryEntry).join('')}</div></section>`).join('')||esc(T('No items here yet.'))
 const roll=el('roll'),sections=[...roll.children]
 const reveal=()=>{directoryFull=true;for(const item of sections)item.hidden=false;roll.querySelector('.revealRows')?.remove()}
 if(compactScreen()&&!v&&!directoryFull&&sections.length){
  const limit=window.innerHeight*3.85-el('foot').offsetHeight-100
  const first=sections.findIndex((section,i)=>i>0&&section.getBoundingClientRect().bottom+scrollY>limit)
  if(first>0){
   for(const section of sections.slice(first))section.hidden=true
   moreRows(roll,rows.length,reveal)
  }
 }
 el('letters').onclick=reveal
 if(/^#brand-[A-Z]$/.test(location.hash)&&!v){
  reveal();el(location.hash.slice(1))?.scrollIntoView()
 }
 }
 q.oninput=update;update()
}
const joinShort={en:'Join', 'zh-CN':'注册',de:'Anmelden',fr:'Inscription',es:'Registro',it:'Iscriviti',pt:'Registo',nl:'Aanmelden',pl:'Dołącz',sv:'Gå med',da:'Tilmeld',no:'Bli med',fi:'Liity',cs:'Přidat se',ro:'Înscriere',hu:'Belépés',el:'Εγγραφή',tr:'Katıl',ru:'Вступить',ja:'登録',ko:'가입',ar:'تسجيل'}
function header(){
 syncPins()
 main.className='edition route-'+(page||'home')
 if(!page){
  const path='/'+lang+'/'
  if(location.pathname!=='/'||lang!=='en'){
   if(location.pathname!==path)history.replaceState(null,'',path+location.search+location.hash)
  }
  document.querySelector('link[rel="canonical"]')?.setAttribute('href','https://usfansspreadsheetqc.com'+(lang==='en'?'/':path))
  document.querySelector('meta[name="description"]')?.setAttribute('content',T('intro'))
 }
 document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr'
 el('nav').innerHTML=`<a class="identity" href="/${lang}/" aria-label="USFans · ${esc(T('Home'))}"><img src="/favicon.png" alt="USFans"><strong>USFans</strong></a><div id="links">${link('spreadsheet',lang==='en'?'All Products':T('allProducts'))}<a href="/qc/?origin=archive" class="${page==='qc'?'current':''}">${lang==='en'?'QC Photos':'QC'}</a>${link('brands',T('brands'))}${['','spreadsheet','qc','image-search'].includes(page)?'':link('image-search',T('Image search'))}${link('how-to-buy',lang==='en'?'How to buy':T('Shopping Guide'))}${link('faq',T('FAQ'))}${link('blog',lang==='en'?'Blog':journalNames[lang])}</div><button id="saved" title="${esc(T('Saved'))}" aria-label="${esc(T('Saved'))}" onclick="collection()">${icon('save')}${saved.length||''}</button>${controls()}<a class="join" aria-label="${esc(T('join'))}" href="https://www.usfans.com/register?ref=T2JMMC" target="_blank" rel="sponsored noopener"><span>${T('join')}</span><b>${joinShort[lang]}</b></a><button id="menuOpen" aria-expanded="false" aria-controls="links" aria-label="Menu" onclick="closeMenus();this.setAttribute('aria-expanded',el('links').classList.toggle('unfold'))"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 6h20M2 12h20M2 18h20"/></svg></button>`
 el('foot').innerHTML=`<div class="endcap"><a href="/${lang}/">USFans QC</a><div>${link('spreadsheet',T('allProducts'))}${link('brands',T('brands'))}${link('image-search',T('Image search'))}${link('qc','QC')}</div><div>${link('how-to-buy',T('Shopping Guide'))}${link('faq',T('FAQ'))}${link('blog',lang==='en'?'Blog':journalNames[lang])}</div></div><p>${esc(T('note'))}</p>`
 el('close').ariaLabel=T('Close')
}
const searchArt='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>'
let group='',sortMode='edit'
const lookBook=[["6182",1,1.33,0],["8403",1,1,2],["1765",1,1,0],["6426",1,1,3],["5152",1,1.33,1],["243",1,1,0],["8421",1,1.33,0],["1139",1,1.33,3],["7141",1,1,1],["8359",1,1.33,0],["7229",1,1.24,1],["391",1,1,0],["5993",1,1,2],["8490",1,1.33,0],["60",1,1,0],["6283",1,1.25,1],["5555",1,0.99,1],["1297",1,1.55,2],["1091",1,1,2],["6020",1,1.33,1],["1290",1,1,3],["184",1,1,1],["971",1,1,2],["4628",1,1,0],["1043",1,1.46,3],["8342",1,1,0],["8409",1,1,0],["8520",1,1.33,0],["6901",1,0.87,3],["8233",1,1,2],["8478",1,1,0],["1269",1,1.33,3],["1137",1,1,0],["4532",1,1,1],["295",1,1,3],["961",1,1,3],["8394",1,1.33,0],["8595",1,1,2],["6111",1,1,1],["6067",1,1.78,3],["7864",1,1.33,1],["8463",1,1,0],["787",1,1.28,2],["6289",1,1,3],["8419",1,1,0],["8442",1,1,0],["6490",1,1,2],["8199",1,1,2],["7223",1,1,1],["7933",1,1,1],["1258",1,1.19,2],["6161",1,1,3],["7315",1,1.25,1],["8314",1,1,2],["328",1,1.29,3],["6429",1,1.33,0],["1260",1,1,0],["8626",1,1.04,2],["4611",1,1,2],["1218",1,1,0],["8406",1,1,2],["2439",1,1,3],["8429",1,1,1],["6366",1,1,2],["8607",1,1.33,0],["8630",1,1,0],["8586",1,1.33,3],["4571",1,1.33,2],["734",1,1.4,0],["8588",1,1,0],["847",1,1,1],["2512",1,1,3],["2801",1,1,0],["4554",1,1,2],["1515",1,1,3],["7727",1,1,3],["5997",1,1.33,3],["1272",1,1.23,3],["8460",1,1,0],["4600",1,1.33,0],["8483",1,1,3],["1961",1,1.25,3],["7197",1,1,1],["830",1,1.33,2],["1873",1,1,3],["1431",1,1,0],["78",1,1,2],["8309",1,1,3],["5182",1,1,2],["4428",1,1.5,2],["5295",1,1.33,0],["8512",1,1,0],["1236",1,1,2],["8269",1,1,2],["5607",1,1.32,0],["1215",1,1,1],["2059",1,1.34,1],["2658",1,1,2],["220",1,1,0],["8451",1,1,2],["7697",1,1.33,1],["4681",1,1.33,2],["6182",2,1.48,0],["8403",2,1,2],["243",2,1.31,0],["8421",2,1,0],["1139",2,1.33,3],["7141",2,1,1],["8359",2,1.33,0],["7229",2,1.33,1],["5993",2,1.33,2],["8490",2,1.33,0],["60",2,1,0],["6283",2,1.25,1],["1297",2,1.55,2],["1091",2,1.4,2],["1290",2,1,3],["971",2,1,2],["4628",2,1,0],["1043",2,1.25,3],["8342",2,1,0],["8409",2,1,0],["8233",2,1.25,2],["8478",2,1,0],["1137",2,1,0],["8394",2,1.24,0],["8595",2,1,2],["6111",2,1.3,1],["6067",2,1.33,3],["7864",2,1.33,1],["8463",2,1.33,0],["6289",2,1.33,3],["8419",2,1,0],["8442",2,1.33,0],["8199",2,1,2],["1258",2,1.25,2],["8314",2,1,2],["1260",2,1,0],["4611",2,1,2],["1218",2,1,0],["8406",2,1,2],["6366",2,1,2],["8607",2,1.33,0],["8630",2,1,0],["8586",2,1.33,3],["4571",2,1.33,2],["734",2,1.4,0],["8500",1,1.5,3],["847",2,1.34,1],["2512",2,1,3],["2801",2,1,0],["4554",2,1,2],["5997",2,1,3],["8483",2,1,3],["78",2,1.13,2],["8309",2,1,3],["5182",2,1,2],["4428",2,1.5,2],["5295",2,1.22,0],["8512",2,1.33,0],["6183",1,1.25,3],["1236",2,1,2],["8269",2,1.34,2],["5607",2,1.23,0],["1215",2,1,1],["2059",2,1.33,1],["2658",2,1,2],["220",2,1,0],["7697",2,1.33,1],["4681",2,1,2],["6182",3,1,0],["8421",3,1.33,0],["8359",3,1.33,0],["7229",3,1.33,1],["391",2,1,0],["8490",3,1.33,0],["1297",3,1.55,2],["1091",3,0.99,2],["6020",2,1,1],["1290",3,1,3],["4628",3,1,0],["1043",3,1,3],["8342",3,1,0],["8478",3,1,0],["8394",3,1,0],["6111",3,0.63,1],["6067",3,1,3],["6289",3,1.33,3],["8419",3,1.34,0],["8442",3,1.33,0],["1258",3,1,2],["1260",3,1,0],["4611",3,1,2],["1218",3,1,0],["8406",3,1,2],["8607",3,1.33,0],["8630",3,1,0],["4571",3,1.33,2],["734",3,0.67,0],["8588",2,1,0],["847",3,1.34,1],["2512",3,1,3],["2801",3,1,0],["4600",2,1.33,0],["78",3,1,2],["4428",3,1.5,2],["5295",3,1.33,0],["8512",3,1.33,0],["6183",2,1,3],["1236",3,1,2],["5607",3,1.23,0],["1215",3,1,1],["2059",3,1.33,1],["2658",3,1,2],["7697",3,1.33,1],["4681",3,1,2]].map(([id,angle,ratio,style])=>({id,angle,ratio,style,src:'/worn/'+id+(angle===1?'':'-'+angle)+'.webp'}))
const wornIds=[...new Set(lookBook.map(l=>l.id))],wornSet=new Set(wornIds)
const lookAt=(id,n=1)=>lookBook.find(l=>l.id===id&&l.angle===n)
const pieces='1095 7368 8928 6192 4089 6833 7357 7153 4547 4070 5293 6548 6237 4861 6769 3594 5874 7302 4904 4179 2544 5463 8661 5505'.split(' ')
let feed=[],pricesNear
const styleNames={
en:'Streetwear|Minimal|Sport|Casual','zh-CN':'街头|简约|运动|休闲',fr:'Streetwear|Minimaliste|Sport|Décontracté',de:'Streetwear|Minimalistisch|Sport|Freizeit',es:'Urbano|Minimalista|Deportivo|Casual',it:'Urbano|Minimalista|Sportivo|Casual',pt:'Urbano|Minimalista|Esportivo|Casual',nl:'Streetwear|Minimalistisch|Sport|Casual',sv:'Streetwear|Minimalistisk|Sport|Vardag',pl:'Uliczny|Minimalistyczny|Sportowy|Codzienny',fi:'Katutyyli|Minimalistinen|Urheilu|Rento',da:'Gademode|Minimalistisk|Sport|Afslappet',no:'Gatemote|Minimalistisk|Sport|Avslappet',cs:'Pouliční|Minimalistický|Sportovní|Neformální',hu:'Utcai|Minimalista|Sportos|Laza',ro:'Urban|Minimalist|Sport|Lejer',el:'Δρόμου|Μίνιμαλ|Αθλητικό|Καθημερινό',tr:'Sokak|Minimal|Spor|Günlük',ja:'ストリート|ミニマル|スポーツ|カジュアル',ko:'스트리트|미니멀|스포츠|캐주얼',ru:'Уличный|Минимализм|Спорт|Повседневный',ar:'أزياء الشارع|بسيط|رياضي|يومي'}
const glyph=i=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65"><path d="'+[
'M3 9l5 3 5-5 3 5 5 3v4H3z M3 16h18 M12 10l2 2',
'M7 7q0-6 5-6t5 6l5 4-2 8-3-2v5H7v-5l-3 2-2-8z M8 7l4 3 4-3 M9 18h6',
'M8 3h8l5 6v11h-4V11v10H7V11v9H3V9z M8 3l4 5 4-5 M12 8v13',
'M7 2h10l2 20h-5l-2-13-2 13H5z M7 6h10',
'M8 3q4 6 8 0l6 4-3 5-2-1v10H7V11l-2 1-3-5z',
'M3 15a9 9 0 0 1 18 0v3H3z M3 14h18',
'M7 3h10v18H7z M11 18h2',
'M4 8h16l1 13H3z M8 9V6a4 4 0 1 1 8 0v3',
'M6 3h4l2 3 2-3h4l4 5-3 2-2-2v5H7V8l-2 2-3-2z M7 16h10l1 6h-5l-1-3-1 3H6z',
'M6 3h3q3 6 6 0h3q0 6 2 7v11H4V10q2-1 2-7',
'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
'M10 5a2 2 0 1 1 3 2l-1 1v2L2 17v1h20v-1L12 10'
][i]+'"/></svg>'
// Keep the existing masonry pitch. Only change how many cards are appended.
function boardBatch(){
 if(typeof window==='undefined'||!window.innerWidth||!window.innerHeight)return 24
 const w=window.innerWidth,h=window.innerHeight
 if(w>760)return w>=1580?24:w>1190?20:w>960?16:15
 return 2*Math.max(4,Math.min(14,Math.round((3.75*h-810)/(.56*w+54))))
}
let take=boardBatch(),boardObserver,returnToPin
const outfitsLabel={ar:'إطلالات',cs:'Outfity',da:'Outfits',de:'Outfits',el:'Σύνολα',en:'Outfits',es:'Conjuntos',fi:'Asut',fr:'Tenues',hu:'Öltözékek',it:'Outfit',ja:'コーデ',ko:'코디',nl:'Outfits',no:'Antrekk',pl:'Stylizacje',pt:'Looks',ro:'Ținute',ru:'Образы',sv:'Stilar',tr:'Kombinler','zh-CN':'穿搭'}
if(!page&&typeof history!=='undefined'){
 const view=history.state?.board
 if(view&&['','looks','weekly','s0','s1','s2','s3',...keys.map((_,i)=>String(i))].includes(view.group)&&['edit','hot','new','low','high'].includes(view.sortMode)&&Number.isInteger(view.take)&&view.take>0&&view.take<=8500){
  group=view.group;sortMode=view.sortMode;take=view.take;returnToPin=view
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('.pinLink')?.closest('article')?.querySelector('.pinMedia .pinLink')
  if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)history.replaceState({...history.state,board:{group,take,sortMode,href:a.getAttribute('href'),y:a.getBoundingClientRect().top}},'')
 },true)
}
function pinTile(x,i,look=lookAt(x.id)){
 const src=look?.src,img=src||x.img
 const ratio=src?Math.min(1.48,Math.max(1.22,look.ratio)):1
 const target=url(x)+(src?'&look='+look.angle:'')
 const count=albumFor(x).length
 return `<article><div class="pinMedia" style="--height:${ratio}"><a class="pinLink ${src?'worn':'still'}" href="${target}" aria-label="${esc(x.title)}" title="${esc(x.title)}"><img src="${esc(img)}" referrerpolicy="no-referrer" loading="${i<10?'eager':'lazy'}" alt="${esc(x.title)}"></a><button class="keep" onclick="saveItem('${x.id}');syncPins()" data-pin="${x.id}" aria-label="${T('Save')} ${esc(x.title)}">${icon('save')}</button>${count?`<button class="peek" onclick="quickPhotos('${x.id}')" aria-label="${esc(photoTag(x))} ${count}" title="${esc(provenance(x))}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="m4 18 5-4 3 2 5-6 4 5"/></svg>${count}</button>`:''}</div><a class="pinLink pinText" href="${target}" tabindex="-1"><span>${esc(x.title)}</span><b class="cost"><span data-est="${x.id}" title="${esc(T('Reference price'))}">${fresh(x)?'':'≈'}</span>${unit(x)}</b></a></article>`
}
function arrangePins(){
 const board=el('featured')
 if(!board?.clientWidth)return
 const cols=Number(getComputedStyle(board).getPropertyValue('--lanes'))||2
 const gap=board.clientWidth<680?9:14
 const width=(board.clientWidth-gap*(cols-1))/cols
 const lanes=Array(cols).fill(0)
 const nodes=Array.from(board.children)
 nodes.forEach(a=>a.style.width=width+'px')
 const heights=nodes.map(a=>a.offsetHeight)
 nodes.forEach((a,i)=>{
  const lane=lanes.indexOf(Math.min(...lanes))
  a.style.insetInlineStart=(width+gap)*lane+'px'
  a.style.top=lanes[lane]+'px'
  lanes[lane]+=heights[i]+gap+2
 })
 board.style.height=Math.max(...lanes)+'px'
}
// Rotate one pick per popularity band every Monday at 00:00 Shanghai time.
function weeklyLooks(now=Date.now()){
 const week=Math.floor((now+8*3600000-4*86400000)/604800000)
 const top=wornIds.map(id=>by[id]).filter(Boolean).sort((a,b)=>b.views-a.views||Number(a.id)-Number(b.id)).slice(0,36)
 return top.filter((x,i)=>i%3===(week+Math.floor(i/3))%3).map(x=>{
  const angles=lookBook.filter(l=>l.id===x.id)
  return [x,angles[Math.floor(week/3)%angles.length]]
 })
}
const weeklyIcon='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2c2 5-4 7-2 11 2-1 4-3 5-6 4 4 6 7 4 11-3 6-13 5-14-2-1-5 4-8 7-14Z"/></svg>'
function boardChange(value){
 if(value==='weekly'&&group!==value){sortMode='edit';document.querySelector('.pinTools select').value='edit'}
 group=value;take=boardBatch()
 document.querySelectorAll('.pinTools details').forEach(d=>d.open=false)
 const bar=document.querySelector('.pinTools');if(bar&&bar.getBoundingClientRect().top<1)window.scrollTo({top:el('featured').getBoundingClientRect().top+scrollY-bar.offsetHeight-4,behavior:'instant'})
 chooseGrid()
}
const categoryCovers=["3945","8643","6382","8518","7362","8932","8684","7942","4686","8308","8176"]
const firstLooks=['1137','391','7141','243','5152','8359','6182','1260','8421','1297','6020','60']
// Keep the same frame proportions and a stable order during a browsing session.
const boardDay=Math.floor((Date.now()+8*3600000)/86400000)
function dailyLooks(day=boardDay){
 const frame=l=>Math.min(1.48,Math.max(1.22,l.ratio))
 const pools=new Map()
 for(const l of lookBook){
  if(l.angle!==1||!by[l.id])continue
  const key=frame(l)
  if(!pools.has(key))pools.set(key,[])
  pools.get(key).push(l.id)
 }
 const offsets=new Map()
 return firstLooks.map(id=>{
  const key=frame(lookAt(id)),pool=pools.get(key)
  const n=offsets.get(key)||0
  offsets.set(key,n+1)
  return pool[(day*11+n)%pool.length]
 })
}
let stripWatcher
function trackStrip(){
 const strip=el('shopStrip')
 if(!strip?.addEventListener)return
 const update=()=>{
  const range=strip.scrollWidth-strip.clientWidth
  strip.classList.toggle('scrollable',range>1)
  if(range<=1)return
  const width=strip.clientWidth/strip.scrollWidth*52
  const progress=Math.min(1,Math.abs(strip.scrollLeft)/range)
  const left=getComputedStyle(strip).direction==='rtl'?1-progress:progress
  strip.style.setProperty('--mark',width+'px')
  strip.style.setProperty('--offset',((52-width)*left-26)+'px')
 }
 strip.addEventListener('scroll',update,{passive:true})
 stripWatcher?.disconnect()
 if(typeof ResizeObserver!=='undefined'){
  stripWatcher=new ResizeObserver(update)
  stripWatcher.observe(strip)
  for(const b of strip.children)stripWatcher.observe(b)
 }
 update()
}
function showOrder(announce=false){
 const select=document.querySelector('.fitHome .filterLine select')
 if(!select?.selectedOptions)return
 const label=select.selectedOptions[0].textContent
 select.dataset.order=sortMode
 select.title=T('Sort')+' · '+label
 const msg=el('orderHint')
 msg.textContent=label
 msg.hidden=!announce
 clearTimeout(showOrder.timer)
 if(announce)showOrder.timer=setTimeout(()=>msg.hidden=true,1900)
}
const topBrands=['Nike','adidas','New Balance','Jordan','The North Face','Puma']
const topicPath=label=>'/spreadsheet/'+label.toLowerCase().replaceAll(' ','-')+'/'
const topic=[...keys,...topBrands].find(label=>topicPath(label)===location.pathname)
if(topic&&!params.has('c')&&!params.has('brand')&&!params.has('q'))params.set(keys.includes(topic)?'c':'brand',keys.includes(topic)?String(keys.indexOf(topic)):topic)
function shopStrip(){
 const names=lang==='en'?['Shoes','Hoodies','Jackets','Pants','T-Shirts','Hats','Electronics','Accessories','Sets','Jerseys','Other']:keys.map(T)
 return `<div id="shopStrip" aria-label="${esc(T('All categories'))}">${categoryCovers.map((id,i)=>`<button type="button" data-cat="${i}" aria-pressed="${String(i)===group}" onclick="location.href=topicPath(keys[+this.dataset.cat])"><i><img src="/category-covers/${id}.webp" alt=""></i><span>${esc(names[i])}</span></button>`).join('')}</div>`
}
const matchLabels={
en:'Photo comparison|Listing|Warehouse QC', 'zh-CN':'实拍对比|商品图|仓库实拍',de:'Fotovergleich|Angebot|Lagerfoto',fr:'Comparatif photo|Fiche produit|Photo QC',es:'Comparar fotos|Producto|Foto QC',it:'Confronto foto|Prodotto|Foto QC',pt:'Comparar fotos|Produto|Foto QC',nl:'Fotovergelijking|Product|Magazijnfoto',pl:'Porównanie zdjęć|Oferta|Magazyn',sv:'Jämför bilder|Produkt|Lagerfoto',da:'Sammenlign billeder|Produkt|Lagerfoto',no:'Sammenlign bilder|Produkt|Lagerfoto',fi:'Kuvavertailu|Tuote|Varastokuva',cs:'Porovnání fotek|Produkt|Sklad',ro:'Compară pozele|Produs|Depozit',hu:'Képek összevetése|Termék|Raktár',el:'Σύγκριση εικόνων|Προϊόν|Αποθήκη',tr:'Fotoğraf karşılaştırması|Ürün|Depo',ru:'Сравнение фото|Товар|Склад',ja:'写真を比較|商品画像|倉庫写真',ko:'사진 비교|상품 사진|창고 사진',ar:'مقارنة الصور|المنتج|المستودع'}
const matchItems='7934 8643 4283 8779 8119 2276 8380 8928 8649 2345'.split(' ')
const moreMarks={'ASICS':'asics','Ralph Lauren':'ralph-lauren','Stüssy':'stussy','Moncler':'moncler','Supreme':'supreme','Carhartt':'carhartt','Balenciaga':'balenciaga','Burberry':'burberry','Dior':'dior','Gucci':'gucci','Louis Vuitton':'louis-vuitton','Prada':'prada'}
const outfitSets=[['6183','4571','2658','787'],['6182','6426','8421','8342'],['7141','5152','8520','8359'],['6283','1139','8409','6020']]
let outfitPage=0
function outfitCards(){
 return outfitSets[outfitPage].map(id=>feature(by[id],false,true)).join('')
}
function setupOutfits(){
 stopLooks?.()
 const section=el('compare'),row=el('outfitCards')
 swipe(row,turnOutfits)
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const timer=setInterval(()=>{
  if(document.hidden||dialog.open||!section.isConnected||section.matches(':hover,:focus-within'))return
  const rect=row.getBoundingClientRect()
  if(rect.top<innerHeight&&rect.bottom>0)turnOutfits(1)
 },9000)
 stopLooks=()=>clearInterval(timer)
}
function turnOutfits(delta){
 outfitPage=(outfitPage+delta+outfitSets.length)%outfitSets.length
 el('outfitCards').innerHTML=outfitCards()
 el('outfitPage').textContent=(outfitPage+1)+' / '+outfitSets.length
 syncPins();syncPricesOnFront()
}
let frontMode='qc',frontCategory=-1
const archiveHref=c=>'/qc/?origin=archive'+(c<0?'':'&c='+c)
let archivePage=0
let archiveSource
const archiveLists=new Map()
function archivePool(c){
 if(archiveSource!==db){archiveSource=db;archiveLists.clear()}
 if(!archiveLists.has(c)){
  const items=db.filter(x=>(c<0||x.c===c)&&['warehouse','USFans'].includes(x.kind)&&x.qc.length&&!x.sharedPhotos?.length&&(c>=0||!/boxer|briefs|underwear/i.test(x.name)))
   .sort((a,b)=>b.views-a.views||a.rank-b.rank).map(x=>x.id)
  archiveLists.set(c,c<0?[...matchItems,...items.filter(id=>!matchItems.includes(id))]:items)
 }
 return archiveLists.get(c)
}
function archiveItems(){
 const pool=archivePool(frontCategory)
 const start=archivePage*10
 if(pool.length<20)return pool.slice(0,10)
 // Balance the last two batches instead of repeating photos or leaving a single card.
 const pivot=(Math.ceil(pool.length/10)-2)*10
 const split=pivot+Math.ceil((pool.length-pivot)/2)
 return start<pivot?pool.slice(start,start+10):start===pivot?pool.slice(pivot,split):pool.slice(split)
}
function nextArchive(){
 const n=archivePool(frontCategory).length
 if(n<20)return
 archivePage=(archivePage+1)%Math.ceil(n/10)
 setQC(viewQC)
 el('frontGrid').scrollLeft=0
}
function slideCategories(direction){
 const rail=main.querySelector('.deptRail')
 rail.scrollBy({left:direction*(lang==='ar'?-1:1)*rail.clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function chooseArchive(e,c){
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 frontCategory=frontCategory===c&&frontMode==='qc'?-1:c
 archivePage=0;viewQC=true
 switchGrid('qc')
 const bar=main.querySelector('.shopLayout')
 if(bar.getBoundingClientRect().top<0)bar.scrollIntoView({block:'start'})
}
function markArchive(){
 for(const a of main.querySelectorAll('[data-archive-cat]')){
  if(frontMode==='qc'&&Number(a.dataset.archiveCat)===frontCategory)a.setAttribute('aria-current','true')
  else a.removeAttribute('aria-current')
 }
 el('nextArchive').hidden=archivePool(frontCategory).length<20
 el('archiveAll').href=archiveHref(frontCategory)
 for(const b of main.querySelectorAll('[data-mode-qc]'))b.setAttribute('aria-pressed',String(b.dataset.modeQc===String(viewQC)))
}
const pickIds='6237 4359 8928 7153 8607 8389 8700 7357 7775 5874'.split(' ')
const lookIds=['8586','7141','1272','78','391']
const syncPricesOnFront=()=>watch([...main.querySelectorAll('[data-value]')].map(n=>by[n.dataset.value]).filter(Boolean))
function frontGrid(){
 if(frontMode==='qc')return compareGrid()
 return (frontMode==='looks'?lookIds:pickIds).map(id=>feature(by[id],false,frontMode==='looks')).join('')
}
function switchGrid(mode){
 frontMode=mode
 markArchive()
 if(mode==='qc')main.querySelector('.frontModes').scrollLeft=0
 el('qcControls').hidden=mode!=='qc'
 el('pickControls').hidden=mode!=='picks'
 for(const b of main.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode))
 el('frontGrid').innerHTML=frontGrid()
 el('frontGrid').scrollLeft=0;syncPins()
 syncPricesOnFront()
}
let viewQC=true
function compareGrid(){
 return archiveItems().map(id=>feature(by[id],true)).join('')
}
function setQC(value){
 viewQC=value
 for(const b of main.querySelectorAll('[data-mode-qc]'))b.setAttribute('aria-pressed',String(b.dataset.modeQc===String(viewQC)))
 el('frontGrid').innerHTML=compareGrid();syncPins()
 syncPricesOnFront()
}
function openSeller(id){
 const x=by[id]
 show(x.title,`<img style="display:block;width:100%;max-height:72vh;object-fit:contain" src="${x.img}" alt="${esc(x.title)}">`)
}
function home(){
 document.title=lang==='en'?'USFans Spreadsheet – Streetwear, Sneakers & QC Photos':'USFans '+T('Spreadsheet')+' · QC '+T('Photos')
 const [,listing,archive]=(matchLabels[lang]||matchLabels.en).split('|')
 const names=lang==='en'?['Shoes','Hoodies','Jackets','Pants','T-Shirts','Hats','Tech','Accessories','Sets','Jerseys','Other']:keys.map(T)
 const picks=lang==='en'?'Featured finds':lang==='zh-CN'?'精选商品':T('recommended')
 main.innerHTML=`<div class="newEdition">
 <div class="streetCover">
 <h1 dir="auto">USFans ${lang==='en'?'Spreadsheet':esc(T('Spreadsheet'))}</h1>
 <p class="homeIntro">${esc(T("intro"))}</p>
 <div class="qbar">${searchArt}${form()}</div>
 <div class="quickTerms">${['Jordan 4','Nike Tech','Stüssy','New Balance'].map(s=>`<a href="/spreadsheet/?q=${encodeURIComponent(s)}">${esc(localTitle(s))}</a>`).join('')}</div>
 </div>
 <div class="streetBody">
 <div class="shopLayout"><aside class="shopAside"><h2>${lang==='en'?'Categories':T('All categories')}</h2><a class="browseAll" href="/spreadsheet/">${esc(T('allProducts'))} →</a><div class="categoryArrows"><button type="button" aria-label="${esc(T('Prev')+' · '+T('All categories'))}" onclick="slideCategories(-1)">‹</button><button type="button" aria-label="${esc(T('Next')+' · '+T('All categories'))}" onclick="slideCategories(1)">›</button></div><div class="deptRail" aria-label="${esc(T('All categories'))}">${names.map((name,i)=>`<a href="${archiveHref(i)}" data-archive-cat="${i}" aria-controls="frontGrid" onclick="chooseArchive(event,${i})" ${frontMode==='qc'&&frontCategory===i?'aria-current="true"':''}>${glyph(i)}<span>${esc(name)}</span><small><bdi>${archivePool(i).length} QC</bdi></small></a>`).join('')}</div>
 </aside><section class="frontPicks">
 <div class="streetRow"><div class="frontModes"><button data-mode="qc" aria-pressed="${frontMode==='qc'}" onclick="switchGrid('qc')">${lang==='en'?'QC photos':lang==='zh-CN'?'QC 图':'QC '+esc(T('Photos'))}</button><button data-mode="picks" aria-pressed="${frontMode==='picks'}" onclick="switchGrid('picks')">${picks}</button><button data-mode="looks" aria-pressed="${frontMode==='looks'}" onclick="switchGrid('looks')">${esc(T('homeLooks')[0])}</button></div></div>
 <div class="qgrid" id="frontGrid" aria-live="polite">${frontGrid()}</div>
 <div id="qcControls" ${frontMode==='qc'?'':'hidden'}><div class="photoModes"><button data-mode-qc="true" aria-pressed="${viewQC}" onclick="setQC(true)">${archive}</button><button data-mode-qc="false" aria-pressed="${!viewQC}" onclick="setQC(false)">${listing}</button><button id="nextArchive" ${archivePool(frontCategory).length<20?'hidden':''} type="button" aria-label="${esc(T('Next'))} QC" title="${esc(T('Next'))} QC" onclick="nextArchive()">↻</button></div><a id="archiveAll" href="${archiveHref(frontCategory)}">${T('View all')} →</a></div>
 <div id="pickControls" ${frontMode==='picks'?'':'hidden'}><a href="/spreadsheet/?s=recommended">${esc(T('View all'))} →</a></div>
 </section></div>
 <section id="compare">
 <div class="streetRow"><h2>${esc(T("homeLooks")[1])}</h2><div class="outfitNav"><button aria-label="${esc(T('Prev'))}" onclick="turnOutfits(-1)">‹</button><span id="outfitPage" aria-live="polite">${outfitPage+1} / ${outfitSets.length}</span><button aria-label="${esc(T('Next'))}" onclick="turnOutfits(1)">›</button></div></div>
 <div id="outfitCards">${outfitCards()}</div></section>
 <section class="homeBrands"><div class="streetRow"><h2>${esc(T('brands'))}</h2><a href="/brands/">${esc(T('View all'))} →</a></div>
 <div class="brandBand">${[...topBrands,...Object.keys(moreMarks)].map(b=>`<a href="${moreMarks[b]?'/spreadsheet/?brand='+encodeURIComponent(b):topicPath(b)}" title="${esc(brandLabel(b))}"><img loading="lazy" src="/labels/${moreMarks[b]||b.toLowerCase().replaceAll(' ','')}.svg" alt=""><bdi>${esc(brandLabel(b))}</bdi></a>`).join('')}</div></section>
 ${guideBlock()}${faqBlock()}
 </div></div>`
 if(frontMode==='qc'&&frontCategory>=0){
  const active=main.querySelector('[data-archive-cat][aria-current]')
  if(active&&active.parentElement.scrollWidth>active.parentElement.clientWidth){const rail=active.parentElement;rail.scrollLeft+=active.getBoundingClientRect().left-rail.getBoundingClientRect().left-(rail.clientWidth-active.offsetWidth)/2}
 }
 setupSteps();syncPricesOnFront()
 if(main.querySelector)setupOutfits()
}
function feature(x,q=false,look=false){
 const src=look?lookAt(x.id).src:q&&viewQC?x.qc[0]:x.img
 const badge=q?`<button class="openShot" aria-label="${esc((viewQC?'QC':T('Photos'))+' · '+x.title)}" onclick="${viewQC?'quickPhotos':'openSeller'}('${x.id}')">${viewQC?'QC × '+x.qc.length:esc(matchLabels[lang].split('|')[1])}</button>`:''
 return `<div class="pick${look?' lookTile':q&&viewQC?' archiveTile':''}"><a href="${url(x)}${look?'&look=1':''}"><div ${q&&viewQC?`onclick="if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey){event.preventDefault();quickPhotos('${x.id}')}"`:''}><img loading="${look?'lazy':'eager'}" src="${esc(src)}" alt="${esc(x.title)}"></div><span>${esc(x.title)}</span><strong><small data-est="${x.id}" title="${esc(T('Reference price'))}">${fresh(x)?'':'≈'}</small>${unit(x)}</strong></a>${badge}<button aria-label="${esc(T(saved.includes(x.id)?'Saved':'Save'))}" data-pin="${x.id}" aria-pressed="${saved.includes(x.id)}" onclick="saveItem('${x.id}')">${icon('save')}</button></div>`
}
function chooseGrid(){
 showOrder()
 const weekly=group==='weekly',style=group.startsWith('s'),only=group==='looks'||style||weekly
 const info=el('weekInfo')
 if(info){info.hidden=!weekly;info.textContent=weekly?T('weekInfo'):''}
 for(const b of el('groups').children)b.setAttribute('aria-pressed',String(group===b.dataset.group))
 const chip=el('clearCat'),isCat=/^\d+$/.test(group)
 if(chip){chip.hidden=!isCat;chip.textContent=isCat?T(keys[+group])+' ×':''}
 document.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',String(group===b.dataset.cat)))
 const label=el('styleLabel')
 if(label){label.textContent=(style?(styleNames[lang]||styleNames.en).split('|')[+group[1]]:T('Style'))+' ⌄';label.classList?.toggle('selected',style)}
 const a=db.filter(x=>only||!group||x.c===+group)
 const outfits=lookBook.filter(l=>style?l.style===+group[1]:only||!group||by[l.id].c===+group).map(l=>[by[l.id],l])
 if(!group&&sortMode==='edit'){
  const picks=dailyLooks()
  const priority=([x,l])=>l.angle===1&&picks.includes(x.id)?picks.indexOf(x.id):100
  outfits.sort((a,b)=>priority(a)-priority(b))
 }
 const stills=[...new Set([...pieces.map(id=>by[id]).filter(x=>a.includes(x)),...a.filter(x=>x.img.startsWith('/')),...a])].filter(x=>!wornSet.has(x.id)).map(x=>[x,null])
 feed=[]
 if(weekly)feed=weeklyLooks()
 else if(only)feed=outfits
 else if(sortMode==='edit'){
  for(let i=0;i<Math.max(stills.length,outfits.length);i++){
   if(stills[i])feed.push(stills[i])
   if(outfits[i])feed.push(outfits[i])
  }
 }else feed=a.map(x=>[x,lookAt(x.id)])
 if(sortMode!=='edit')feed.sort(([x],[y])=>sortMode==='hot'?y.views-x.views:sortMode==='new'?x.rank-y.rank:sortMode==='low'?x.p-y.p:y.p-x.p)
 el('allItems').href='/spreadsheet/?c='+(only?'':group)+'&s='+(sortMode==='edit'?'recommended':sortMode)
 el('allItems').textContent=T('allProducts')+' · '+a.length.toLocaleString(lang)
 pricesNear?.disconnect();boardObserver?.disconnect()
 const board=el('featured')
 board.innerHTML=feed.slice(0,take).map(([x,l],i)=>pinTile(x,i,l)).join('')
 if(el('nextPins'))el('nextPins').hidden=take>=feed.length
 if(typeof ResizeObserver!=='undefined'){
  boardObserver=new ResizeObserver(arrangePins)
  boardObserver.observe(board)
  document.fonts.ready.then(arrangePins)
 }
 if(typeof IntersectionObserver!=='undefined'){
  const visible=new Set()
  pricesNear=new IntersectionObserver(entries=>{
   for(const e of entries)e.isIntersecting?visible.add(e.target):visible.delete(e.target)
   watch([...visible].map(node=>by[node.querySelector('[data-pin]').dataset.pin]))
  },{rootMargin:'280px'})
  for(const card of board.children){pricesNear.observe(card);boardObserver?.observe(card)}
 }else watch(feed.slice(0,take).map(([x])=>x))
 arrangePins()
 if(returnToPin){
  const view=returnToPin;returnToPin=null
  const a=[...el('featured').querySelectorAll('.pinLink')].find(a=>a.getAttribute('href')===view.href)
  if(a){
   const restore=()=>window.scrollBy({top:a.getBoundingClientRect().top-view.y,behavior:'instant'})
   restore()
   document.fonts.ready.then(()=>{if(a.isConnected){arrangePins();restore()}})
  }
 }
 syncPins()
}
function morePins(){
 if(take>=feed.length)return
 const board=el('featured'),from=take
 take+=boardBatch()
 board.insertAdjacentHTML('beforeend',feed.slice(from,take).map(([x,l],i)=>pinTile(x,from+i,l)).join(''))
 for(const card of Array.from(board.children).slice(from)){pricesNear?.observe(card);boardObserver?.observe(card)}
 el('nextPins').hidden=take>=feed.length
 arrangePins();syncPins()
 if(!pricesNear)watch(feed.slice(0,take).map(([x])=>x))
}
function syncPins(){document.querySelectorAll('[data-pin]').forEach(b=>b.setAttribute('aria-pressed',String(saved.includes(b.dataset.pin))))}
const styles=[['Streetwear',['5293','6833','3731','2544','7302','8510']],['Minimal',['7153','4861','5463','3727','5505']],['Sport',['4515','1095','4494','6694','6964']],['Vintage',['4034','3731','5505','7153','1501']],['Casual',['4894','4861','6192','4179','4822']],['Summer',['6548','5463','2131','5941','6833']]]
const articleSlugs=["sneaker-shortlist", "shorts-rise", "hoodie-layering", "sneaker-colorways", "under-30", "warehouse-shoe-photos", "chest-width", "knitwear-photos", "image-search", "shipping-estimates"]
function journalCover(i){
 // The warehouse article uses the actual inspection photo. Other covers are editorial illustrations.
 if(i===5)return '<img class="storyPhoto" loading="lazy" src="'+esc(by['4283'].qc[0])+'" alt="">'
 const cell=i<5?i:i-1
 return `<span aria-hidden="true" class="storyPhoto" style="background-image:url(/journal-topics.webp);background-position:${cell%3*50}% ${Math.floor(cell/3)*50}%"></span>`
}
function journal(full){
 const tags=['fit','color','layers','length','budget','QC','size','fabric','photo','shipping']
 return `<section class="journal"><div class="lookHead"><h2>USFans ${journalNames[lang]}</h2>${full?'':link('blog',T('View all'))}</div><div class="articles">${T('articles').slice(0,full?10:3).map(([name,text],i)=>`<details id="${tags[i]}" ${full&&location.hash==='#'+tags[i]?'open':''}><summary>${journalCover(i)}<span>${esc(name)}</span></summary><p>${esc(text)}</p><a href="/blog/${articleSlugs[i]}/">${esc(T("Details"))} →</a> <a href="${['/spreadsheet/?c=0','/spreadsheet/?c=3','/spreadsheet/?c=1','/spreadsheet/?c=0','/spreadsheet/?max=30','/qc/','/how-to-buy/','/spreadsheet/?c=1','/image-search/','/faq/'][i]}">${T('browse')}</a></details>`).join('')}</div></section>`
}
const firstPageIds='6237 4359 8928 7153 8607 8389 8700 7357 7775 5874 1095 7354 8934 8643 8397 4904 7966 6769 6005 7997 4605 8395 4547 8474'.split(' ')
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

 if(page==='blog'&&articleSlugs.includes(location.pathname.split('/')[2])){
  const i=articleSlugs.indexOf(location.pathname.split('/')[2]),[name,body]=T('articles')[i]
  document.title=name+' | USFans QC'
  const dest=['/spreadsheet/?c=0','/spreadsheet/?c=3','/spreadsheet/?c=1','/spreadsheet/?c=0','/spreadsheet/?max=30','/qc/','/how-to-buy/','/spreadsheet/?c=1','/image-search/','/faq/'][i]
  main.innerHTML=`<article class="journalPage"><a href="/blog/">← USFans ${journalNames[lang]}</a><h1>${esc(name)}</h1><p>${esc(body)}</p><a class="goRead" href="${dest}">${esc(T('browse'))} →</a></article>`
  return
 }
 if(page==='blog'){document.title='USFans '+journalNames[lang];main.innerHTML=masthead('USFans '+journalNames[lang])+journal(true);if(location.hash)el(location.hash.slice(1))?.scrollIntoView();return}

 const title=({'brands':T('brands'),'faq':T('FAQ'),'how-to-buy':T('Shopping Guide'),'spreadsheet':T('Spreadsheet'),'image-search':T('Image search'),qc:'QC · '+T('Photos'),product:T('Details')})[page]
 if(switching||lang!=='en')document.title=(topic?(keys.includes(topic)?T(topic):brandLabel(topic))+' · ':'')+title+' | USFans QC'
 main.innerHTML=masthead(page==='spreadsheet'?(topic?'USFans '+(keys.includes(topic)?T(topic):brandLabel(topic))+' '+T('Spreadsheet'):lang==='en'?'All Products':T('allProducts')):page==='faq'?'USFans '+title+' · '+T('faq').length:page==='how-to-buy'?'USFans '+title:title)
 if(page==='brands')return indexBrands()
 if(page==='faq'||page==='how-to-buy'){
 const faq=page==='faq'
 main.innerHTML+=faq?faqBlock():guideBlock();if(faq)setupFAQ();else {setupSteps();if(/^#step[0-7]$/.test(location.hash)){const step=el(location.hash.slice(1));step.open=true;step.scrollIntoView()}}return
 }
 if(page==='product')return product(by[params.get('id')],switching)
 if(page==='image-search'){
 main.innerHTML+=`<div class="studio"><div class="sampleArt"><img id="sampleImage" src="/7368.webp" alt="${T('sample')}"></div><div class="upload" ondragover="event.preventDefault();this.classList.add('dragging')" ondragleave="this.classList.remove('dragging')" ondrop="event.preventDefault();this.classList.remove('dragging');match(event.dataTransfer.files[0])"><svg width="46" height="46" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.25" fill="none"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M12 18V7m-5 5 5-5 5 5"/></svg><p>${lang==='en'?'Drop a photo here or choose a file. Crop around one item for closer matches. Your photo stays on this device.':esc(T('faq')[4][1])}</p><button onclick="el('pic').click()">${T('Image search')}</button> <input type="file" accept="image/*" hidden id="pic" onchange="match(this.files[0])"><button onclick="sample()">${T('sample')}</button><div role="status" id="matching"></div></div></div>`
 if(!switching)try{
   const prior=JSON.parse(sessionStorage.hubImage7985||'null')
   if(Array.isArray(prior))imageIds=[...new Set(prior.map(String).filter(id=>by[id]))].slice(0,96)
  }catch{}
 showMatches()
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
 main.innerHTML+=form()+(params.has('edit')&&styles[+params.get('edit')]?'<a class="clearBudget" href="/spreadsheet/">'+styles[+params.get('edit')][0]+' ×</a>':'')+(budget?'<a class="clearBudget" href="/spreadsheet/">'+T("Budget")+' &lt; $'+budget+' USD ×</a>':'');let f=main.querySelector('form')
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
  if(main.querySelector('.mast')?.append){
   main.querySelector('.mast').append(main.querySelector('form'))
   const shop=document.createElement('div');shop.className='shopBody'
   const results=document.createElement('div');results.className='results'
   results.append(main.querySelector('.tools'),el('grid'),el('pager'))
   shop.append(el('categories'),results);main.append(shop)
   if(innerWidth<901)el('categories').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
  }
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
  main.querySelector('.mast').append(main.querySelector('form'))
  const albums=db.filter(x=>albumFor(x).length)
  const archived=albums.filter(x=>!reference(x)).length
  const options=[['',T('Photos'),albums.length],['archive','QC',archived],['gallery',T('Photos')+' / '+T('sharedPhoto'),albums.length-archived]]
  main.querySelector('.tools').insertAdjacentHTML('beforebegin',`<div class="sources">${options.map(([value,label,count])=>`<label><input type="radio" name="origin" id="${value==='archive'?'archiveOnly':value?'refsOnly':'allSources'}" ${(params.get('origin')||'')===value?'checked':''} onchange="offset=0;draw()"><span>${esc(lang==='en'?({'':'All photos',archive:'Warehouse QC',gallery:'Seller & shared'})[value]:label)} <b>${count.toLocaleString(lang)}</b></span></label>`).join('')}</div><details class="sourceNote"><summary>${T('Details')}</summary><p>${esc(T('archiveQC'))} ${esc(T('inspectRef'))}</p></details>`)
 }
 el('cat').value=filter;el('sort').value=sorting;if(switching)draw();else search()
 if(page==='image-search'&&params.has('matches')&&imageIds?.length&&!switching)main.querySelector('.tools').scrollIntoView({block:'start'})
}
const norm=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
async function search(){
 let ticket=++seq;remote=[];draw()
 if(term&&!productQuery(term)&&!/\b\d{9,12}\b/.test(term)&&!keys.some(k=>norm(k)===norm(term)||norm(T(k))===norm(term))&&!findBrand(term)&&!exactQuery(term)&&term.length<=90){
 let r=await get('/api/search?q='+encodeURIComponent(term)).catch(()=>[])
 if(seq===ticket&&r.length){remote=r;draw()}
 }
}
// Numeric IDs are only interchangeable inside the same marketplace.
function productQuery(raw){
 const q=raw.trim()
 if(/^\d{9,12}$/.test(q))return {w:q}
 if(/^#?\d{1,6}$/.test(q))return {id:primaryId(q.replace('#',''))}
 if(!/(?:[a-z][\w+.-]*:\/\/|\b[\w-]+\.[a-z]{2,}\/)/i.test(q))return null
 try{
  const u=new URL(/^https?:\/\//i.test(q)?q:'https://'+q)
  if(u.username||u.password||u.port)return {}
  const host=u.hostname.toLowerCase().replace(/^www\./,'')
  if(host==='usfans.com'){
   const m=u.pathname.match(/^\/product\/3\/(\d{9,12})\/?$/)
   return m?{w:m[1]}:{}
  }
  if(['weidian.com','weidian.cn','shop.weidian.com','m.weidian.com'].includes(host)&&/^\/item\.html\/?$/.test(u.pathname)){
   const ids=[...u.searchParams].filter(([k])=>k.toLowerCase()==='itemid')
   return ids.length===1&&/^\d{9,12}$/.test(ids[0][1])?{w:ids[0][1]}:{}
  }
  if(host==='findspreadsheet.com')return db.some(x=>x.u===u.pathname)?{path:u.pathname}:{}
  if((u.origin===location.origin||host==='usfansspreadsheetqc.com')&&u.pathname==='/product/'&&/^\d{1,6}$/.test(u.searchParams.get('id')))return {id:primaryId(u.searchParams.get('id'))}
 }catch{}
 return {}
}
function badLink(term){const q=productQuery(term);return q&&!q.id&&!q.w&&!q.path}
function textMatcher(term,remote=[]){
 const lookup=productQuery(term)
 if(lookup)return x=>lookup.w?x.w===lookup.w:lookup.id?x.id===lookup.id:lookup.path?x.u===lookup.path:false
 const rawKey=norm(term),localJordan=norm(localTitle('Jordan'))
 const key=localJordan&&rawKey.startsWith(localJordan+' ')?'jordan'+rawKey.slice(localJordan.length):rawKey,tokens=key.split(' '),brand=findBrand(term),cat=keys.findIndex(k=>norm(T(k))===key||norm(k)===key)
 const model=key.match(/(?:^| )(?:air )?(?:jordan|aj) *([0-9]{1,3})(?: |$)/)
 if(model){
  const re=new RegExp('(?:^| )(?:jordan|aj) *'+model[1]+'(?![0-9])')
  const rest=key.replace(model[0],' ').split(' ').filter(Boolean)
  return x=>re.test(x.index)&&rest.every(k=>x.index.includes(k))
 }
 const numbers=tokens.filter(k=>/^\d+$/.test(k)).map(k=>new RegExp('(^|[^0-9])'+k+'(?![0-9])'))
 return x=>cat>=0?x.c===cat:brand?brand.ids.has(x.id):(x.title===term||x.name===term||numbers.every(re=>re.test(x.index))&&(remote.includes(x.id)||tokens.every(k=>x.index.includes(k))))
}
// A stable page size prevents skipped items on language and currency changes.
const pageSize=compactScreen()?2*Math.max(3,Math.min(12,Math.floor((window.innerHeight*4.2-(page==='image-search'?1100:760))/(window.innerWidth*.53+56)))):24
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
 if(page==='spreadsheet'&&params.has('edit')&&styles[+params.get('edit')])all=all.filter(x=>styles[+params.get('edit')][1].includes(x.id))
 if(budget)all=all.filter(x=>Number((x.p/7.26).toFixed(2))<budget)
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
 offset=Math.floor(offset/pageSize)*pageSize
 if(page!=='image-search'||imageIds)history.replaceState(null,'',(topic&&((keys.includes(topic)&&String(keys.indexOf(topic))!==filter)||(topBrands.includes(topic)&&selectedBrand?.name!==topic))?'/spreadsheet/':location.pathname)+'?'+new URLSearchParams({...((page==='spreadsheet'&&params.has('edit'))?{edit:params.get('edit')}:{}),...(budget?{max:budget}:{}),q:term,c:filter,s:sorting,n:offset,...(selectedBrand?{brand:selectedBrand.name}:{}),...(origin?{origin}:{})}))
 const shown=list.slice(offset,offset+pageSize)
 const countLabel=list.length.toLocaleString(lang)+' '+(lang==='en'&&list.length===1?'Item':T('Items'))
 const selected=filter!==''?T(keys[Number(filter)]):''
 el('count').textContent=[selected,page==='spreadsheet'&&selectedBrand?.label,countLabel].filter(Boolean).join(' · ')
 const empty=page==='image-search'&&!imageIds?'':`<div class="emptyGrid"><p>${esc(T(badLink(term)?'wrongLink':'No items here yet.'))}</p><a href="/${page}/">${esc(T('Clear all'))}</a></div>`
 el('grid').innerHTML=shown.length?shown.map(listing).join(''):empty;syncPins()
 el('pager').innerHTML=list.length>pageSize?`<button onclick="step(-pageSize)" ${offset?'':'disabled'}>${T('Prev')}</button>${1+Math.floor(offset/pageSize)} / ${Math.ceil(list.length/pageSize)}<button onclick="step(pageSize)" ${offset+pageSize>=list.length?'disabled':''}>${T('Next')}</button>`:''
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
  const b=strip.children[id==='album'&&activeItem.qc.length&&!reference(activeItem)?activeItem.qc.indexOf(images[photoIndex]):photoIndex]
  if(!b)continue
  b.setAttribute('aria-current','true')
  if(strip.scrollHeight>strip.clientHeight+2){const dy=b.getBoundingClientRect().top-strip.getBoundingClientRect().top;if(dy<0||dy+b.offsetHeight>strip.clientHeight)strip.scrollTop+=dy-(strip.clientHeight-b.offsetHeight)/2;continue}
  const delta=b.getBoundingClientRect().left-strip.getBoundingClientRect().left
  if(delta<0||delta+b.offsetWidth>strip.clientWidth)strip.scrollLeft+=delta-(strip.clientWidth-b.offsetWidth)/2
 }
}
function skipBrokenPhoto(node){
 const u=node.getAttribute('src'),x=activeItem
 if(!x||!images.includes(u)||u===x.img||albumFor(x).includes(u))return
 ;(x.failedPhotos??=new Set()).add(u)
 gallery(x)
}
function gallery(x,target){
 if(x!==activeItem)return
 const current=target||images[photoIndex],qc=albumFor(x)
 const next=[...new Set([x.variant,x.img,...lookBook.filter(l=>l.id===x.id).map(l=>l.src),...qc,...(x.sellerArchive||[]),...(x.altCovers||[]),...(x.packaging||[]),...(x.more||[]).map(u=>x.localLooks?.get(u)||u),...(x.saved||[]),...(x.extra||[])].filter(u=>u&&!x.failedPhotos?.has(u)))]
 if(next.length===images.length&&next.every((u,i)=>images[i]===u)){
  if(target)selectImage(Math.max(0,images.indexOf(target)))
  return
 }
 images=next
 photoIndex=Math.max(0,images.indexOf(current))
 const separate=qc.length&&!reference(x)
 const strip=bottom=>'<div class="thumbs">'+(bottom&&separate?qc:images).map((u,i)=>{
  const tag=x.packaging?.includes(u)?T('packOnly'):qc.includes(u)?photoTag(x):T('Photos')
  return `<button onclick="${bottom?'openQC':'selectImage'}(${i}${bottom&&separate?',true':''})" title="${esc(tag)} ${i+1}"><img onerror="skipBrokenPhoto(this)" loading="${i<8?'eager':'lazy'}" referrerpolicy="no-referrer" src="${esc(u)}" alt="${esc(tag)} ${i+1}">${bottom&&qc.includes(u)?'<span>'+esc(tag)+'</span>':''}</button>`
 }).join('')+'</div>'
 const arrow=(dir,key,s)=>`<button class="turn" aria-label="${T(key)}" onclick="selectImage(photoIndex+${dir})">${s}</button>`
 el('gallery').innerHTML=`<div class="stage"><img fetchpriority="high" id="photo" onerror="skipBrokenPhoto(this)" onclick="openQC(photoIndex)" referrerpolicy="no-referrer" src="${esc(images[photoIndex])}" alt="${esc(x.title)}">${images.length>1?arrow(-1,'Prev','‹')+arrow(1,'Next','›'):''}</div>`+strip(false)
 el('album').innerHTML=(x.packaging?.length?`<p class="provenance">${esc(T('packOnly'))}</p>`:'')+(qc.length?`<p class="provenance"><strong>${esc(photoTag(x))} × ${qc.length}</strong> · ${esc(provenance(x))}</p>`:'')+strip(true)
 if(el('albumTitle')?.setAttribute)el('albumTitle').textContent=qc.length&&!reference(x)?'QC · '+T('Photos'):T('Product photos')
 selectImage(photoIndex)
 swipe(el('gallery').querySelector?.('.stage'),dir=>selectImage(photoIndex+dir))
 if(dialog?.open&&dialog.querySelector('.qcZoom'))openQC(albumOnly?qcIndex:photoIndex,albumOnly)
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
 choiceSummary()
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
 if(x.sellerArchive?.length)saved={...saved,referencePhotos:[...x.sellerArchive,...(saved.referencePhotos||[])]}
 if(!saved.referencePhotos?.length)return ''
 const refs=saved.referencePhotos.map(u=>u.startsWith('/uploads/')?'https://findspreadsheet.com'+u:u)
 x.referencePhotos=refs
 return `<div class="referenceSet"><b>${esc(T('sellerRef'))}</b><div class="tiles">${refs.map((u,j)=>`<button type="button" onclick="previewReference(${j})"><img alt="${esc(T('Photos'))} ${j+1}" referrerpolicy="no-referrer" loading="lazy" src="${esc(u)}" onerror="this.parentElement.hidden=true"></button>`).join('')}</div></div>`
}
function previewReference(j){
 const n=images.indexOf(activeItem.referencePhotos[j])
 if(n>=0)openQC(n)
}
const optionTerms=['Model|Version','型号|版本','Modell|Version','Modèle|Version','Modelo|Versión','Modello|Versione','Modelo|Versão','Model|Versie','Model|Wersja','Modell|Version','Model|Version','Modell|Versjon','Malli|Versio','Model|Verze','Model|Versiune','Modell|Verzió','Μοντέλο|Έκδοση','Model|Sürüm','Модель|Версия','モデル|バージョン','모델|버전','الطراز|الإصدار']
function optionLabel(name){
 const label=name.trim().replace(/[：:]$/,'').trim()
 const terms=optionTerms[Object.keys(languages).indexOf(lang)].split('|')
 if(/^(model|型号)$/i.test(label))return terms[0]
 if(/^(version|版本)$/i.test(label))return terms[1]
 if(/^(color and style|style and color|颜色和款式)$/i.test(label))return T('Style')+' / '+T('Color')
 const m=label.match(/^(colou?rs?|corol|color classification|color scheme|颜色|颜色分类|style|款式|size|shoe size|clothing size|尺码|尺寸)[ -]*(\d*)$/i)
 if(!m)return localTitle(name)
 return T(/^(style|款式)$/i.test(m[1])?'Style':/size|尺码|尺寸/i.test(m[1])?'Size':'Color')+(m[2]?' '+m[2]:'')
}
const variantWords={
 en:'Short|Medium|Long|Pairs|Khaki|Dark|Light|Sky blue',
 'zh-CN':'短款|中款|长款|双|卡其色|深|浅|天蓝色',
 de:'Kurz|Mittel|Lang|Paar|Khaki|Dunkel|Hell|Himmelblau',
 fr:'Court|Moyen|Long|Paires|Kaki|Foncé|Clair|Bleu ciel',
 es:'Corto|Mediano|Largo|Pares|Caqui|Oscuro|Claro|Azul cielo',
 it:'Corto|Medio|Lungo|Paia|Cachi|Scuro|Chiaro|Azzurro',
 pt:'Curto|Médio|Longo|Pares|Cáqui|Escuro|Claro|Azul-celeste',
 nl:'Kort|Middel|Lang|Paar|Kaki|Donker|Licht|Hemelsblauw',
 pl:'Krótkie|Średnie|Długie|Pary|Khaki|Ciemny|Jasny|Błękitny',
 sv:'Kort|Mellan|Lång|Par|Khaki|Mörk|Ljus|Himmelsblå',
 da:'Kort|Mellem|Lang|Par|Khaki|Mørk|Lys|Himmelblå',
 no:'Kort|Middels|Lang|Par|Khaki|Mørk|Lys|Himmelblå',
 fi:'Lyhyt|Keskipitkä|Pitkä|Parit|Khaki|Tumma|Vaalea|Taivaansininen',
 cs:'Krátké|Střední|Dlouhé|Páry|Khaki|Tmavá|Světlá|Nebesky modrá',
 ro:'Scurt|Mediu|Lung|Perechi|Kaki|Închis|Deschis|Albastru cer',
 hu:'Rövid|Közepes|Hosszú|Pár|Khaki|Sötét|Világos|Égszínkék',
 el:'Κοντό|Μεσαίο|Μακρύ|Ζεύγη|Χακί|Σκούρο|Ανοιχτό|Γαλάζιο',
 tr:'Kısa|Orta|Uzun|Çift|Haki|Koyu|Açık|Gök mavisi',
 ru:'Короткие|Средние|Длинные|Пары|Хаки|Тёмный|Светлый|Голубой',
 ja:'ショート|ミディアム|ロング|足|カーキ|ダーク|ライト|空色',
 ko:'짧은 길이|중간 길이|긴 길이|켤레|카키|진한|연한|하늘색',
 ar:'قصير|متوسط|طويل|أزواج|كاكي|داكن|فاتح|أزرق سماوي'
}
function localOption(text){
 const words=T('colorWords')
 if(!Array.isArray(words)||lang==='en')return text
 const names='black white grey blue green red pink brown beige purple orange yellow navy silver'.split(' ')
 const v=variantWords[lang].split('|')
 const length=['short','medium','long'].indexOf(text.trim().toLowerCase())
 if(length!==-1)return v[length]
 const color=m=>words[names.indexOf(m.toLowerCase().replace('gray','grey'))]||m
 return text.replace(/^(\d+)\s+pairs\s*/i,(_,n)=>['zh-CN','ja','ko'].includes(lang)?n+v[3]:v[3]+' × '+n+' ')
 .replace(/【all /gi,'【').replace(/\b(?:sky blue|navy blue|khaki)\b/gi,m=>m.toLowerCase()==='sky blue'?v[7]:m.toLowerCase()==='khaki'?v[4]:words[12])
 .replace(/(?<![a-z])(?:(light|dark) )?(black|white|grey|gray|blue|green|red|pink|brown|beige|purple|orange|yellow|navy|silver)\b/gi,(_,shade,hue)=>{
 const base=color(hue)
 if(!shade)return base
 const tone=v[shade.toLowerCase()==='dark'?5:6]
 return ['fr','it','es','pt','ro'].includes(lang)?base+' '+tone:tone+(lang==='zh-CN'?'':' ')+base
 }).replace(/ and /gi,' / ')
}
async function loadOptions(x,version=renderVersion){
 const local=x.optionsRow||await savedOptions(x).catch(()=>null)
 if(activeItem!==x||version!==renderVersion)return
 const saved=local?.w===x.w?local:{}
 x.extra=saved.images||[]
 x.localLooks=new Map([...[...(saved.archiveLooks||[]),...(saved.colorRefs||[]),saved.sharedStyle].filter(Boolean).map(a=>[a.url,a.file]),...(saved.groups||[]).flatMap(g=>g.options.filter(b=>b.archiveMatch).map(b=>[b.image,b.backup]))])
 for(const [original,localFile] of Object.entries(x.archivedURLs||{}))x.localLooks.set(original,localFile)
 x.extra=x.extra.map(u=>x.localLooks.get(u)||u)
 x.saved=(saved.gallery||[]).filter(p=>p.startsWith('/uploads/')).map(p=>'https://findspreadsheet.com'+p).map(u=>x.localLooks.get(u)||u)
 gallery(x)
 const spec=x.spec||((saved.groups?.length||saved.listingState)?saved:await get('/api/options?ids='+x.id).catch(()=>null))
 if(activeItem!==x||version!==renderVersion)return
 const dest=el('variants')
 if(spec?.w!==x.w||!spec.groups?.length){
  if(spec?.w===x.w&&spec.images?.length){x.extra=spec.images.map(u=>x.localLooks.get(u)||u);gallery(x)}
  dest.innerHTML=referenceStrip(x,saved)+(saved.listingState?`<p class="listingNote">${esc(T(saved.listingState==='single'?'noVariants':'verifyOptions'))}</p>`:'')+`<a class="checkOptions" target="_blank" rel="sponsored noopener" href="${buyURL(x)}">${saved.listingState?'':T('Style')+' / '+T('Size')+' · '}USFans</a>`
  return
 }
 x.spec=spec
 x.localSpec=saved
 groups=spec.groups.map(g=>({
  name:saved.sharedStyle?T("Size"):lang==='zh-CN'&&g.zh||g.name,
  options:g.options.map(v=>({...v,label:localTitle(lang==='zh-CN'&&v.zh||localOption(v.label)),image:v.backup||v.image}))
 }))
 x.extra=(spec.images||[]).map(u=>x.localLooks.get(u)||u)
 const last=picked.length?picked:spec===saved?(params.get('variant')||'').split('.').map(Number):[]
 const initial=resolvePicks(spec,groups.map((g,i)=>Number.isInteger(last[i])&&last[i]>=0&&last[i]<g.options.length?last[i]:0))
 picked=initial.map(v=>v.j)
 dest.innerHTML=referenceStrip(x,saved)+groups.map(({name,options},i)=>{
  const label=optionLabel(name)
  const tiles=options.some(b=>b.image)
  return `<div role="group" id="opt${i}" aria-label="${esc(label)}"><b>${esc(label)} <output>${esc(options[picked[i]].label)}</output></b><div class="${tiles?'tiles':'chips'}">${options.map(({label,image,crop},j)=>`<button type="button" aria-label="${esc(label)}" aria-pressed="${j===picked[i]}" ${initial[i].allowed&&!initial[i].allowed.has(j)?"disabled":""} title="${esc(label)}" onclick="pickVariant(${i},${j})">${crop?detailView(options[j]):image?`<img referrerpolicy="no-referrer" src="${esc(image)}" alt="${esc(label)}" loading="${j<12?'eager':'lazy'}" decoding="async" onerror="imageFallback(this)">`:esc(label)}</button>`).join('')}</div></div>`
 }).join('')
 x.variant=groups.map((g,n)=>g.options[picked[n]].image).find(Boolean)
 gallery(x,x.variant)
 choiceSummary()
}
async function shareProduct(native,button){
 const link=new URL(location.href)
 for(const key of [...link.searchParams.keys()])if(!['id','variant','look'].includes(key))link.searchParams.delete(key)
 link.hash=''
 if(native&&navigator.share){
  try{await navigator.share({title:activeItem.title,url:link.href});return}catch(e){if(e.name==='AbortError')return}
 }
 try{
  await navigator.clipboard.writeText(link.href)
  const label=button.textContent
  button.textContent=T('copied');button.disabled=true
  setTimeout(()=>{button.textContent=label;button.disabled=false},1600)
 }catch{
  show(T('copyLink'),`<input id="manualLink" readonly value="${esc(link.href)}" aria-label="${esc(T('copyLink'))}">`)
  el('manualLink').select()
 }
}
function choiceSummary(){
 const summary=el('choiceSummary')
 if(!summary||!groups.length)return
 const text=groups.map((g,n)=>g.options[picked[n]]?.label).filter(Boolean).join(' · ')
 summary.textContent=text+' — '+T('chooseAgain')
 summary.hidden=false
 const dock=main.querySelector('.buyDock')
 if(dock){dock.textContent=T('buy');const note=document.createElement('small');note.textContent=summary.textContent;dock.append(note)}
}
async function product(x,switching=false){
 if(!x?.id){
  main.innerHTML=`<section class="emptyGrid"><h1>${esc(T('Temporarily unavailable'))}</h1><a href="/spreadsheet/">${esc(T('allProducts'))} →</a></section>`
  return
 }
 if(!switching)noteVisit(x.id,Number(params.get('look')))
 document.title=x.title+' | USFans QC'
 main.innerHTML=`<a class="back" href="/spreadsheet/" onclick="if(document.referrer.startsWith(location.origin+'/')&&history.length>1){event.preventDefault();history.back()}">← ${T('Spreadsheet')}</a><div class="product"><div class="visuals"><div id="gallery"></div><section class="detailAlbum"><h2 id="albumTitle">QC · ${T('Photos')}</h2><div id="album"></div></section></div><section class="itemInfo"><small>${T(keys[x.c])} · #${x.id}</small><div class="itemBrands">${productBrands(x)}</div><h1>${esc(x.title)}</h1><h2>${unit(x)} ${stat(x)}</h2>${x.w?`<p>${T('Weidian ID')} · ${x.w}</p><div id="variants" aria-live="polite">…</div><p id="choiceSummary" hidden></p><p class="buyNote">${esc(T('previewOnly'))} ${esc(T('info'))}</p><a class="buy" target="_blank" rel="sponsored noopener" href="${buyURL(x)}">${T('buy')}</a>`:`<a class="buy" target="_blank" rel="noopener" href="https://findspreadsheet.com${esc(x.u)}">${T('View source')}</a>`}<div class="bar detailLinks"><a href="#albumTitle">${esc(albumFor(x).length?photoTag(x):T('Product photos'))} ↓</a>${pinButton(x.id)}<button class="shareAction" onclick="shareProduct(false,this)">${esc(T('copyLink'))}</button><button class="shareAction" onclick="shareProduct(true,this)">${esc(T('shareLink'))}</button>${link('how-to-buy',T('Shopping Guide'))}${link('faq',T('FAQ'))}</div></section></div>`
 const buy=main.querySelector?.('.product .buy')
 if(buy && x.w && typeof IntersectionObserver!=='undefined'){
  const dock=buy.cloneNode(true)
  dock.classList.add('buyDock')
  dock.hidden=true
  main.append(dock)
  productObserver=new IntersectionObserver(([entry])=>{dock.hidden=entry.isIntersecting});productObserver.observe(buy)
 }
 activeItem=x;images=[];groups=[];if(!switching)picked=[]
 if(el('variants')?.querySelector)await loadOptions(x)
 else gallery(x)
 const focus=lookAt(x.id,Number(params.get('look')))?.src
 if(!switching&&activeItem===x&&focus&&images.includes(focus))selectImage(images.indexOf(focus))
 watch([x])
}
let albumOnly=false
function openQC(n,archive=false){
 albumOnly=archive
 qcSlides=archive?albumFor(activeItem):images
 if(!qcSlides.length)return
 qcIndex=(n+qcSlides.length)%qcSlides.length
 selectImage(images.indexOf(qcSlides[qcIndex]))
 const x=activeItem,isQC=albumFor(x).includes(qcSlides[qcIndex])
 const packaging=x.packaging?.includes(qcSlides[qcIndex])
 const qcTag=isQC?photoTag(x):T('Product photos'),qcRefLabel=packaging?T('packOnly'):isQC?provenance(x):''
 const src=esc(x.zoom?.[qcSlides[qcIndex]]||qcSlides[qcIndex])
 show(qcTag+' · '+(qcIndex+1)+' / '+qcSlides.length,`<div class="qcZoom">${qcRefLabel?'<p>'+esc(qcRefLabel)+'</p>':''}<img referrerpolicy="no-referrer" src="${src}" alt="${esc(qcTag)} ${qcIndex+1}">${qcSlides.length>1?`<div><button onclick="openQC(qcIndex-1,albumOnly)">← ${T('Prev')}</button><button onclick="openQC(qcIndex+1,albumOnly)">${T('Next')}</button></div>`:''}</div>`)
 swipe(dialog.querySelector?.('.qcZoom img'),dir=>openQC(qcIndex+dir,albumOnly))
}
document.addEventListener('keydown',e=>{
 if(dialog.open&&dialog.querySelector('.qcZoom')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();openQC(qcIndex+(e.key==='ArrowRight'?1:-1),albumOnly)}
})
async function sample(){
 try{await match(await (await fetch('/7368.webp',{cache:'no-store'})).blob())}
 catch{el('matching').textContent=T('Temporarily unavailable')}
}
const visualFiles=new Map()
function visualFile(path){
 if(!visualFiles.has(path))visualFiles.set(path,fetch(path).then(async res=>{
  if(!res.ok)throw Error()
  if(path.endsWith('.json'))return res.json()
  const data=await res.arrayBuffer()
  if(!data.byteLength||data.byteLength%194)throw Error()
  return data
 }).catch(err=>{visualFiles.delete(path);throw err}))
 return visualFiles.get(path)
}
async function originalIds(file){
 if(!globalThis.crypto?.subtle||file.size>4000000)return []
 const [table,digest]=await Promise.all([visualFile('/local-pictures.json'),file.arrayBuffer().then(bytes=>crypto.subtle.digest('SHA-256',bytes))])
 const hash=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')
 return table[hash]||[]
}
async function match(file,popup=false){
 const dest=el("matching")
 if(!file)return;el('pic').value='';let ticket=++seq;el('matching').textContent=T('Matching…')
 try{
 const [img,buf,extra,exact]=await Promise.all([createImageBitmap(file),visualFile('/visual.bin'),visualFile('/local-pictures.bin').catch(()=>null),originalIds(file).catch(()=>[])])

 const cv=document.createElement('canvas');cv.width=cv.height=8
 const c=cv.getContext('2d');c.fillStyle='white';c.fillRect(0,0,8,8);c.drawImage(img,0,0,8,8);img.close()
 let pix=c.getImageData(0,0,8,8).data.filter((_,i)=>i%4!==3),index=new Uint8Array(buf),scores=new Map()
 if(index.length%194||!index.length)throw Error()
 for(const data of [buf,extra]){if(!data||data.byteLength%194)continue;index=new Uint8Array(data)
 for(let k=0;k<index.length;k+=194){let ix=index[k]+index[k+1]*256,s=0
 for(let j=0;j<192;j++)s+=(pix[j]-index[k+j+2])**2
 scores.set(ix,Math.min(scores.get(ix)??Infinity,s))}
 }
 for(const id of exact)if(by[id])scores.set(Number(id),-1)
 if(ticket!==seq||!dest?.isConnected)return
 matchTotal=scores.size
 if(!popup){
  if(searchPicture)URL.revokeObjectURL(searchPicture)
  searchPicture=URL.createObjectURL(file)
 }
 imageIds=[...scores].sort((a,b)=>a[1]-b[1]).slice(0,96).map(r=>String(r[0]));try{sessionStorage.hubImage7985=JSON.stringify(imageIds)}catch{if(popup){location.assign('/image-search/');return}}
 if(popup){location.assign('/image-search/?matches=1');return}
 showMatches();offset=0;el('cat').value=filter='';el('sort').value=sorting='new';draw();main.querySelector('.tools')?.scrollIntoView({block:'start'})
 }catch{if(ticket!==seq||!dest?.isConnected)return;dest.textContent=T('Could not read this photo. Try a JPG or PNG.')}
}
async function catalogData(){
 try{
  const r=await fetch('/catalog.bin',{cache:'no-store'})
  if(!r.ok)throw Error()
  return await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()
 }catch{return get('/catalog.json')}
}
async function init(){
 if(homeLocale)remember('hubLang',homeLocale)
 const strings=get('/i18n/'+lang+'.json')
 let id=params.get('id')
 if(page==='product'&&Object.hasOwn(mergedIds,id)){id=mergedIds[id];params.set('id',id);history.replaceState(null,'',location.pathname+'?'+params+location.hash)}
 if(page==='faq'||page==='how-to-buy'){
  dict=await strings;db=[];by=Object.create(null);header();return openPage()
 }
 if(page==='product'&&/^\d{1,6}$/.test(id)){
  const [labels,row]=await Promise.all([strings,savedOptions({id}).catch(()=>null)])
  if(row?.item?.id===id&&row.w===row.item.w){
   dict=labels
   const x={...row.item,title:localTitle(row.item.titles[lang]||row.item.name),optionsRow:row}
   restoreQuote(x);db=[x];by=Object.create(null);by[id]=x
   header();return openPage()
  }
 }
 let titles;[dict,db,titles]=await Promise.all([strings,catalogData(),get('/titles/'+lang+'.json')])
 by=Object.create(null);db.forEach((x,i)=>{restoreQuote(x);x.title=localTitle(titles[i]||x.name);indexItem(x);by[x.id]=x})


 buildBrands();header();if(page)openPage();else home();hints()
 if(location.hash==='#compare'||location.hash==='#guide'||location.hash==='#answers')el(location.hash.slice(1))?.scrollIntoView()
}
init().catch(err=>{console.error(err);main.innerHTML='<button onclick="location.reload()">↻ '+(dict?T('Home'):'USFans')+'</button>'})

function controls(){
 const make=(id,active,values,title)=>`<div class="chooser"><button aria-label="${title} · ${active}" aria-controls="${id}" aria-expanded="false" onclick="toggleMenu(this)">${active.split('-')[0].toUpperCase()}</button><div class="options" id="${id}" hidden>${Object.entries(values).map(([code,label])=>`<button aria-pressed="${code===active}" onclick="chooseOption('${id}','${code}')">${id==='fx'?code:label}</button>`).join('')}${id==='fx'?'<a href="https://www.exchangerate-api.com/" target="_blank" rel="noopener">USD 1 = CNY 7.26 · FindSpreadsheet<br>≈ ExchangeRate-API · 2026-12-24</a>':''}</div></div>`
 return '<div class="preferences">'+make('langs',lang,languages,T('Language'))+make('fx',currency,rates,new Intl.DisplayNames([lang],{type:'currency'}).of(currency))+'</div>'
}
document.addEventListener('click',e=>{
 for(const menu of document.querySelectorAll('#helpNav[open],.refine[open]'))if(!menu.contains(e.target))menu.open=false
 if(!e.target.closest('#nav')){el('links')?.classList.remove('unfold');el('menuOpen')?.setAttribute('aria-expanded','false')}
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')for(const menu of document.querySelectorAll('#helpNav[open],.refine[open]'))menu.open=false
})
function closeNav(){
 el('links')?.classList.remove('unfold')
 el('menuOpen')?.setAttribute('aria-expanded','false')
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNav()})
function closeMenus(){
 document.querySelectorAll('.options:not([hidden])').forEach(m=>{m.hidden=true;m.previousElementSibling.setAttribute('aria-expanded','false')})
}
function toggleMenu(btn){
 closeNav()
 const m=btn.nextElementSibling,open=m.hidden;closeMenus()
 if(open){m.hidden=false;btn.setAttribute('aria-expanded','true');const b=m.querySelector('[aria-pressed=true]');m.scrollTop=b.offsetTop-60;b.focus({preventScroll:true})}
}
function chooseOption(id,c){closeMenus();if(id==='langs')return setLang(c);else{changeCurrency(c)}}
document.addEventListener('click',e=>{if(!e.target.closest('.preferences'))closeMenus()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelector('.options:not([hidden])')?.previousElementSibling.focus();closeMenus()}})
document.addEventListener('focusin',e=>{if(!e.target.closest('.preferences'))closeMenus()})
function sectionTop(path,key){
 return page?'':`<div class="bar"><h2>USFans ${T(key)}<span>.</span></h2><a href="/${path}/">${T('Details')}</a></div>`
}
function guideTools(){
 const [ship,how,welcome,terms,mine]=T('guideTools').map(esc)
 const out=(path,label,ad=false)=>`<a href="https://www.usfans.com/${path}" target="_blank" rel="${ad?'sponsored ':''}noopener">${label} <span aria-hidden="true">↗</span></a>`
 const symbol=d=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`
 return `<div class="guideTools"><div>${symbol('M3 7 12 2 21 7V17L12 22 3 17Z M3 7 12 12 21 7 M12 12V22 M7.5 4.5 16.5 9.5V14')}<strong>${out('estimation',ship)}</strong><p>${how}</p></div><div>${symbol('M3 5H21V9a3 3 0 0 0 0 6V19H3V15a3 3 0 0 0 0-6Z M14 5V7 M14 11V13 M14 17V19')}<strong>${welcome}</strong><p>${terms}</p><div>${out('register?ref=T2JMMC',esc(T('join')),true)}${out('user/coupon',mine)}</div></div></div>`
}
function setupSteps(){
 // Only mount the current example, including after language changes.
 for(const step of main.querySelectorAll('.steps details')){
  const mount=()=>{
   const host=step.querySelector('.walkCapture')
   if(!host)return
   if(!step.open){host.replaceChildren();return}
   if(host.firstElementChild)return
   const n=Number(step.id.slice(4)),example=document.createElement(n?'guide-example':'finder-example')
   example.setAttribute('aria-hidden','true')
   if(n)example.setAttribute('step',n)
   host.append(example)
  }
  step.addEventListener('toggle',mount);mount()
 }
 const tabs=main.querySelectorAll('.stepIndex a')
 const update=()=>tabs.forEach((a,i)=>a.setAttribute('aria-current',el('step'+i).open?'step':'false'))
 for(const d of main.querySelectorAll('.steps details'))d.addEventListener('toggle',update)
 update()
}
function guideScreen(i,title){
 return `<figure><button aria-label="${esc(title)}" onclick="show(this.getAttribute('aria-label'),this.firstElementChild.outerHTML)"><div class="walkCapture ${i?'stepCapture':'finderCapture'}"></div><span>⤢</span></button><figcaption>${i<3?'USFans QC':'USFans · '+esc(T('guideLabels')[0])}</figcaption></figure>`
}
function guideBlock(){
 const paths=['/','/spreadsheet/?q=Nike+M2K','/product/?id=1095','https://usfans.com/estimation','https://usfans.com/product/3/7689279440','https://www.usfans.com/help/HCON_STATIC_047','https://usfans.com/beginner-guide','https://www.usfans.com/help/HCON_STATIC_062']
 return `<section class="learn" id="guide">${sectionTop('how-to-buy','Shopping Guide')}${page?`<nav class="stepIndex">${T('walk').map(([q],i)=>`<a href="#step${i}" onclick="el('step${i}').open=true"><small>0${i+1}</small>${esc(q)}</a>`).join('')}</nav>`:''}<div class="steps">${T('walk').map(([q,a],i)=>`<details id="step${i}" name="guideSteps" ${page&&i===0?'open':''}><summary><b>0${i+1}</b>${esc(q)}</summary><div class="lesson"><div><strong class="howTip">${esc(T("stepTips")[i])}</strong><p>${esc(a)}</p><a href="${paths[i]}" ${i>=3?'target="_blank" rel="noopener"':''}>${[T('Home'),T('Spreadsheet'),T('Details'),'USFans · '+T('calcShip'),T('buy'),'USFans · QC','USFans · '+T('Shopping Guide'),'USFans · '+T('trackParcel')][i]}</a></div>${guideScreen(i,q)}</div></details>`).join('')}</div>${guideTools()}</section>`
}
function question(q,answers){
 return `<details><summary>${esc(q)}</summary>${answers.map(a=>`<p>${esc(a)}</p>`).join('')}</details>`
}
function faqBlock(){
 if(page)return fullFAQ()
 const f=T('faq'),w=T('walk'),[start,buy,ship,track]=T('faqPopular')
 const rows=[[start,[T('aboutAgent'),f[0][1]]],[buy,[w[4][1],w[6][1]]],[f[8][0],[f[8][1],w[5][1]]],[f[5][0],[f[5][1]]],[ship,[w[3][1],f[17][1]]],[track,[w[7][1],f[16][1]]]]
 return `<section class="learn" id="answers"><h2>USFans ${esc(T('FAQ'))}<span>.</span></h2><form class="homeHelp" action="/faq/"><input type="search" name="q" placeholder="${esc(T('faqSearch'))}" aria-label="${esc(T('faqSearch'))}" required><button>${esc(T('Search'))}</button></form><div class="faqJump">${T('faqGroups').map((name,i)=>`<a href="/faq/#topic${i}">${esc(name)}</a>`).join('')}</div><div class="popular">${rows.map(([q,a])=>question(q,a)).join('')}</div><a class="allFAQ" href="/faq/">${esc(T('View all'))} (${f.length}) <span>→</span></a></section>`
}
function fullFAQ(){
 const groups=[[0,1,2,3,4,24,25,26,27,28,31],[6,7,9,10,11,12,23,29,32,33],[5,8,14,15,34,35,36],[13,16,17,18,19,20,21,22,30,37,38,39]]
 const help={0:'009',1:'027',5:'047',6:'009',7:'053',8:'014',9:'009',13:'009',14:'047',15:'014',16:'029',17:'053',18:'009',19:'045',22:'045',23:'029',25:'009',29:'009',30:'071',33:'053',34:'053',35:'029',36:'047',37:'062',38:'063',39:'029'}
 const aliases={0:'spreadsheet how to buy usfansspreadsheet',3:'weidian link converter id w2c',4:'reverse image search find by photo',8:'QC photos quality check',10:'discount code coupon',16:'refund exchange returns',17:'volumetric dimensional shipping cost',24:'fits outfit finds',25:'weidian link converter W2C',29:'order status purchase time',30:'storage period warehouse 90 60 days',32:'shipping calculator estimation cost',33:'refund freight shipping deposit',35:'wrong item QC inspection',37:'tracking number 17track tracking details',38:'tracking not updating',39:'claim missing damaged parcel'}
 function row(i){
  const [q,a]=T('faq')[i]
  const path=help[i]?'https://www.usfans.com/help/HCON_STATIC_'+help[i]:i===4?'/image-search/':i===32?'https://www.usfans.com/estimation':i===24||i===27||i===28?'/':'/how-to-buy/'
  const external=path.startsWith('https:')
  return `<details id="faq${i+1}" data-alias="${esc(aliases[i]||'')}"><summary>${esc(q)}</summary><p>${esc(a)}</p><a class="sourceFAQ" href="${path}" ${external?'target="_blank" rel="noopener"':''}>${external?'USFans · '+T('Details')+' ↗':(i===4?T('Image search'):path==='/'?T('Home'):T('Shopping Guide'))+' →'}</a></details>`
 }
 const names=T('faqGroups'),placeholder=esc(T('faqSearch'))
 const refs=['009','029','014','062'].map((code,i)=>`<a target="_blank" rel="noopener" href="https://www.usfans.com/help/HCON_STATIC_${code}">USFans · ${esc([T('Shopping Guide'),T('faq')[16][0],'QC',T('walk')[7][0]][i])}</a>`).join('')
 return `<section class="learn faqPage" id="answers"><div class="faqTools"><label><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" id="faqInput" aria-label="${placeholder}" placeholder="${placeholder}"></label><div class="faqJump">${names.map((n,j)=>`<a href="#topic${j}">${esc(n)}</a>`).join('')}</div></div><p id="noFAQs" role="status" hidden>${esc(T('faqEmpty'))} <button id="faqReset">${esc(T('Clear all'))}</button></p><div class="topics">${groups.map((g,j)=>`<div id="topic${j}" tabindex="-1"><h3>${esc(names[j])}</h3>${g.map(row).join('')}</div>`).join('')}</div><div class="refs">${refs}</div></section>`
}
const fullTopics=new Set()
function setupFAQ(){
 const box=el('faqInput'),groups=Array.from(el('answers').querySelectorAll('.topics>div'))
 function filterQuestions(){
  const words=norm(box.value).split(' ').filter(Boolean)
  const limit=compactScreen()?Math.max(2,Math.min(8,Math.floor((window.innerHeight*4-1180)/305))):Infinity
  for(const g of groups){
   g.querySelector('.revealRows')?.remove()
   let found=0
   for(const d of g.querySelectorAll('details')){
    const text=norm(['USFans',d.dataset.alias,g.querySelector('h3').textContent,d.querySelector('summary').textContent,...Array.from(d.querySelectorAll('p'),p=>p.textContent)].join(' '))
    d.hidden=!words.every(w=>text.includes(w))
    if(!d.hidden)found++
   }
   g.hidden=!found
   if(!words.length&&found>limit&&!fullTopics.has(g.id)){
    const items=[...g.querySelectorAll('details')]
    const reveal=()=>{fullTopics.add(g.id);items.forEach(d=>d.hidden=false)}
    if(items.some(d=>location.hash==='#'+d.id||d.open))reveal()
    else{items.slice(limit).forEach(d=>d.hidden=true);moreRows(g,found,reveal)}
   }
  }
  el('noFAQs').hidden=groups.some(g=>!g.hidden)
 }
 box.value=new URLSearchParams(location.search).get('q')||''
 filterQuestions()
 box.addEventListener('input',filterQuestions)
 const reset=()=>{box.value='';filterQuestions()}
 el('faqReset').onclick=()=>{reset();box.focus()}
 for(const a of el('answers').querySelectorAll('.faqJump a'))a.onclick=reset
 groups.find(g=>'#'+g.id===location.hash)?.scrollIntoView()
 if(/^#faq[0-9]+$/.test(location.hash)){const d=el(location.hash.slice(1));if(d){d.open=true;d.scrollIntoView()}}
}
