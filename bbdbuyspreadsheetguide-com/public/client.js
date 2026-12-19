const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],page=document.body.dataset.page,params=new URLSearchParams(location.search),cards=$('#cards'),statusBox=$('#count')
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=k=>'<svg aria-hidden="true"><use href="/icons.svg#'+k+'"></use></svg>'
const t=s=>safe(translate(s))
let items=[],saved=new Set(JSON.parse(localStorage.getItem('guide-saved')||'[]')),pg=Math.max(1,parseInt(params.get('page'),10)||1),limit=page==='finds'?100:24
// Match Findspreadsheet's listing and detail contexts separately.
const priceFormat=new Intl.NumberFormat(lang,{style:'currency',currency})
const priceDigits=priceFormat.resolvedOptions().maximumFractionDigits
function displayedAmount(x,detail=false){
 const cny=detail?x.detailPrice:x.price
 if(currency==='CNY')return cny
 const usd=detail?(cny/rates.CNY).toFixed(2):x.usd
 return +(usd*rates[currency]).toFixed(priceDigits)
}
const money=(x,detail=false)=>priceFormat.format(displayedAmount(x,detail))
for(let [id,options,value,key] of [['language',languages,lang,'bbd-lang'],['currency',rates,currency,'bbd-currency']]){
 const el=$('#'+id),dlg=$('#settings'),box=$('#settings .options')
 el.onclick=()=>{
  const isLang=id==='language'
  anchorMenu(dlg,el)
  $('#settings h2').textContent=lang==='zh-CN'?(isLang?'语言':'币种'):translate(isLang?'Language':'Currency')
  box.innerHTML=Object.keys(options).map(k=>'<button type="button" aria-pressed="'+(k===value)+'" data-code="'+k+'"><b>'+safe(isLang?k.split('-')[0].toUpperCase():new Intl.NumberFormat(lang,{style:'currency',currency:k,currencyDisplay:'narrowSymbol'}).formatToParts(1).find(p=>p.type==='currency').value)+'</b>'+safe(isLang?options[k]:k)+'</button>').join('')
  box.onclick=e=>{const opt=e.target.closest('[data-code]');if(!opt)return;dlg.close();if(opt.dataset.code!==value){localStorage.setItem(key,opt.dataset.code);location.reload()}}
  $('#settings .line button').onclick=()=>dlg.close()
  dlg.onclick=e=>{const b=dlg.getBoundingClientRect();if(e.target===dlg&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dlg.close()}
  dlg.showModal();box.scrollTop=0
 }
}
for(const trigger of all('.prefs button[data-requested]')){delete trigger.dataset.requested;trigger.click()}
function anchorMenu(dlg,el){
 dlg.classList.add('tileMenu')
 el.setAttribute('aria-expanded','true')
 const place=()=>{
  const r=el.getBoundingClientRect(),w=Math.min(286,innerWidth-16)
  const below=innerHeight-r.bottom-15,above=r.top-15
  const up=below<250&&above>below
  const h=Math.min(264,Math.max(100,up?above:below))
  const left=el.id==='choose'?r.left+(r.width-w)/2:r.right-w
  dlg.style.setProperty('--x',Math.max(8,Math.min(innerWidth-w-8,left))+'px')
  dlg.style.setProperty('--y',Math.max(6,up?r.top-h-9:r.bottom+7)+'px')
  dlg.style.setProperty('--h',h+'px')
 }
 place()
 window.addEventListener('resize',place)
 dlg.onclose=()=>{el.setAttribute('aria-expanded','false');window.removeEventListener('resize',place);dlg.classList.remove('tileMenu')}
}
$('#lang').textContent=lang.split('-')[0].toUpperCase();$('#unit').textContent=currency
$('.mobile').onclick=()=>$('nav').classList.toggle('open')
if(lang==='zh-CN'&&$('.outfit')){$('.outfit strong').textContent='选购这套穿搭';all('[data-local]').forEach(el=>el.textContent=el.dataset.local)}
if(lang==='zh-CN')all('.pathList li .stepTitle,.pathList li div span:not(.ordinal)').forEach(el=>{el.textContent=pathChinese[el.textContent]||el.textContent})
if(lang==='zh-CN')all('[data-brief]').forEach(el=>el.textContent=el.dataset.brief)
document.documentElement.lang=lang;localizeCategories();localizePage();translateTips()
if(lang!=='en'){
 let w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('script,style,[data-title]')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}),n
 while(n=w.nextNode()){let k=n.textContent.trim();if(k&&Object.hasOwn(dict[lang],k))n.textContent=n.textContent.replace(k,translate(k))}
 all('[aria-label]').forEach(el=>el.setAttribute('aria-label',translate(el.getAttribute('aria-label'))))
 all('input[placeholder]').forEach(el=>el.placeholder=translate(el.placeholder))
 all("img[alt]").forEach(el=>el.alt=translate(el.alt))
}
if(innerWidth<601&&page==='home')$('[name=q]').placeholder=translate('Search by name, link or ID')
let cat=params.get('cat')||'',brand=params.get('brand'),max=params.get('max')
all('[data-cat]').forEach(a=>{a.classList.toggle('on',cat===a.dataset.cat);if(cat===a.dataset.cat)a.setAttribute('aria-current','page')})
const heart=x=>'<button class="heart '+(saved.has(x.id)?'liked':'')+'" data-heart="'+x.id+'" aria-label="'+t('Save find')+'">'+icon('heart')+'</button>'
const homePhotos=JSON.parse(cards?.dataset.photos||'{}')
const card=(x,qc=false)=>{
 const title=safe(localizedName(x.name,x.category,x))
 return '<article data-n="'+x.n+'"><a href="/product/?id='+x.id+'"><div class="pic"><img loading="lazy" class="'+(qc?'qphoto':'')+'" alt="'+title+'" src="'+safe(qc?x.qc[0]:(homePhotos[x.n]||x.image))+'">'+(x.qc.length?'<span class="tag">QC</span>':'')+'</div><strong title="'+title+'">'+title+'</strong><b>'+money(x)+'</b></a>'+heart(x)+'<button class="pick" data-pick="'+x.n+'" aria-label="'+safe(label(1))+' '+title+'">'+icon('columns-2')+'</button></article>'
}
document.addEventListener('error',e=>{let im=e.target;if(im.tagName!=='IMG')return;if(im.closest('.gallery'))im.parentElement.hidden=true;else if(im.closest('.pic')){im.hidden=true;im.style.display='none';im.parentElement.insertAdjacentHTML('beforeend','<span>'+t('Photo unavailable')+'</span>')}},true)
document.addEventListener('click',e=>{let b=e.target.closest('[data-heart]');if(!b)return;let id=b.dataset.heart;saved.has(id)?saved.delete(id):saved.add(id);localStorage.setItem('guide-saved',JSON.stringify([...saved]));b.classList.toggle('liked',saved.has(id));if(page==='saved')catalog()})
function render(list){cards.innerHTML=list.map(x=>card(x,page==='qc-photos')).join('')||'<div class="empty">'+t(page==='saved'?'No saved items yet.':'No matching items.')+' <a href="/finds/">'+t('Browse finds')+' →</a></div>'}
function catalog(){
 let q=$('[name=q]').value.trim().toLowerCase();q=q.match(/(?:itemid=|weidian\/|id=)(\d+)/i)?.[1]||q
 let terms=q.split(/\s+/).filter(Boolean),sort=+$('#sort').value
 let list=items.filter(x=>(page==='finds'?matchesDepartment(x):(!cat||cat===x.section))&&(!brand||x.brands.includes(brand))&&(!max||+x.usd<+max)&&(!$('#qc').checked||x.qc.length)&&(page!=='saved'||saved.has(x.id))&&terms.every(k=>[x.id,x.name,x.category,x.path.replaceAll('-',' '),localizedName(x.name,x.category,x),...x.brands.map(n=>brandSearch.get(n)||n)].join(' ').toLowerCase().includes(k.replace(/^(hoodie|sneaker)s$/,'$1').replace(/^watches$/,'watch'))))
 list.sort(page==='finds'&&sort===4?featuredSort:(a,b)=>[b.date-a.date,b.views-a.views,a.price-b.price,b.price-a.price][sort])
 let last=Math.max(1,Math.ceil(list.length/limit));pg=Math.min(last,pg);statusBox.textContent=((brand&&brandLabel(brand))||max&&' < $30'||'')+' '+list.length.toLocaleString(lang)+' '+translate(list.length===1&&lang==='en'?'Product':'Products')
 render(list.slice((pg-1)*limit,pg*limit))
 $('#pager').innerHTML=last>1?'<button '+(pg<=1?'disabled':'')+'>'+t('Previous')+'</button>'+pg+' / '+last+'<button '+(pg>=last?'disabled':'')+'>'+t('Next')+'</button>':''
 all('#pager button').forEach((b,i)=>b.onclick=()=>{pg+=i?1:-1;catalog();$('.filters').scrollIntoView()})
 params.set('page',pg);params.set('sort',sort);params.set('qc',+$('#qc').checked);history.replaceState(null,'','?'+params)
}
let task=0,photoIndex
function loadIndex(){
 if(!photoIndex)photoIndex=fetch('/index.bin').then(async response=>{
  if(!response.ok)throw Error()
  const buf=await response.arrayBuffer()
  if(!buf.byteLength||buf.byteLength%194)throw Error()
  return buf
 }).catch(error=>{photoIndex=null;throw error})
 return photoIndex
}
async function match(file){
 if(!file)return
 let seq=++task;statusBox.textContent=translate('Comparing catalog photos…');cards.replaceChildren()
 try{
 const bitmap=await createImageBitmap(file),c=document.createElement('canvas');c.width=c.height=8
 if(seq!==task){bitmap.close();return}
 let ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,8,8);ctx.imageSmoothingQuality='high';ctx.drawImage(bitmap,0,0,8,8);bitmap.close()
 let raw=ctx.getImageData(0,0,8,8).data,px=Uint8Array.from({length:192},(_,j)=>raw[Math.floor(j/3)*4+j%3])
 let sample=$('#sample');if(sample.src)URL.revokeObjectURL(sample.src);sample.src=URL.createObjectURL(file);sample.hidden=false
 const buf=await loadIndex(),bytes=new Uint8Array(buf),view=new DataView(buf),dist=new Float64Array(items.length).fill(Infinity)
 if(seq!==task)return
 for(let offset=0;offset<bytes.length;offset+=194){let n=view.getUint16(offset,true),sum=0;for(let j=0;j<192;j++){let d=px[j]-bytes[offset+2+j];sum+=d*d}if(sum<dist[n])dist[n]=sum}
 render([...items].sort((a,b)=>dist[a.n]-dist[b.n]).slice(0,24));$('#count').textContent=translate('Similar Finds');$('#count').scrollIntoView({behavior:'smooth'})
 }catch{
 if(seq!==task)return
 const sample=$('#sample')
 if(sample.src)URL.revokeObjectURL(sample.src)
 sample.removeAttribute('src');sample.hidden=true
 statusBox.textContent=translate('Could not compare this photo. Try a JPG or PNG, or reload the page.')}
}
async function start(){
 if(!cards)return
 items=await (await fetch('/catalog.json')).json();await new Promise(resolve=>document.readyState==='complete'||window.homeCatalog?resolve():document.addEventListener('DOMContentLoaded',resolve,{once:true}))
 if(page==='home'){
 all('[data-piece]').forEach(el=>{const x=items[el.dataset.piece];el.querySelector('b').textContent=money(x);el.querySelector('img').alt=localizedName(x.name,x.category,x)})
 window.homeCatalog()
 $('#warehouse').innerHTML=[1801,1785,1783,1784,1813,1793].map(i=>items[i]).map(x=>card(x,true)).join('')
 }else if(page==='category')showCategory();else if(page==='product')await detail()
 else if(page==='image-search'){
 const demo=$('#tryPhoto')
 demo.disabled=false
 demo.onclick=async()=>{
  demo.disabled=true
  const previous=task
  try{
   const response=await fetch($('.photoHelp .shot').dataset.file)
   if(!response.ok)throw Error()
   const blob=await response.blob()
   if(previous===task)await match(blob)
  }catch{
   if(previous===task)statusBox.textContent=translate('Could not compare this photo. Try a JPG or PNG, or reload the page.')
  }finally{demo.disabled=false}
 }
 let f=$('#file');f.onchange=()=>{const file=f.files[0];f.value='';match(file)};if(f.files.length)f.onchange();f.ondragover=e=>e.preventDefault();f.ondrop=e=>{e.preventDefault();match(e.dataTransfer.files[0])}
 }else{
 $('[name=q]').value=params.get('q')||''
 $('#qc').checked=page==='qc-photos'||params.get('qc')==='1';$('#qc').disabled=page==='qc-photos'
 if(page==='qc-photos'&&cat&&!all('[data-cat]').some(b=>b.dataset.cat===cat)){cat='';params.delete('cat')}
 if(page==='finds')initFinds()
 else $('.filters form').onsubmit=e=>{
  e.preventDefault()
  const q=$('[name=q]').value.trim()
  q?params.set('q',q):params.delete('q')
  pg=1;catalog()
 }
 $('#sort').value=Array.from($('#sort').options).some(o=>o.value===params.get('sort'))?params.get('sort'):(page==='finds'&&(!cat||cat==='pants-shorts')&&!brand&&!max&&!params.get('q')?4:0);$('#qc').onchange=$('#sort').onchange=()=>{pg=1;catalog()};catalog()
 }
}
start().catch(err=>{console.error(err);if(page==='product'&&!$('#full'))$('#detail').textContent=translate('Catalog unavailable. Please reload this page.');if(statusBox)statusBox.textContent=translate('Catalog unavailable. Please reload this page.')})
all('.shot').forEach(btn=>btn.onclick=()=>{
 const zoom=$('#zoom'),pic=zoom.querySelector('img')
 pic.src=btn.dataset.file;pic.alt=btn.querySelector('img').alt
 zoom.querySelector('div').style.cssText=btn.style.cssText
 zoom.querySelector('p').textContent=btn.parentElement.querySelector('p').textContent
 zoom.showModal()
 zoom.onclick=e=>{if(e.target===zoom||e.target.closest('button'))zoom.close()}
})
if($('#questionSearch'))$('#questionSearch').oninput=e=>{
 const q=e.target.value.trim().toLowerCase()
 all('.topic details').forEach(d=>d.hidden=!d.textContent.toLowerCase().includes(q))
 all('.topic').forEach(g=>g.hidden=!g.querySelector('details:not([hidden])'))
 $('#noQ').hidden=!!$('.topic:not([hidden])')
}
