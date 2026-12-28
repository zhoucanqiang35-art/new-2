import {matcher} from './match.js'
import {variantLabels} from './variants.js'
import {cats} from './content.js'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],json=async u=>{let r=await fetch('/'+u);if(!r.ok)throw Error(u);return r.json()}
const livePrices=['hipobuyspreadsheetqc.com','www.hipobuyspreadsheetqc.com'].includes(location.hostname)
const updates=new Map()
if(livePrices)try{for(const [id,v] of JSON.parse(sessionStorage.getItem('hipo-prices')||'[]'))if(Date.now()-v.at<300000&&v.usd>0&&v.cny>0)updates.set(id,v)}catch{}
function applyPrices(rows){
 for(const row of rows){const v=updates.get(row.id);if(v){row.price=v.usd;row.cny=v.cny}}
}
const page=document.body.dataset.page,params=new URLSearchParams(location.search)
const languages='en zh fr de es it pt nl pl sv fi da no ro cs hu el tr uk ja ko ar'.split(' ')
function readSetting(key){try{return localStorage.getItem(key)}catch{return null}}
function storeSetting(key,value){try{localStorage.setItem(key,value);return true}catch{return false}}
function getSaved(){
 try{const a=JSON.parse(readSetting('hsaved'));return new Set(Array.isArray(a)?a.filter(id=>/^\d+$/.test(id)&&(!allowedIds||allowedIds.has(id))):[])}catch{return new Set()}
}
let allowedIds
const saved=new Set(),explicit=languages.includes(params.get('lang'))
const language=()=>explicit?params.get('lang'):languages.includes(readSetting('hlang'))?readSetting('hlang'):'en'
const lang=language()
const [icons,meta,dict,copy,terms]=await Promise.all([json('icons.json'),json('meta.json'),lang==='en'?{}:json('lang/'+lang+'.json'),lang==='en'?{}:json('locale/'+lang+'.json'),lang==='en'?null:json('style-terms.json').catch(()=>null)])
const currency=()=>[params.get('currency'),readSetting('hunit')].find(k=>Object.hasOwn(meta.rates,k))||'USD'
const unit=currency()
function route(path){
 const u=new URL(path,location.href)
 if(u.origin!==location.origin)return u.href
 if(explicit)u.searchParams.set('lang',lang)
 if(params.has('currency'))u.searchParams.set('currency',unit)
 if(u.searchParams.has('q')&&!u.searchParams.has('qlang')&&lang!=='en')u.searchParams.set('qlang',lang)
 return u.pathname+u.search+u.hash
}
function follow(e){
 const link=e.target.closest('a[href]')
 if(!link||link.origin!==location.origin||link.getAttribute('href').startsWith('#'))return
 const url=route(link.href)
 if(link.getAttribute('href')!==url)link.setAttribute('href',url)
}
document.addEventListener('click',follow,true)
document.addEventListener('auxclick',follow,true)
function refreshSettings(){
 if(language()!==lang||currency()!==unit){location.reload();return}
 const current=getSaved();saved.clear();current.forEach(id=>saved.add(id))
 sync();if(page==='saved')render()
}
window.addEventListener('pageshow',e=>{if(e.persisted)refreshSettings()})
window.addEventListener('storage',e=>{if(['hlang','hunit','hsaved'].includes(e.key))refreshSettings()})
let data,ui={...dict.ui,...copy},titles=dict.titles||{}
const db=()=>data??=json('catalog.json').then(rows=>{applyPrices(rows);return rows}).catch(error=>{data=null;throw error})
if(getSaved().size){allowedIds=new Set((await db()).map(x=>x.id));getSaved().forEach(id=>saved.add(id))}
const localizedCategories=new Map(cats.map(([id,name])=>[id,ui[name]||name]))
const categoryName=x=>localizedCategories.get(x.cat)||''
const money=new Intl.NumberFormat(lang,{style:'currency',currency:unit,maximumFractionDigits:2}),fmt=(n,cny)=>money.format(unit==='CNY'?(+cny||n*7.26):n*meta.rates[unit]/meta.rates.USD)
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let alias={'Spreadsheet':'All finds','Image Search':'Image search','How to Buy':'How to buy','QC Finder':'QC photos','Warehouse QC':'QC photos','Warehouse QC photos':'QC photos','Seller':'Product photos','QC Comparisons':'Compare','Featured finds':'Popular picks','Join HipoBuy':'Join KakoBuy','Buy on HipoBuy':'Buy on KakoBuy','Latest arrivals':'Latest arrivals','Search products, paste a link or enter an ID':'Search products, brands or Weidian ID','Compare seller photos with real warehouse QC shots.':'Explore 7,988 finds, compare prices and check QC photos.'}
if(lang==='zh') Object.assign(ui,{'QC Comparisons':'实拍对照','Warehouse QC':'仓库实拍','Warehouse QC photos':'仓库质检实拍','QC Finder':'查实拍','Seller':'卖家图','Blog':'文章','Spreadsheet':'全部商品','How to Buy':'购物指南','Join HipoBuy':'注册 HipoBuy','Buy on HipoBuy':'前往 HipoBuy 购买','Popular':'热门','Search products, paste a link or enter an ID':'输入商品名、链接或微店编号','Name, link or ID':'商品名、链接或编号','Featured finds':'精选商品','Other agents':'其他代购平台','Shop by budget':'按预算选购','Check new user offers on HipoBuy':'查看 HipoBuy 新人优惠','Compare seller photos with real warehouse QC shots.':'并排查看卖家商品图和真实仓库质检照片。','Default order':'默认排序','Most QC photos':'实拍最多','Most viewed':'浏览最多','Same listing, historical orders. Size and color may vary.':'同一链接下的历史订单，颜色和尺码可能不同。','How to Buy on HipoBuy':'如何在 HipoBuy 购物','Drop a photo here or browse your device':'拖入照片或从设备中上传','Your photo stays in this browser. Results are visual matches.':'图片在浏览器中匹配，相似结果仅供参考。'})
if(lang==='zh')Object.assign(ui,{'Inspection references':'验货参考图','Archived QC':'历史质检图','All QC':'全部质检图','Archived QC photos':'历史质检照片','Reference':'参考图','archived':'张历史图','reference':'张参考图','No verified warehouse album for this listing.':'暂无可核验的仓库相册。','Saved listing images for this Weidian ID. The warehouse, order and variant are unverified.':'同一微店编号下的历史商品图片，仓库、订单及款式尚未核实。','Historical inspection photos from the LoveGoBuy archive, matched by Weidian ID. Your order and variant may differ.':'按微店编号匹配的 LoveGoBuy 历史质检照片，订单与款式可能不同。'})
if(lang==='zh')Object.assign(ui,{'Shared & packaging':'共用图及包装','Shared photo':'共用图','Shared listing photos':'共用商品图','Packaging only':'仅包装照片','Shared weighing photo':'共用称重图','Weighing photo':'称重图','These saved images show the shoe box only. They cannot confirm the shoes inside.':'历史照片仅展示鞋盒，无法核实盒内鞋款。','Multiple listings use this image. The displayed weight is not verified for this item.':'多个商品链接共用这张图，不能据此判断本款重量。','These images appear in archived listing galleries. They do not verify this item, variant or order.':'这些图片来自历史商品相册，不能确认具体商品、款式或订单。'})
if(lang==='zh')Object.assign(ui,{'QC Gallery':'质检图库','Find QC':'查实拍','QC photos':'质检照片','QC Photos':'质检照片','products':'件商品','All':'全部','Featured':'精选','Most photos':'照片最多','See all albums':'查看全部相册','Compare':'对比','Product details':'商品详情','View product':'查看商品','Paste a HipoBuy or Weidian link, item ID or product name':'粘贴商品链接、编号或名称','Search QC photos':'搜索质检图','Warehouse':'仓库实拍','Archived':'历史质检','All sources':'全部来源','Photo view':'单图','Search all products':'搜索所有商品','More albums':'更多相册'})
if(lang==='zh')Object.assign(ui,{'References':'验货参考图','All albums':'全部相册','QC only':'仅看质检','Photo gallery':'图片库','Photo archive':'历史相册','Most photos':'图片最多'})
if(lang==='zh')Object.assign(ui,{'Product photos':'商品图','Other purchasing platforms':'其他代购平台','Copy product link':'复制商品链接','Search by image':'以图搜图','Paste an image (Ctrl+V) or drag it here':'粘贴图片或拖放至此','Paste a HipoBuy or Weidian link or item ID':'粘贴 HipoBuy 或微店链接、商品编号','Link Converter':'链接转换','Product Base':'全部商品','Shortcuts':'快捷入口','Popular':'热门搜索','Categories':'分类','Open Weidian listing':'打开微店商品','Original FindSpreadsheet listing':'查看主站商品','Style':'款式','Size':'尺码','Color':'颜色','Weidian item':'微店编号','Catalog price from FindSpreadsheet. Other currencies are estimates. Confirm the style, size and final price on HipoBuy.':'商品价格来自 FindSpreadsheet，其他币种为估算。请在 HipoBuy 核对款式、尺码和最终价格。'})
if(lang==='zh')Object.assign(ui,{'QC Finder':'质检图库','Photo gallery':'商品图库'})
const variants=terms?variantLabels(lang,ui,terms):{text:s=>s,group:s=>s}
const t=s=>{
 if(lang==='en'||!s)return s
 if(/^\d+ (QC|archived|reference|Archived QC|Warehouse QC|Shared & packaging|Inspection references)$/.test(s)){
  const [n,...words]=s.split(' ');return n+' '+t(words.join(' '))
 }
 if(/^(Archived QC|Warehouse QC|Shared & packaging|Reference) · \d+$/.test(s)){
  const [label,n]=s.split(' · ');return t(label)+' · '+n
 }
 if(/^Photo \d+$/.test(s))return t('Photo')+' '+s.slice(6)
 if(s.startsWith('Enlarge '))return t('Enlarge')+' '+t(s.slice(8))
 if(/^Under \$\d+$/.test(s))return t('Under')+' '+s.slice(6)
 let v=Object.hasOwn(ui,s)?ui[s]:ui[alias[s]]||s
 return String(v).replace(/KakoBuy Fit|KakoBuy/gi,'HipoBuy')
}
function translate(node){
 if(lang==='en')return
 const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT)
 let n
 while(n=walker.nextNode()){
  if(n.parentElement.closest('[data-title],[data-price],svg,script,#choices,#locale,#currency,[data-term],.agents,.optionrow,.viewerhead,#counter'))continue
  const s=n.data.trim()
  if(s&&t(s)!==s)n.data=n.data.replace(s,()=>t(s))
 }
 for(const el of node.querySelectorAll('[placeholder],[aria-label],[title],img[alt]')){
  for(const key of ['placeholder','aria-label','title','alt']){
   const v=el.getAttribute(key)
   if(!v)continue
   const id=el.closest('article')?.querySelector('[data-title]')?.dataset.title||el.closest('#listing,.sellerphotos')&&$('#listing')?.dataset.id
   el.setAttribute(key,key==='alt'&&titles[id]?titles[id]:t(v))
  }
 }
}
function draw(node=document.body){
 node.querySelectorAll('i[data-i]:empty').forEach(el=>el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[el.dataset.i]||'')+'</svg>')
 node.querySelectorAll('[data-title]').forEach(el=>{if(titles[el.dataset.title])el.textContent=titles[el.dataset.title]})
 node.querySelectorAll('[data-price]').forEach(el=>el.textContent=fmt(+el.dataset.usd,el.dataset.cny))
 node.querySelectorAll('[data-budget]').forEach(el=>el.textContent=fmt(+el.dataset.budget))
 translate(node)
 sync()
}
function sync(){all('[data-save]').forEach(el=>{let on=saved.has(el.dataset.save);el.classList.toggle('on',on);el.setAttribute('aria-pressed',on)});$('.saved').classList.toggle('on',saved.size>0)}
$('#menu').onclick=()=> $('nav').classList.toggle('show')
document.documentElement.lang=lang
document.documentElement.dir=lang==='ar'?'rtl':'ltr'
if(lang!=='en'){
 const product=titles[$('#listing')?.dataset.id]
 const section=page==='faq'?t('HipoBuy FAQ'):page==='how-to-buy'?t('How to buy on HipoBuy'):!page?t('HipoBuy QC Finder'):t(document.title.split(' | ')[0])
 document.title=(product||section)+' | HipoBuy'
}

const panel=$('#settings')
let anchor
function alignPanel(){
 if(!panel.open)return
 const rect=anchor.getBoundingClientRect()
 const edge=anchor.closest('.actions').getBoundingClientRect()
 const left=Math.max(8,Math.min(lang==='ar'?edge.left:edge.right-panel.offsetWidth,document.documentElement.clientWidth-panel.offsetWidth-8))
 panel.style.left=left+'px'
 panel.style.top=(rect.bottom+9)+'px'
}
window.addEventListener('resize',alignPanel)
panel.onclose=()=>{if(!panel.open)anchor?.setAttribute('aria-expanded','false')}
document.addEventListener('click',e=>{if(panel.open&&!panel.contains(e.target)&&!e.target.closest('#locale,#currency'))panel.close()})
document.addEventListener('focusin',e=>{if(panel.open&&!panel.contains(e.target)&&!e.target.closest('#locale,#currency'))panel.close()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.open){panel.close();anchor.focus()}})
window.addEventListener('scroll',()=>{if(panel.open)panel.close()},{passive:true})
for(const [selector,key,label,options,current] of [['#locale','hlang','Language',languages,lang],['#currency','hunit','Currency',Object.keys(meta.rates),unit]]){
 const trigger=$(selector);trigger.textContent=current.toUpperCase()
 trigger.setAttribute('aria-controls','settings')
 trigger.setAttribute('aria-expanded','false')
 trigger.onclick=()=>{
 if(panel.open&&anchor===trigger){panel.close();return}
 anchor?.setAttribute('aria-expanded','false')
 anchor=trigger;trigger.setAttribute('aria-expanded','true')
 $('nav').classList.remove('show')
 const opts=document.createElement('div'),title=document.createElement('h3')
 opts.className='choices';title.textContent=t(label);$('#choices').replaceChildren(title,opts)
 for(const code of options){
 const btn=document.createElement('button')
 btn.textContent=key==='hlang'?new Intl.DisplayNames([code],{type:'language'}).of(code):code
 btn.setAttribute('aria-pressed',code===current)
 if(code===current)btn.className='selected'
 btn.onclick=()=>{
  const u=new URL(location.href),param=key==='hlang'?'lang':'currency'
  if(key==='hlang'&&params.has('q')&&!params.has('qlang'))u.searchParams.set('qlang',lang)
  if(!storeSetting(key,code)||params.has(param))u.searchParams.set(param,code)
  if(u.href===location.href)location.reload();else location.replace(u)
 };opts.append(btn)
 }
 panel.setAttribute('aria-label',t(label));if(!panel.open)panel.show();alignPanel();const selected=opts.querySelector('.selected');if(selected){selected.focus({preventScroll:true});opts.scrollTop=selected.offsetTop-opts.offsetTop-70}
 }
}
all('dialog').forEach(d=>d.onclick=e=>{if(e.target===d||e.target.closest('[data-close]'))d.close()})
function zoom(src,alt){$('#zoom img').alt=alt||t('Enlarged product');$('#zoom img').src=src;$('#zoom').showModal()}
document.addEventListener('click',event=>{
let el=event.target.closest('button');if(!el)return
if(el.hasAttribute('data-zoom'))zoom(el.querySelector('img').src,el.querySelector('img').alt)
if(el.hasAttribute('data-swap'))$('.bigpic img').src=el.querySelector('img').src
if(el.hasAttribute('data-qc')){$('#chosen').src=el.querySelector('img').src;zoom($('#chosen').src)}
if(el.dataset.slide){let rail=$('.rail'),dx=rail.children[1].offsetLeft-rail.children[0].offsetLeft,limit=rail.scrollWidth-rail.clientWidth,v=+el.dataset.slide;rail.scrollTo({left:v>0&&rail.scrollLeft>=limit-2?0:v<0&&rail.scrollLeft<2?limit:rail.scrollLeft+dx*v,behavior:'smooth'})}
if(el.dataset.save){let id=el.dataset.save;if(saved.has(id))saved.delete(id);else saved.add(id);storeSetting('hsaved',JSON.stringify([...saved]));sync();if(page==='saved')render()}
})
const input=$('#search input')
const category=params.get('cat')||'',kind=page==='qc'?params.get('kind')||'':''
all('a[data-kind]').forEach(a=>{a.classList.toggle('selected',a.dataset.kind===kind);let u=new URL(a.href);if(category)u.searchParams.set('cat',category);for(const k of ['q','sort','max','lang','qlang'])if(params.has(k))u.searchParams.set(k,params.get(k));a.href=u})
if(kind==='shared'){$('#sort option[value=qc]').textContent=t('Most photos')}
all('[data-cat]').forEach(a=>{
 const u=new URL(a.href)
 if(page==='saved')u.pathname='/saved/'
 for(const k of ['kind','max','sort','q','lang','qlang'])if(params.has(k))u.searchParams.set(k,params.get(k))
 a.href=u
})
all('[data-cat]').forEach(a=>a.classList.toggle('selected',a.dataset.cat===category))
if(input&&page){
 input.value=params.get('q')||''
 if(kind){const el=document.querySelector('.origin .selected');if(el)el.parentElement.scrollLeft=el.offsetLeft-el.parentElement.offsetLeft-15}
 let messages=[input.placeholder,'Search by Weidian ID','Paste a HipoBuy product link','Search sneakers, hoodies or bags']
 if(innerWidth<760)messages=['Name, link or ID','Paste a link','Search products']
 let idx=0;input.placeholder=t(messages[0])
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{if(!input.matches(':focus'))input.placeholder=t(messages[++idx%messages.length])},3200)
 $('#search').onsubmit=e=>{e.preventDefault();let q=input.value.trim();let id=extract(q);location.assign(route((page==='qc'?'/qc/':'/spreadsheet/')+(q?'?q='+encodeURIComponent(id||q):'')))}
}
function extract(q){if(/^\d{7,15}$/.test(q))return q
try{let u=new URL(q),h=u.hostname.replace(/^www\./,'');if(h==='hipobuy.com')return u.pathname.match(/^\/product\/weidian\/(\d+)\/?$/)?.[1];if(h==='weidian.com'||h.endsWith('.weidian.com'))return [...u.searchParams].find(([k,v])=>k.toLowerCase()==='itemid'&&/^\d+$/.test(v))?.[1]}catch{}}
function card(x,pair=false){let id=x.id,tag=x.supp?(x.suppKind==='box'?'Packaging only':x.suppKind==='weigh'?'Weighing photo':'Shared photo'):x.archive?'Archived QC':x.q.length?'Warehouse QC':'Reference';return `<article class="card ${pair?'pair':''}"><a href="/product/${id}/${pair?'?view=qc':''}"><div class="photos"><figure><img loading="lazy" referrerpolicy="no-referrer" src="${esc(x.img)}" alt="${esc(x.name)}">${pair?'<small>Seller</small>':''}</figure>${pair?'<figure><img src="'+esc(x.q[0]||x.refs?.[0]||x.supp[0])+'" loading="lazy" alt="'+tag+'"><small>'+t(tag)+'</small></figure><i class="mid" data-i="columns-2"></i>':''}</div><div class="caption"><b data-title="${id}">${esc(x.name)}</b><div><strong data-usd="${x.price}" data-cny="${x.cny}" data-price="${id}"></strong>${x.q.length?'<span><i data-i="images"></i>'+x.q.length+' '+(x.archive?t('archived'):'QC')+'</span>':pair?'<span>'+(x.refs||x.supp).length+' '+t('reference')+'</span>':''}</div></div></a><button class="fav" data-save="${id}" aria-label="Save item"><i data-i="heart"></i></button></article>`}
const norm=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]+/gu,'')
async function render(){
 let rows=await db(),q=params.get('q')||'',id=extract(q),max=Number(params.get('max')),filter=category
 if(id){let x=rows.find(x=>x.id===id);if(x){location.replace(route('/product/'+x.id+'/'+(page==='qc'?'?view=qc':'')));return}}
 let a=rows.filter(x=>(page!=='qc'||(kind==='shared'?x.supp?.length:kind==='reference'?x.refs?.length:kind==='archive'?x.archive:kind==='warehouse'?x.q.length&&!x.archive:kind==='qc'?x.q.length:x.q.length||x.refs?.length))&&(page!=='saved'||saved.has(x.id))&&(!max||x.price<max)&&(!filter||filter===x.cat))
 if(q){
  const code=params.get('qlang')
  const source=languages.includes(code)&&code!==lang?code:lang
  const [words,labels]=source===lang?[titles,ui]:source==='en'?[{},{}]:await Promise.all([
    json('lang/'+source+'.json').then(d=>d.titles),json('locale/'+source+'.json')
  ]).catch(()=>[titles,ui])
  const categories=new Map(cats.map(([id,name])=>[id,labels[name]||name]))
  a=a.filter(matcher(q,words,x=>categories.get(x.cat)))
 }
 let sort=params.get('sort')||'',f={asc:(x,y)=>x.price-y.price,desc:(x,y)=>y.price-x.price,popular:(x,y)=>y.rank-x.rank,new:(x,y)=>x.ix-y.ix,qc:(x,y)=>(y.q.length||y.refs?.length||y.supp?.length||0)-(x.q.length||x.refs?.length||x.supp?.length||0)}[sort]
 if(f)a.sort(f)
 else if(page==='spreadsheet'&&!q&&!filter){
  const order=new Map(meta.priority.map((id,i)=>[id,i]))
  a.sort((a,b)=>(order.get(a.id)??Infinity)-(order.get(b.id)??Infinity))
 }
 else if(page==='qc'){let seq=new Map(meta.feature.map((k,i)=>[k,i]));a.sort((x,y)=>(seq.get(x.id)??100)-(seq.get(y.id)??100))}
 $('#sort').value=sort;$('#sort').onchange=e=>{params.set('sort',e.target.value);params.delete('p');location.search=params}
 $('#total').textContent=(max?t('Under')+' '+fmt(max)+' · ':'')+a.length.toLocaleString(lang)+' '+(lang==='en'&&a.length===1?'item':t('items'))
 let size=page==='qc'?12:48,pages=Math.ceil(a.length/size),p=Math.min(pages,Math.max(1,parseInt(params.get('p'))||1))
 let out=$('#results');out.innerHTML=a.slice((p-1)*size,p*size).map(x=>card(x,page==='qc')).join('')||(page==='saved'?'<p>No saved items yet. Tap a heart to save a product.</p>':'<p>No results</p><a class="crumb" href="/image-search/">Image Search</a>')
 function link(n,label){let u=new URLSearchParams(params);u.set('p',n);return '<a href="?'+esc(u.toString())+'">'+label+'</a>'}
 $('#pagination').innerHTML=pages>1?(p>1?link(p-1,'Previous'):'')+p+' / '+pages+(p<pages?link(p+1,'Next'):''):''
 draw()
}
draw()
if(page==='product'){
 const buy=$('.buy')
 const dock=buy.cloneNode(true)
 dock.className='btn mobile-buy';dock.hidden=true;document.body.append(dock)
 new IntersectionObserver(([entry])=>{dock.hidden=entry.intersectionRatio>=0.35},{threshold:0.35}).observe(buy)
}
if($('#total'))render().catch(()=>{$('#total').textContent=t('Unable to load products. Please reload.')})
if($('#more'))$('#more').onclick=async()=>{let b=$('#more'),x=(await db()).find(x=>x.id===b.dataset.id),n=$('#inspection ~ .albums').children.length;$('#inspection ~ .albums').insertAdjacentHTML('beforeend',x.q.slice(n,n+24).map(u=>'<button data-qc><img loading="lazy" src="'+esc(u)+'" alt="QC"></button>').join(''));if(n+24>=x.q.length)b.remove()}
async function run(file,status=$('#status'),out=$('#results')){
 if(!file)return
 try{status.textContent=t('Searching…');out.replaceChildren()
 const [img,buf,rows]=await Promise.all([createImageBitmap(file),fetch('/visual.bin').then(r=>r.arrayBuffer()),db()])
 let thumb=$('#drop img');if(thumb&&out.id==='results'){thumb.src=URL.createObjectURL(file);thumb.hidden=false}
 const cv=document.createElement('canvas');cv.width=cv.height=8
 const c=cv.getContext('2d');c.fillStyle='white';c.fillRect(0,0,8,8);c.drawImage(img,0,0,8,8);img.close()
 let pix=c.getImageData(0,0,8,8).data.filter((_,i)=>i%4!==3),index=new Uint8Array(buf),scores=new Map()
 if(index.length%194)throw Error()
 for(let k=0;k<index.length;k+=194){let ix=index[k]+index[k+1]*256,s=0;for(let j=0;j<192;j++)s+=(pix[j]-index[k+j+2])**2;scores.set(ix,Math.min(scores.get(ix)??Infinity,s))}
 let matches=rows.filter(x=>scores.has(x.ix)).sort((a,b)=>scores.get(a.ix)-scores.get(b.ix)).slice(0,60)
 out.innerHTML=matches.map(x=>card(x)).join('');draw(out);status.textContent=matches.length+' '+t('visual matches');if(out.id==='results')out.scrollIntoView({behavior:'smooth'})
 }catch{status.textContent=t('Unable to search. Try a JPG or PNG image.')}
 }
if($('#drop')){
 const drop=$('#drop')
 $('#sample').onclick=async()=>{let img=await fetch('/photos/7673417232.jpg');run(await img.blob())};drop.querySelector('input').onchange=e=>{run(e.target.files[0]);e.target.value=''};drop.ondragover=e=>e.preventDefault();drop.ondrop=e=>{e.preventDefault();run(e.dataTransfer.files[0])}
}
if(livePrices){
 const checked=new Map()
 async function refresh(){
 const nodes=all('[data-price]').filter(el=>{let box=el.getBoundingClientRect();return box.bottom>=0&&box.top<innerHeight&&box.left<innerWidth&&Date.now()-(checked.get(el.dataset.price)||0)>30000})
 let ids=[...new Set(nodes.map(el=>el.dataset.price))].slice(0,6)
 if(ids.length&&!document.hidden){
 ids.forEach(id=>checked.set(id,Date.now()))
 try{
  const fresh=await json('api/prices?ids='+ids.join(','))
  let changed=false
  for(const id of ids){
   const v=fresh[id]
   if(!(v?.usd>0&&v.cny>0))continue
   updates.set(id,{...v,at:Date.now()})
   for(const el of all('[data-price]'))if(el.dataset.price===id){
    if(+el.dataset.usd!==v.usd||+el.dataset.cny!==v.cny)changed=true
    el.dataset.usd=v.usd;el.dataset.cny=v.cny;el.textContent=fmt(v.usd,v.cny)
   }
  }
  try{sessionStorage.setItem('hipo-prices',JSON.stringify([...updates]))}catch{}
  if(data)applyPrices(await data)
  if(changed){
   if($('#total')&&(params.has('max')||['asc','desc'].includes(params.get('sort'))))await render()
   window.dispatchEvent(new Event('catalogprices'))
  }
 }catch{}
 }
 setTimeout(refresh,3500)
 }
 refresh()
}

if(!page)import('/gallery.js').then(m=>m.start({$,all,db,draw,meta,esc,extract,norm,t,titles,zoom,lang,categoryName,route}))

import('/six.js').then(m=>m.start({$,all,db,esc,norm,extract,titles,fmt,draw,run,lang,t,page,variants,categoryName,route}))
