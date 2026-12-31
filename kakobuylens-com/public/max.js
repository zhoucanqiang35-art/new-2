import {brandLabel,brandTerm,localTitle} from './brand-names.js?v=52'
import {listingID,parcelID,trackUrl,norm,canonicalTerm,hasBrand,repeatedNames} from './search-tools.js?v=36'
import {detail,displayTitle,productImages} from './detail.js?v=45'
import {matches} from './departments.js'
import {variantLabels} from './variants.js'
import {searchWithPicture} from './photo-match.js?v=13'
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],p=document.body.dataset.page,params=new URLSearchParams(location.search),json=async (n,retry=true)=>{
 try{
  const res=await fetch('/'+n+'.json'+(n==='cards-v29'||n==='catalog'||n.endsWith('/items')||n.startsWith('lang/')?'?v=60':''),{signal:AbortSignal.timeout(12000)})
  if(!res.ok)throw Error('Data '+res.status)
  return await res.json()
 }catch(e){
  if(!retry)throw e
  await new Promise(done=>setTimeout(done,450))
  return json(n,false)
 }
}
const languages={en:'English',zh:'中文',de:'Deutsch',es:'Español',fr:'Français',it:'Italiano',pt:'Português',nl:'Nederlands',pl:'Polski',ru:'Русский',uk:'Українська',ja:'日本語',ko:'한국어',ar:'العربية',sv:'Svenska',da:'Dansk',no:'Norsk',fi:'Suomi',ro:'Română',hu:'Magyar',tr:'Türkçe',cs:'Čeština'}
function savedItems(){
 try{const list=JSON.parse(localStorage.maxSaved||'[]');return new Set(Array.isArray(list)?list:[])}catch{return new Set()}
}
const pathLocale=location.pathname.split('/')[1]
if(Object.hasOwn(languages,pathLocale))localStorage.maxLang=pathLocale
else if(Object.hasOwn(languages,params.get('lang')))localStorage.maxLang=params.get('lang')
if(!localStorage.maxLang && Object.hasOwn(languages,sessionStorage.maxLang))localStorage.maxLang=sessionStorage.maxLang
let lang=Object.hasOwn(languages,localStorage.maxLang)?localStorage.maxLang:'en',saved=savedItems()
const icon=i=>'<svg class="ic"><use href="#i-'+i+'"/></svg>',esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let currency=localStorage.maxCur||'USD'
const rates=JSON.parse($('#topBar').dataset.rates)
if(!Object.hasOwn(rates,currency))currency='USD'
let dict={}
function languageURL(url,k){
 if(Object.hasOwn(languages,url.pathname.split('/')[1]))url.pathname=url.pathname.slice(3)||'/'
 url.searchParams.delete('lang')
 if(k!=='en'){
  if(url.pathname.startsWith('/product/')||!url.pathname.endsWith('/')||['language','currency','compare','saved'].includes(p))url.searchParams.set('lang',k)
  else url.pathname='/'+k+url.pathname
 }
 return url.href
}
function setLanguageURL(k){
 const next=new URL(languageURL(new URL(location.href),k))
 if(k==='en'&&pathLocale==='en')next.pathname='/en'+next.pathname
 history.replaceState(history.state,'',next.href)
 const canonical=$('link[rel=canonical]')
 if(canonical)canonical.href=languageURL(new URL(canonical.href),k)
}
setLanguageURL(lang)
for(const a of all('a[href="/"],a[href^="/brands/"]')){
 const target=new URL(a.href)
 if(lang!=='en')target.pathname='/'+lang+target.pathname
 else if(pathLocale==='en')target.pathname='/en'+target.pathname
 a.href=target.href
}
const dictionary=lang==='en'?Promise.resolve({}):json('lang/'+lang).catch(()=>json('lang/'+lang)).catch(()=>null)
const inputs='form input[name=q],#trackForm input,#converter input,#calc input'
let restore={}
try{
 const state=JSON.parse(sessionStorage.getItem('maxSwitch'))
 sessionStorage.removeItem('maxSwitch')
 if(state?.url===location.href&&Date.now()-state.time<30000)restore=state
}catch{}
function rememberPage(){
 try{
  sessionStorage.setItem('maxSwitch',JSON.stringify({
   imageIds:p==='image-search'?all('#grid article [data-save]').map(b=>b.dataset.save):[],
   currency,slide:$('.thumbs [aria-pressed=true]')?.dataset.slide,
   url:location.href,time:Date.now(),fields:all(inputs).map(e=>e.value),

   guideStep:all('.stepButtons button').findIndex(b=>b.ariaPressed==='true'),
   view:all('[data-view]').findIndex(b=>b.ariaPressed==='true'),
   opened:all('details:not(#externalEstimate)').map(d=>d.open),
   variants:all('.optionList').map(group=>[...group.children].findIndex(b=>b.ariaPressed==='true'))
  }))
 }catch{}
}
const t=s=>(dict.ui?.[s]||dict.ui?.[({Electronics:'electronics',Guides:'Buying guides',Coupons:'New user coupons', 'After dispatch, open the parcel details in KakoBuy. Copy the tracking number and check the carrier’s first scan before estimating arrival.':'Track your parcel'})[s]]||({'Shared note':'This photo appears on multiple listings. The exact order and style are unconfirmed.'})[s]||dict.ui?.[s.replace("KakoBuy Lens","KakoBuy Fit")]||s).replaceAll('KakoBuy Fit','KakoBuy Lens'),name=x=>dict.titles?.[x.id]||x.t,price=x=>new Intl.NumberFormat(lang,{style:'currency',currency}).format(currency==='CNY'&&x.yuan?x.yuan:x.u*rates[currency]/rates.USD)
$('#language').textContent=lang.toUpperCase()
$('#currency').textContent=currency
const drawer=$('#topOptions'),list=$('#optionList'),menu=$('#menu'),navigation=$('#topNav')
const toolChoices=$('#toolChoices')
const panelLabel=button=>button.classList.contains('toolsToggle')?'Tools':button.id==='language'?'Language':'Currency'
let opener
function closeDrawer(focus=false){
 drawer.hidden=true
 opener?.setAttribute('aria-expanded','false')
 if(focus)opener?.focus()
 opener=null
}
function navState(state){
 navigation.classList.toggle('open',state)
 menu.setAttribute('aria-expanded',String(state))
}
menu.onclick=()=>{closeDrawer();navState(!navigation.classList.contains('open'))}
function fillOptions(panel,isLang,choose){
 const opts=isLang?languages:Object.fromEntries(Object.keys(rates).map(k=>[k,k]))
 panel.replaceChildren()
 for(const [k,n] of Object.entries(opts)){
  const b=document.createElement('button')
  b.textContent=n;b.lang=isLang?k:'en';b.dir='auto'
  b.setAttribute('aria-pressed',String((isLang?lang:currency)===k))
  b.onclick=()=>choose(k)
  panel.append(b)
 }
 const active=panel.querySelector('[aria-pressed=true]')
 if(active)panel.scrollTop=Math.max(0,active.offsetTop-(panel.clientHeight-active.offsetHeight)/2)
 return active
}
for(const button of all('#topBar .compact')){
 const isLang=button.id==='language'
 button.onclick=()=>{
  navState(false)
  const same=opener===button
  closeDrawer()
  if(same)return
  opener=button;drawer.hidden=false;button.setAttribute('aria-expanded','true')
  const mode=panelLabel(button)
  $('#optionHeading').textContent=t(mode)
  list.hidden=mode==='Tools'
  toolChoices.hidden=!list.hidden
  drawer.style.removeProperty('left')
  drawer.style.removeProperty('right')
  if(mode==='Tools'){
   positionTools()
   toolChoices.scrollTop=0
   toolChoices.firstElementChild.focus({preventScroll:true})
   return
  }
  const active=fillOptions(list,isLang,k=>{
   closeDrawer(true)
   if(k===(isLang?lang:currency))return
   if(isLang){localStorage.maxLang=k;setLanguageURL(k)}else localStorage.maxCur=k
   if(isLang||p==='currency'||p==='language'||p==='shipping-calculator'){rememberPage();location.reload();return}
   currency=k;$('#currency').textContent=k
   window.dispatchEvent(new Event('maxcurrency'))
  })
  active?.focus({preventScroll:true})
 }
}
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#topOptions,.compact'))closeDrawer()
 if(!e.target.closest('#topNav,#menu'))navState(false)
})
document.addEventListener('focusin',e=>{
 if(!e.target.closest('#topOptions,.compact'))closeDrawer()
 if(!e.target.closest('#topNav,#menu'))navState(false)
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(opener){e.preventDefault();closeDrawer(true)}
  else if(navigation.classList.contains('open')){navState(false);menu.focus()}
 }
})
function positionTools(){
 if(!opener?.classList.contains('toolsToggle'))return
 if(!opener.offsetWidth){closeDrawer();return}
 if(opener.id!=='toolsDesk')return
 const rect=opener.getBoundingClientRect()
 const left=Math.max(8,Math.min(document.documentElement.clientWidth-drawer.offsetWidth-8,rect.left+(rect.width-drawer.offsetWidth)/2))
 drawer.style.right='auto'
 drawer.style.left=(left-drawer.offsetParent.getBoundingClientRect().left)+'px'
}
matchMedia('(min-width:1151px)').addEventListener('change',()=>{navState(false);closeDrawer()})
window.addEventListener('resize',positionTools)
list.onkeydown=toolChoices.onkeydown=e=>{
 const delta={ArrowDown:2,ArrowUp:-2,ArrowRight:1,ArrowLeft:-1}[e.key]
 if(!delta)return
 e.preventDefault()
 const buttons=Array.from(e.currentTarget.children)
 buttons[buttons.indexOf(document.activeElement)+delta]?.focus()
}
window.addEventListener('pageshow',e=>{
 if(e.persisted&&(lang!==(localStorage.maxLang||'en')||currency!==(localStorage.maxCur||'USD')))location.reload()
 if(e.persisted){closeDrawer();navState(false)}
})
if(p==='language'||p==='currency'){
 const back=$('#returnPage')
 try{
  const url=new URL(params.get('return')||document.referrer||'/',location.origin)
  if(url.origin===location.origin&&!/^\/(language|currency)\/?$/.test(url.pathname))back.href=url.href
 }catch{}
 const isLang=p==='language'
 fillOptions($(isLang?'#langs':'#money'),isLang,k=>{
  if(isLang){localStorage.maxLang=k;back.href=languageURL(new URL(back.href),k)}else localStorage.maxCur=k;location.replace(back.href)
 })
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented)location.replace(back.href)})
}
if(window.earlyTopTap){
 document.removeEventListener('click',window.earlyTopTap)
 if(window.pendingTop)document.getElementById(window.pendingTop)?.click()
 delete window.pendingTop
 delete window.earlyTopTap
}
dict=await dictionary
if(!dict?.ui&&lang!=='en'){
 dict={};lang='en';$('#language').textContent='EN'
 const retry=document.createElement('button')
 retry.textContent=languages[localStorage.maxLang]+' ↻'
 retry.onclick=()=>{rememberPage();location.reload()}
 $('#topBar').after(retry)
}
if(opener)$('#optionHeading').textContent=t(panelLabel(opener))
if(dict.titles)for(const id in dict.titles)dict.titles[id]=localTitle(dict.titles[id],lang)
document.documentElement.lang=lang
if(lang==='ar')document.documentElement.dir='rtl'
all('[data-t]').forEach(el=>el.textContent=t(el.textContent))
for(const el of all('[data-label-brand]')){
 const key=el.dataset.labelBrand
 el.textContent=brandLabel(key,lang)
 el.title=key
 const count=el.closest('.brandwall a')?.querySelector('small')
 if(count&&lang!=='en'){
  const n=Number(count.textContent).toLocaleString(lang)
  count.textContent=n+' '+t('items')
 }
}
for(const chip of all('[data-brand]')){
 chip.firstChild.nodeValue=brandLabel(chip.dataset.brand,lang)
 chip.title=chip.dataset.brand
}
for(const link of all('.lensPopular a'))link.textContent=localTitle(link.textContent,lang)
const searchKey=value=>brandTerm(value)||canonicalTerm(value)
if($('.brandChips')){
 const input=$('.catalogSearch input'),chips=all('[data-brand]')
 function suggest(){
  const word=searchKey(input.value)
  let shown=0
  for(const a of chips){
   const brand=norm(a.dataset.brand)
   a.hidden=word?!(brand.includes(word)||word.includes(brand)):shown>=8
   if(a.dataset.empty==='true')a.hidden=true
   if(!a.hidden)shown++
   a.classList.toggle('selected',word===brand)
  }
 }
 input.addEventListener('input',suggest)
 input.addEventListener('scopechange',suggest)
 queueMicrotask(suggest)
}
if(document.querySelector('.walkthrough')){
 const guide=$('.walkthrough')
 const popup=document.createElement('dialog')
 popup.className='guideZoom'
 const btn=document.createElement('button'),img=document.createElement('img')
 btn.textContent=t('Close')+' ×';btn.onclick=()=>popup.close()
 img.onclick=()=>img.classList.toggle('fullSize')
 popup.onclose=()=>img.classList.remove('fullSize')
 popup.append(btn,img);guide.append(popup)
 for(const shot of all('.realShot'))shot.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey)return
  e.preventDefault();const source=shot.querySelector('img');img.src=source.currentSrc||shot.href;img.alt=source.alt;popup.showModal();popup.scrollTop=0;popup.scrollLeft=0
 }
 popup.onclick=e=>{if(e.target===popup)popup.close()}
}
if(p==='faq'||!p){
 const jump=()=>{
  const q=document.getElementById(location.hash.slice(1))
  if(!q?.matches('.maxFaq details[id]'))return
  const group=q.closest('.faqExtra')
  if(group)group.open=true
  q.open=true
  q.scrollIntoView({block:'start'})
 }
 jump();window.addEventListener('hashchange',jump)
}
if(p==='how-to-buy'){
 const jumpTip=()=>{
  const tip=document.getElementById(location.hash.slice(1))
  if(!tip?.matches('.guideTip'))return
  tip.open=true
  requestAnimationFrame(()=>tip.scrollIntoView({block:'start'}))
 }
 window.addEventListener('hashchange',jumpTip)
 window.addEventListener('pageshow',jumpTip)
 jumpTip()
}
if(lang==='zh')for(const el of all('a[href="/how-to-buy/"][data-t],.walkthrough h1,.walkthrough h2,.guideJump a:first-child')) el.textContent='如何购买'
if(lang!=='en'){
 const heading=$('main h1')||$('main h2')||$('h1')||$('section h2')
 if(!p)document.title='KakoBuy '+t('Spreadsheet')+' | KakoBuy Lens'
 else if(heading)document.title=heading.textContent.trim()+' | KakoBuy Lens'
 for(const img of all('.realShot img,#sample'))img.alt=t(img.alt)
 for(const el of all('[aria-label]')){
  const k=el.getAttribute('aria-label')
  el.setAttribute('aria-label',k==='Language and currency'?t('Language')+' / '+t('Currency'):t(k==='Category'?'Categories':k))
 }
 all('[title="Image search"]').forEach(el=>el.title=t('Image search'))
 all('.listingIndex a').forEach(a=>{const id=a.pathname.split('/')[2];if(dict.titles?.[id])a.textContent=dict.titles[id]+' · '+id})
 const note=$('footer .wrap p:last-child');if(note)note.textContent='≈ '+t('Saved estimate')+' · '+t('Confirm the style, size and final price on KakoBuy.')
}
let q=params.get('q')||'',cat=params.get('cat')??document.body.dataset.category,collection=document.body.dataset.collection
if($('form input[name=q]')){let el=$('form input[name=q]');if(q&&!el.value)el.value=q;el.placeholder=t(el.placeholder)}
all(inputs).forEach((el,i)=>{if(restore.fields?.[i]!=null)el.value=restore.fields[i]})
all('details:not(#externalEstimate)').forEach((el,i)=>{if(restore.opened?.[i])el.open=true})
all('[data-cat]').forEach(a=>a.classList.toggle('active',a.dataset.cat===cat))
if($('.market')){
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){const input=$('.catalogSearch input')||$('#maxText');if(input){e.preventDefault();input.focus()}}})
 const active=$('.cats .active');if(active) $('.cats').scrollLeft=active.offsetLeft-$('.cats').offsetLeft-20
}
for(const a of all('[data-demo]')){
 const img=a.querySelector('img')
 img.alt=dict.titles?.[a.dataset.demo]||img.alt
 a.setAttribute('aria-label',t('Try a sample photo')+' · '+img.alt)
}
if(!p){
 all('[data-title]').forEach(el=>{el.textContent=dict.titles?.[el.dataset.title]||el.textContent;const img=el.closest('article,#comparison')?.querySelector('.qcThumb img');if(img)img.alt=el.textContent+' · QC'})
 all('[data-usd]').forEach(el=>el.textContent=price({u:Number(el.dataset.usd),yuan:Number(el.dataset.yuan)}))
 const panels=all('.compactGuide .operation'), tabs=all('.stepButtons button')
 const [prev,next]=all('.stepArrows button')
 let step=0
 function showStep(i){
  step=Math.max(0,Math.min(i,panels.length-1))
  panels.forEach((panel,j)=>{panel.hidden=j!==step;tabs[j].setAttribute('aria-pressed',String(j===step));tabs[j].classList.toggle('reached',j<=step)})
  prev.disabled=!step;next.disabled=step===panels.length-1
  $('.stepArrows output').textContent=(step+1)+' / '+panels.length
 }
 if(panels.length){
  tabs.forEach((btn,i)=>{
   btn.title=(i+1)+' / '+tabs.length+' · '+btn.textContent
   btn.setAttribute('aria-label',btn.title)
   btn.onclick=()=>showStep(i)
   btn.onkeydown=e=>{
    const dir=lang==='ar'?-1:1
    const pos={ArrowLeft:i-dir,ArrowRight:i+dir,Home:0,End:tabs.length-1}[e.key]
    if(typeof pos==='number'){e.preventDefault();showStep(pos);tabs[step].focus()}
   }
  })
  prev.onclick=()=>showStep(step-1)
  next.onclick=()=>showStep(step+1)
  $('.stepButtons').hidden=$('.stepArrows').hidden=false
  showStep(restore.guideStep||0)
 }
 for(const n of all('.catalogFacts b'))n.textContent=Number(n.textContent.replaceAll(',','')).toLocaleString(lang)
 for(const btn of all('[data-view]'))btn.onclick=()=>{
  for(const el of all('[data-view]'))el.setAttribute('aria-pressed',String(el===btn))
  all('.collection').forEach((el,i)=>el.hidden=i!==Number(btn.dataset.view))
  $('.allLink').href=btn.dataset.dest
 }
 all('[data-view]')[restore.view]?.click()
 function syncSaves(){
  const stored=savedItems()
  all('[data-fav]').forEach(b=>b.setAttribute('aria-pressed',String(stored.has(b.dataset.fav))))
 }
 for(const btn of all('[data-fav]'))btn.onclick=()=>{
  const set=savedItems(),id=btn.dataset.fav
  if(set.has(id))set.delete(id);else set.add(id)
  localStorage.maxSaved=JSON.stringify([...set]);syncSaves()
 }
 syncSaves();window.addEventListener('pageshow',syncSaves);window.addEventListener('storage',syncSaves)
 setupQuickMax()
}
setupTools()
for(const el of all('.brandHelp [data-title]'))el.textContent=dict.titles?.[el.dataset.title]||el.textContent
const tools13=p?(await import('./extras.js?v=19')).extras({p,t,lang,name,price,esc,json,brandLabel,unit:()=>currency,money:x=>Number((currency==='CNY'?x.yuan||x.u*7.26:x.u*rates[currency]/rates.USD).toFixed(new Intl.NumberFormat(lang,{style:'currency',currency}).resolvedOptions().maximumFractionDigits))}):null
const initialItem=$('#entry')?JSON.parse($('#entry').textContent):null
if($('#grid')||$('#product')){
 try{await init()}catch(error){
  const retry=document.createElement('button')
  retry.textContent=t('Please try again')
  retry.onclick=()=>location.reload()
  ;($('#grid')||$('#product')).prepend(retry)
  console.error(error)
 }
}
watchPrices()
async function init(){
const entry=$('#entry')
const dataset=document.body.dataset.brandList
const [d,ids]=entry?[[initialItem],[]]:dataset?[await json(dataset).catch(()=>json('cards-v29')),[]]:await Promise.all([json(p==='product'?'catalog':'cards-v29'),json('picks').catch(()=>[])]),map=new Map(d.map(x=>[x.id,x]))
const repeated=repeatedNames(d,name)
const cardName=x=>(repeated.has(x.id)||x.sameName?'#'+x.n+' · ':'')+name(x)
const brandName=document.body.dataset.brandPage||(p==='qc-photos'?params.get('brand'):'')
const brandKey=brandName&&searchKey(brandName)
if(brandName&&p==='qc-photos'){
 const a=document.createElement('a')
 a.textContent=brandLabel(brandName,lang)+' ×'
 const u=new URLSearchParams(params);u.delete('brand');u.delete('page')
 a.href='/qc-photos/?'+u
 a.className='brandClear';$('.flat').append(a)
}
const type=p==='qc-photos'&&['refs','supp'].includes(params.get('type'))?params.get('type'):'qc'
const supplemental=type==='supp',refs=type==='refs'
const label={box:'Shoe box photos',weigh:'Weighing photo',shared:'Shared style references'}
const note={box:'These archived photos show only the packaging. They do not verify the shoes inside.',weigh:'This photo shows a weighing only. The order and variant are unconfirmed.',shared:'Shared note'}

if(p==='spreadsheet'&&!brandName&&cat&&$('#category')){
 const matched=Array.from($('#category').options).find(o=>o.value===cat)
 if(matched){$('.flat h1').textContent=matched.textContent;document.title=matched.textContent+' | KakoBuy Lens'}
}
if(p==='saved'){
 $('.catalogSearch').onsubmit=e=>{e.preventDefault();params.set('q',$('.catalogSearch input').value);params.delete('page');location.search=params}
}
if(p==='qc-photos'){
 for(let a of all('[data-type]')){let u=new URLSearchParams(params);u.delete('page');u.set('type',a.dataset.type);a.href='?'+u;a.classList.toggle('chosen',a.dataset.type===type)}
 if(refs||supplemental){for(let a of all('[data-cat]')){let url=new URL(a.href);url.searchParams.set('type',type);a.href=url}
 $('.flat h1').textContent=t(supplemental?'Other references':'Listing references')
 document.title=$('.flat h1').textContent+' | KakoBuy Lens'
 $('#kinds').insertAdjacentHTML('afterend','<p class="notice">'+t(supplemental?'Shared, weighing and packaging images only. No warehouse QC is confirmed.':'Inspection references from a seller gallery. The order and variant are unconfirmed.')+'</p>')}
 $('form').action='/qc-photos/'
 $('form').onsubmit=e=>{e.preventDefault();params.set('q',$('form input').value);params.delete('page');location.search=params}
}
const heart=x=>'<button aria-label="'+esc(t('Saved finds'))+'" aria-pressed="'+saved.has(x.id)+'" class="heart '+(saved.has(x.id)?'on':'')+'" data-save="'+x.id+'">'+icon('heart')+'</button>'
const simpleCard=(x,qc)=>'<article><a href="/product/'+x.id+'/'+(qc?(supplemental?'#supp':'#photos'):'')+'"><div class="pic"><img decoding="async" loading="lazy" alt="'+esc(name(x))+'" src="'+esc(qc?(supplemental?x.supp[0]:refs?x.refs[0]:x.q[0].replace('/history/','/qsmall/')):(x.thumb||x.i))+'" data-id="'+x.id+'"></div><h4>'+esc(cardName(x))+'</h4><b data-price="'+x.id+'" data-usd="'+x.u+'" data-yuan="'+x.yuan+'" >'+price(x)+'</b>'+(x.q.length?'<small>QC · '+x.q.length+'</small>':supplemental?'<div class="subtag">'+esc(t(label[x.suppKind]))+'</div>':'')+'</a>'+heart(x)+tools13.button(x)+'</article>'
const categories=Object.fromEntries(all('#category option').map(o=>[o.value,o.textContent]))
const card=(x,qc)=>{
 if(p==='image-search')return simpleCard(x,qc)
 const detail='/product/'+x.id+'/'+(qc?(supplemental?'#supp':refs?'#listingRefs':'#photos'):'')
 const cover=qc?(supplemental?x.supp[0]:refs?x.refs[0]:x.q[0].replace('/history/','/qsmall/')):(x.thumb||x.i)
 const buy='https://item3.kakobuy.com/item/details?url='+encodeURIComponent('https://weidian.com/item.html?itemID='+x.id)
 return '<article><a href="'+detail+'"><div class="pic"><img decoding="async" loading="lazy" data-id="'+x.id+'" src="'+esc(cover)+'" alt="'+esc(name(x))+'"></div><div class="meta"><em>'+esc(supplemental?t(label[x.suppKind]):categories[x.c]||x.c)+'</em><h4>'+esc(cardName(x))+'</h4><b data-price="'+x.id+'" data-usd="'+x.u+'" data-yuan="'+x.yuan+'" >'+price(x)+'</b>'+(x.q.length?'<small>QC · '+x.q.length+'</small>':'')+'</div></a>'+heart(x)+'<div class="actions"><a href="'+detail+'">'+esc(t('Product details'))+'</a><a href="'+buy+'" target="_blank" rel="noopener sponsored">KakoBuy '+icon('arrow-up-right')+'</a></div>'+tools13.button(x)+'</article>'
}
const draw=(items,qc=false,where='#grid')=>$(where).innerHTML=items.length?items.map(x=>card(x,qc)).join(''):'<div class="empty">'+t(p==='saved'&&!saved.size?'No saved items yet. Tap a heart to save a product.':'No results')+' · <a href="/spreadsheet/">'+t('All finds')+' →</a></div>'
document.addEventListener('error',e=>{
 const el=e.target
 if(el.tagName!=='IMG'||el.classList.contains('bad'))return
 if(el.dataset.backup&&el.dataset.backup!==el.getAttribute('src')){el.src=el.dataset.backup;delete el.dataset.backup;return}
 const x=map.get(el.dataset.id)
 if(el.getAttribute('src')?.startsWith('/qsmall/')){el.dataset.fullRetry='pending';el.src=el.getAttribute('src').replace('/qsmall/','/history/');return}
 if(el.closest('#product .gallery')){el.parentElement.hidden=true;return}
 if(x?.thumb&&el.getAttribute('src')===x.thumb){el.src=x.i;return}
 if(x&&!/\/(history|refs|shared)\//.test(el.src)){
  const alternatives=[...new Set([...(x.g||[]),...(el.closest('article,#comparison')?[...(x.refs||[]),...x.q]:[])])]
  const i=Number(el.dataset.retry||0)
  if(i<alternatives.length){el.dataset.retry=i+1;el.src=alternatives[i];if(el.classList.contains('mainpic'))$('#zoom').href=el.src;return}
 }
 el.classList.add('bad');el.alt=t('Photo unavailable');el.removeAttribute('src')
},true)
document.addEventListener('click',e=>{let b=e.target.closest('[data-save]');if(!b)return;let id=b.dataset.save;saved=savedItems();if(saved.has(id))saved.delete(id);else saved.add(id);localStorage.maxSaved=JSON.stringify([...saved]);all('[data-save="'+id+'"]').forEach(el=>{el.classList.toggle('on',saved.has(id));el.setAttribute('aria-pressed',saved.has(id))});if(p==='saved')location.reload()})
function updateHearts(){
 saved=savedItems()
 for(const el of all('[data-save]')){
  const active=saved.has(el.dataset.save)
  el.classList.toggle('on',active)
  el.setAttribute('aria-pressed',active)
 }
}
window.addEventListener('storage',e=>{
 if(e.key!=='maxSaved')return
 if(p==='saved')location.reload()
 else updateHearts()
})
window.addEventListener('pageshow',e=>{
 if(!e.persisted)return
 if(p==='saved'&&JSON.stringify([...saved])!==JSON.stringify([...savedItems()]))location.reload()
 else updateHearts()
})
if(p==='compare')return tools13.compare(map)
if(p==='image-search')return tools13.photo({d,map,draw})
if(p==='product'){
 let x=entry?d[0]:map.get(params.get('id')),el=$('#product')
 if(!x){el.innerHTML='<a href="/spreadsheet/">'+t('All finds')+' →</a>';return}
 const {slides}=productImages(x)
 document.title=displayTitle(x,name(x),t)+' – '+x.id+' | KakoBuy Lens'
 el.innerHTML=detail(x,name(x),price(x),t,heart(x))
 tools13.product(x)
 const zoom=$('#zoom')
 let pos=0
 const buttons=all('[data-slide]'),strip=$('.thumbs'),main=$('.mainpic')
 function refreshCount(){
  const visible=buttons.filter(b=>!b.hidden)
  const current=visible.indexOf(buttons[pos])
  $('#counter').textContent=current<0? (visible.length?t('Style'):t('Photo unavailable')):(current+1)+' / '+visible.length
  $('#nextPic').disabled=$('#prevPic').disabled=visible.length<2
  if(!visible.length)zoom.removeAttribute('href')
 }
 function showImage(url){
  main.classList.remove('bad');main.src=x.zoomRefs?.[url]||url;$('#zoom').href=main.src
  pos=slides.indexOf(url)
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===pos)))
  if(pos>=0){
   const b=buttons[pos],bounds=b.getBoundingClientRect(),view=strip.getBoundingClientRect()
   if(bounds.right>view.right||bounds.left<view.left)strip.scrollBy({left:bounds.left-view.left-(view.width-bounds.width)/2})
  }
  refreshCount()
 }
 function move(step){
  for(let n=1;n<=slides.length;n++){
   const idx=((pos<0?(step>0?-1:0):pos)+step*n+slides.length)%slides.length
   if(!buttons[idx].hidden){showImage(slides[idx]);return}
  }
 }
 for(const [i,b] of buttons.entries()){
  b.onclick=()=>showImage(slides[i])
  const im=b.querySelector('img')
  const hide=()=>{
   if(im.dataset.fullRetry==='pending'){
    im.dataset.fullRetry='1';return
   }
   b.hidden=true;refreshCount()
  }
  im.addEventListener('error',hide)
  if(im.complete&&!im.naturalWidth)hide()
 }
 main.addEventListener('error',()=>{if(pos>=0)buttons[pos].hidden=true;refreshCount();move(1)})
 if(main.complete&&!main.naturalWidth){buttons[0].hidden=true;move(1)}
 refreshCount()
 $('#prevPic').onclick=()=>move(-1);$('#nextPic').onclick=()=>move(1)
 $('.film').onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}}
 let start
 zoom.ontouchstart=e=>{start=e.touches[0]}
 zoom.ontouchend=e=>{if(!start)return;const end=e.changedTouches[0],dx=start.clientX-end.clientX;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(start.clientY-end.clientY)){e.preventDefault();move(dx>0?1:-1)}start=null}
 const dialog=$('#agentPicker')
 dialog.querySelector('.close').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 $('#partners').onclick=async()=>{
  const list=dialog.querySelector('div')
  dialog.showModal()
  if(!dialog.querySelector('.sourceItem')){
   const source=document.createElement('a')
   source.className='sourceItem'
   source.href='https://weidian.com/item.html?itemID='+x.id
   source.textContent=t('Weidian item')+' · '+x.id
   source.target='_blank';source.rel='noopener'
   const row=document.createElement('section'),copySource=document.createElement('button')
   row.className='sourceActions'
   copySource.type='button'
   copySource.textContent=t('Copy link')
   copySource.onclick=async()=>{
    try{
     await navigator.clipboard.writeText(source.href)
     copySource.textContent=t('Link copied')
     setTimeout(()=>copySource.textContent=t('Copy link'),2000)
    }catch{
     const input=row.querySelector('input')||document.createElement('input')
     input.readOnly=true;input.value=source.href;input.setAttribute('aria-label',t('Open Weidian listing'))
     row.append(input);input.focus();input.select()
    }
   }
   row.append(source,copySource)
   list.before(row)
  }
  if(list.querySelector('a'))return
  try{
   const rows=await json('partners-v35')
   list.replaceChildren()
   for(const [title,pattern,logo] of rows){
    const a=document.createElement('a'),im=new Image()
    im.src=logo;im.alt='';const href=pattern.replaceAll('{productId}',x.id)
    if(listingID(href)!==x.id)continue
    a.href=href;a.target='_blank';a.rel='sponsored noopener'
    a.append(im,title);list.append(a)
   }
  }catch{
   const retry=document.createElement('button')
   retry.textContent=t('Please try again')
   retry.onclick=()=>{dialog.close();$('#partners').click()}
   list.replaceChildren(retry)
  }
 }
 const copy=$('#copyItem')
 copy.onclick=async()=>{
  const url=location.origin+'/product/'+x.id+'/'
  try{await navigator.clipboard.writeText(url);copy.textContent=t('Link copied');setTimeout(()=>copy.textContent=t('Copy product link'),2000)}
  catch{const box=$('#copyFallback');box.value=url;box.hidden=false;box.select()}
 }
 const restored=buttons[restore.slide]
 if(restored&&!restored.hidden)restored.click()
 loadOptions(x,showImage)
 if(x.supp){
 let block='<section id="supp"><h2>'+esc(t(label[x.suppKind]))+'</h2><p>'+esc(t(note[x.suppKind]))+'</p><div class="gallery">'+x.supp.map(u=>'<a href="'+u+'" target="_blank"><img decoding="async" loading="lazy" src="'+u+'" alt="'+esc(t(label[x.suppKind]))+'"></a>').join('')+'</div></section>'
 $('#photos').insertAdjacentHTML('beforebegin',block)
}
if(location.hash)(location.hash==='#supp'&&x.supp?$('#supp'):location.hash==='#listingRefs'&&x.refs?$('#listingRefs'):$('#photos')).scrollIntoView()
 return
}
const linkedID=listingID(q)
const term=linkedID||q.trim()
// Keep the user's query and sort order when moving between categories.
const filterHref=(path,changes={})=>{
 const u=new URL(path,location.origin)
 for(const key of ['q','sort','type','brand']){
  if(params.get(key)&&!u.searchParams.has(key))u.searchParams.set(key,params.get(key))
 }
 for(const [key,value] of Object.entries(changes)){
  if(value)u.searchParams.set(key,value)
  else u.searchParams.delete(key)
 }
 u.searchParams.delete('page')
 return u.pathname+u.search
}
for(const a of all('[data-cat]')){
 if(brandName&&p==='spreadsheet'||collection)a.href=filterHref(location.pathname,{cat:a.dataset.cat})
 else a.href=filterHref(a.href)
}
if(p==='spreadsheet'){
 for(const a of all('[data-brand]'))a.href=filterHref(location.pathname,{q:a.dataset.brand,cat:params.get('cat')})
 const form=$('.catalogSearch')
 form.onsubmit=async e=>{
  e.preventDefault()
  const value=form.elements.namedItem('q').value.trim()
  const id=listingID(value)
  if(id&&(map.has(id)||dataset&&(await json('eligible').catch(()=>[])).includes(id))){location.assign('/product/'+id+'/');return}
  location.assign(filterHref(location.pathname,{q:value,cat:params.get('cat')}))
 }
}
// Match chip counts to the category or collection, independent of the typed query.
function updateBrandCounts(){
 if(!$('.brandChips')||!(cat||collection))return
 const chosen=new Set(ids)
 const scoped=d.filter(x=>matches(x,cat)&&(collection!=='lens-picks'||chosen.has(x.id))&&(collection!=='under-30'||x.u<30)).map(x=>[x.t,norm(x.t)])
 const chips=all('[data-brand]')
 for(const chip of chips){
  const key=norm(chip.dataset.brand)
  const n=scoped.filter(([title,normalized])=>hasBrand(title,key,normalized)).length
  chip.dataset.empty=String(!n)
  chip.querySelector('small').textContent=n.toLocaleString(lang)
  chip.dataset.count=n
 }
 $('.brandChips').append(...chips.sort((a,b)=>b.dataset.count-a.dataset.count))
 $('.catalogSearch input').dispatchEvent(new Event('scopechange'))
}
const keyword=searchKey(term)
const brandExact=!!brandTerm(term)||all('[data-brand]').some(a=>norm(a.dataset.brand)===keyword)
const tokens=term.split(/\s+/).map(searchKey).filter(Boolean)
function found(x){
 if(linkedID)return x.id===linkedID
 if(!term)return true
 if(!keyword)return false
 const title=norm(x.t)
 if(brandExact||keyword==='bape'||keyword==='ugg'||keyword==='vans')return hasBrand(x.t,keyword,title)
 const fields=[title,norm(name(x)),x.id,String(x.n),norm(x.c),norm(categories[x.c]||'')]
 return fields.some(k=>k.includes(keyword))||tokens.every(w=>fields.some(k=>k.includes(w)))
}
for(const key of Object.keys(localStorage).filter(k=>k.startsWith('lens-dp-v1-'))){
  try{const x=map.get(key.slice(11)),v=JSON.parse(localStorage[key]);if(x&&usablePrice(v)){x.u=v.usd;x.yuan=v.cny||x.yuan}}catch{}
}
updateBrandCounts()
const filteredRows=()=>d.filter(x=>(!brandKey||hasBrand(x.t,brandKey))&&(collection!=='lens-picks'||ids.includes(x.id))&&(collection!=='under-30'||x.u<30)&&(p!=='saved'||saved.has(x.id))&&(p!=='qc-photos'||(supplemental?x.supp?.length:refs?x.refs?.length:x.q.length))&&matches(x,cat)&&found(x))
let rows=filteredRows()
if($('.qcOnly')){
 const u=new URLSearchParams(params);u.delete('page');if(cat)u.set('cat',cat);$('.qcOnly').href='/qc-photos/?'+u
}
if(!dataset&&(!p||p==='spreadsheet'||p==='qc-photos')){
 const order=new Map(ids.map((id,i)=>[id,i]))
 rows.sort((a,b)=>(order.get(a.id)??(a.i.startsWith('/')?100:200))-(order.get(b.id)??(b.i.startsWith('/')?100:200)))
}
const s=[1,2,3].includes(+params.get('sort'))?+params.get('sort'):0;if(s)rows.sort((a,b)=>s===1?b.n-a.n:(s===2?1:-1)*(a.u-b.u))
let max=Math.max(1,Math.ceil(rows.length/48)),page=Math.min(max,Math.max(1,parseInt(params.get('page'))||1))
$('#total').textContent=rows.length.toLocaleString(lang)+' '+(rows.length===1&&lang==='en'?'item':t('items'))
for(let [sel,val] of [['sort',s],['category',cat]]){let e=$('#'+sel);e.value=val;e.onchange=()=>{params.set(sel==='sort'?'sort':'cat',e.value);params.delete('page');if(sel==='category'&&p==='spreadsheet'&&!collection&&!brandName){params.delete('cat');const path=({'hoodies-sweaters':'hoodies','pants-shorts':'pants',headwear:'hats',jersey:'jerseys',ShortSets:'sets','other-stuff':'other'})[e.value]||e.value||'spreadsheet';location.href='/'+path+'/'+(params.size?'?'+params:'')}else location.search=params}}
const drawPage=()=>draw(rows.slice((page-1)*48,page*48),p==='qc-photos')
drawPage()
if(s===2||s===3||collection==='under-30'||dataset){
 let timer
 window.addEventListener('lensPrices',e=>{
  let changed=false
  for(const [id,v] of e.detail){
   const x=map.get(id)
   if(!x||(x.u===v.usd&&x.yuan===v.cny))continue
   x.u=v.usd;x.yuan=v.cny;changed=true
  }
  if(!changed)return
  clearTimeout(timer)
  timer=setTimeout(()=>{
    if(dataset){
     const low=$('.brandLanding [data-price]')
     if(low&&d.length){
      const best=d.reduce((a,x)=>a.u<x.u?a:x)
      if(best.id!==low.dataset.price){
       const next=low.cloneNode(false)
       delete next.dataset.bound
       Object.assign(next.dataset,{price:best.id,usd:best.u,yuan:best.yuan})
       next.textContent='≈ '+price(best)
       low.replaceWith(next)
       window.dispatchEvent(new Event('priceTargetChanged'))
      }
     }
    }
    const before=rows.slice((page-1)*48,page*48).map(x=>x.id).join()
    if(collection==='under-30'){
     rows=filteredRows()
     updateBrandCounts()
     max=Math.max(1,Math.ceil(rows.length/48))
     page=Math.min(max,page)
     renderPager()
    }
    if(s)rows.sort((a,b)=>s===1?b.n-a.n:(s===2?1:-1)*(a.u-b.u))
    if(before!==rows.slice((page-1)*48,page*48).map(x=>x.id).join())drawPage()
    $('#total').textContent=rows.length.toLocaleString(lang)+' '+t('items')
  },200)
 })
}
function renderPager(){
 const pager=$('#pager')
 pager.replaceChildren()
 for(let i of [page-1,page,page+1])if(i>0&&i<=max&&max>1){
  const a=document.createElement(i===page?'span':'a')
  const url=new URLSearchParams(params)
  url.set('page',i)
  if(i!==page)a.href='?'+url
  a.textContent=i===page?page+' / '+max:t(i<page?'Previous':'Next')
  pager.append(a)
 }
}
renderPager()
}
async function loadOptions(x,showImage){
 const root=$('#variants')
 try{
 const [options,terms,local]=await Promise.all([json('options/'+(Number(x.id)%128)),json('style-terms'),json('option-images').catch(()=>({}))])
 const tr=variantLabels(lang,dict.ui||{},terms)
 const groups=options[x.id]||await fetch('/api/options?id='+x.id).then(r=>r.json()).then(a=>a.id===x.id?a.groups:[]).catch(()=>[])
 let restoring=true
 for(const [label,optionsList] of groups){
  if(!optionsList.length||optionsList.some(([text])=>/please use the new weidian link/i.test(text)))continue
  const box=document.createElement('div'),head=document.createElement('strong'),chosen=document.createElement('span'),choices=document.createElement('div')
  head.textContent=tr.group(label)
  head.append(chosen);box.className='optionGroup';choices.className='optionList'
  choices.setAttribute('role','group');choices.setAttribute('aria-label',head.textContent)
  for(const [raw,url] of optionsList){
   const text=tr.text(String(raw)),b=document.createElement('button')
   b.type='button';b.title=text;b.setAttribute('aria-label',text);b.setAttribute('aria-pressed','false')
   const photo=local[x.id]?.[label+'|'+raw]||url
   const hasPhoto=photo&&/^(https:\/\/si\.geilicdn\.com\/|\/versions\/|\/variant-photos\/)/.test(photo)
   if(hasPhoto){
    const img=new Image();img.alt=text;img.loading='lazy';img.onerror=()=>{b.textContent=text;b.classList.remove('swatch')};img.src=photo;b.className='swatch';b.append(img)
   }else b.textContent=text
   b.onclick=()=>{
    choices.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false')
    b.setAttribute('aria-pressed','true');chosen.textContent=' · '+text
    if(hasPhoto&&b.querySelector('img')&&(!restoring||restore.slide==null))showImage(photo)
   }
   choices.append(b)
  }
  box.append(head,choices);root.append(box)
  choices.children[restore.variants?.[root.childElementCount-1]]?.click()
 }
 restoring=false
 }catch{}
 if(!root.querySelector('.optionList')){
  const note=document.createElement('p')
  note.textContent=t(['7844307055','7846375930'].includes(x.id)?'The seller requests a new link. Confirm the replacement before ordering.':'Options not confirmed. Check with the seller before ordering.')
  if(!$('.linkNotice'))root.append(note)
  const retry=document.createElement('button')
  retry.textContent=t('Please try again')
  retry.onclick=()=>{root.replaceChildren();loadOptions(x,showImage)}
  root.append(retry)
 }
}
function setupTools(){
 const converter=$('#converter'),calc=$('#calc')
 let allowed,revision=0
 if(converter)converter.oninput=()=>{revision++;converter.querySelector('output').replaceChildren()}
 if(converter)converter.onsubmit=async e=>{
  const current=++revision
  e.preventDefault()
  const out=converter.querySelector('output');out.replaceChildren()
  let id=converter.elements.namedItem('item').value.trim()
  try{
   id=listingID(id)
   if(!id)throw Error()
   allowed??=new Set(await json('eligible'))
   if(current!==revision)return
   if(!allowed.has(id)){out.textContent=t('No results');return}
   const a=document.createElement('a')
   a.href='https://item3.kakobuy.com/item/details?url='+encodeURIComponent('https://weidian.com/item.html?itemID='+id)
   a.rel='sponsored noopener';a.target='_blank';a.textContent=t('Open KakoBuy')+' · '+id+' ↗'
   const copy=document.createElement('button');copy.type='button';copy.textContent=t('Copy link')
   copy.onclick=async()=>{try{await navigator.clipboard.writeText(a.href);copy.textContent=t('Link copied')}catch{out.textContent=a.href}}
   out.append(a,copy)
  }catch{out.textContent=t('Check your input')}
 }
 if(calc){
  const panel=$('#externalEstimate'),frame=panel.querySelector('iframe')
  panel.ontoggle=()=>{if(panel.open&&!frame.hasAttribute('src'))frame.src='https://www.kakobuy.com/tools/estimate'}
  calc.onreset=()=>queueMicrotask(()=>calc.oninput())
  // Route tariffs are supplied by the shopper in a specific currency.
  if(restore.currency && restore.currency!==currency){
   for(const i of [2,4])all('#calc input')[i].value=''
  }
  all('#calc em').filter(e=>e.textContent==='USD').forEach(el=>el.textContent=currency)
  const out=calc.querySelector('output')
  calc.oninput=()=>{
   out.textContent=''
   const fields=all('#calc input'),extraNeeded=fields[0].valueAsNumber>fields[1].valueAsNumber
   fields[3].required=fields[4].required=extraNeeded
  }
  calc.oninput()
  calc.onsubmit=e=>{
   e.preventDefault()
   const [grams,base,fee,step,extra]=all('#calc input').map(el=>el.valueAsNumber)
   const units=grams>base?Math.ceil((grams-base)/step):0
   const money=n=>new Intl.NumberFormat(lang,{style:'currency',currency}).format(n)
   out.textContent=!units?money(fee):money(fee)+' + '+units+' × '+money(extra)+' = '+money(fee+units*extra)
  }
 }
}
function usablePrice(v){
 return Number.isFinite(v?.usd)&&v.usd>0&&Number.isFinite(v.cny)&&v.cny>0&&Number.isFinite(v.at)&&v.at<=Date.now()+60000&&Date.now()-v.at<86400000
}
function watchPrices(){
 const initial=initialItem
 const failedAt=new Map()
 const visible=new Set(),last=new Map(),base=new Map(),retry=new Map(),pending=new Map()
 if(initial?.verified)base.set(initial.id,initial.verified)
 let running=false,pausedUntil=0
 const render=(el,v)=>{
  const id=el.dataset.price
  const recent=v&&v.at>(failedAt.get(id)??0)&&Date.now()-v.at<45000&&v.at<=Date.now()+60000
  if(v){
   if(Number(el.dataset.usd)!==v.usd)el.dataset.usd=String(v.usd)
   if(Number(el.dataset.yuan)!==v.cny)el.dataset.yuan=String(v.cny)
  }
  const usd=v?.usd||Number(el.dataset.usd)
  const amount=currency==='CNY'?(v?.cny||Number(el.dataset.yuan)||usd*7.26):usd*rates[currency]/rates.USD
  el.textContent=(recent&&['USD','CNY'].includes(currency)?'':'≈ ')+new Intl.NumberFormat(lang,{style:'currency',currency}).format(amount)
  if(el.closest('article')&&document.body.dataset.collection==='under-30')el.closest('article').hidden=usd>=30
  if(el.closest('.paperPicks')?.parentElement.querySelector('a[href="/under-30/"]'))el.closest('a').hidden=usd>=30
  el.title=recent?'Findspreadsheet · '+new Date(v.at).toLocaleTimeString(lang):t('Saved estimate')+(v?.at?' · '+new Date(v.at).toLocaleString(lang):'')
  if(el.classList.contains('price'))$('#priceNote').textContent=el.title+' · '+t('Shipping excluded')
 }
 window.addEventListener('maxcurrency',()=>all('[data-price]').forEach(el=>render(el,base.get(el.dataset.price))))
 window.addEventListener('storage',e=>{
  if(e.key==='maxCur'&&Object.hasOwn(rates,e.newValue)&&currency!==e.newValue){
   if(p==='shipping-calculator'||p==='currency'){rememberPage();location.reload();return}
   currency=e.newValue;$('#currency').textContent=currency
   window.dispatchEvent(new Event('maxcurrency'))
  }
  if(!e.key?.startsWith('lens-dp-v1-')||!e.newValue)return
  const id=e.key.slice(11);if(!/^\d+$/.test(id))return
  try{const v=JSON.parse(e.newValue);if(usablePrice(v)&&v.at>(base.get(id)?.at||0)){base.set(id,v);window.dispatchEvent(new CustomEvent('lensPrices',{detail:[[id,v]]}));all('[data-price="'+id+'"]').forEach(el=>render(el,v))}}catch{}
 })
 const io=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target)}poll()},{rootMargin:'350px'})
 function attach(){
  for(const el of all('[data-price]:not([data-bound])')){
   el.dataset.bound='1'
   const id=el.dataset.price
   try{const v=JSON.parse(localStorage.getItem('lens-dp-v1-'+id));if(usablePrice(v)&&v.at>(base.get(id)?.at||0))base.set(id,v)}catch{}
   render(el,base.get(id));io.observe(el)
   if(!last.has(id)&&!el.closest('[hidden]')&&p==='product')pending.set(id,el)
  }
 }
 async function poll(){
  if(running||document.hidden)return
  if(Date.now()<pausedUntil){for(const el of visible)render(el,base.get(el.dataset.price));return}
  const ids=[]
  if(p==='product'){
   const el=$('#product .price[data-price]')
   if(el&&Date.now()-(last.get(el.dataset.price)||0)>=5000)ids.push(el.dataset.price)
   if(el)render(el,base.get(el.dataset.price))
  }
  for(const el of [...visible].sort((a,b)=>(last.get(a.dataset.price)||0)-(last.get(b.dataset.price)||0))){
   if(!el.isConnected){visible.delete(el);io.unobserve(el);continue}
   if(el.closest('[hidden]'))continue
   const id=el.dataset.price
   render(el,base.get(id))
   if(!(p==='product'&&ids.length)&&Date.now()-(last.get(id)||0)>(p==='product'?5000:15000)&&!ids.includes(id)&&ids.length<6)ids.push(id)
  }
  if(!ids.length){
   const recheck=[...retry].find(([id,after])=>Date.now()>=after&&all('[data-price="'+id+'"]').some(el=>!el.closest('[hidden]')))
   if(recheck){ids.push(recheck[0]);retry.delete(recheck[0])}
  }
  if(!ids.length)for(const [id,el] of pending){
   if(!el.isConnected){pending.delete(id);continue}
   ids.push(id);if(ids.length>=6)break
  }
  if(!ids.length)return
  ids.forEach(id=>pending.delete(id))
  running=true
  ids.forEach(k=>last.set(k,Date.now()))
  const received=new Set(),started=Date.now()
  try{
   const res=await fetch('/api/prices?ids='+ids.join(','),{cache:'no-store',signal:AbortSignal.timeout(21000)})
   if(!res.ok){
    if(res.status===429||res.status===503||res.status===403){
     const delay=res.headers.get('Retry-After')
     const ms=Number(delay)*1000||Date.parse(delay)-Date.now()
     pausedUntil=Date.now()+Math.max(60000,Number.isFinite(ms)?ms:0)
    }
    return
   }
   const data=await res.json()
   if(data.source!=='FindspreadsheetDetail')return
   if(data.retryAfter)pausedUntil=Date.now()+data.retryAfter*1000
   for(const id of ids){
    const v=data.prices?.[id]
    if(!usablePrice(v)||!(v.rate>0)||v.usd!==+(v.cny/v.rate).toFixed(2))continue
    received.add(id);retry.delete(id);failedAt.delete(id)
    if(base.get(id)?.at>v.at)continue
    base.set(id,v)
    try{localStorage.setItem('lens-dp-v1-'+id,JSON.stringify(v))}catch{}
    all('[data-price="'+id+'"]').forEach(el=>render(el,v))
   }
   if(received.size)window.dispatchEvent(new CustomEvent('lensPrices',{detail:[...received].map(id=>[id,base.get(id)])}))
  }catch{}finally{
   for(const id of ids)if(!received.has(id)){
    const value=base.get(id)
    if(value&&value.at>started)continue
    failedAt.set(id,started)
    retry.set(id,Date.now()+(p==='product'?2500:5500))
    all('[data-price="'+id+'"]').forEach(el=>render(el,value))
   }
   running=false
  }
 }
 let since=0,fetching=false,previousRate=0
 async function syncDirectory(){
  if(document.hidden||fetching||Date.now()<pausedUntil)return
  fetching=true
  try{
   const response=await fetch('/api/catalog-prices?since='+since+(initial?'&item='+initial.id:''),{cache:'no-store',signal:AbortSignal.timeout(13000)})
   if(!response.ok)return
   const data=await response.json(),changes=new Map()
   if(data.source!=='FindspreadsheetDetail'||!Number.isFinite(data.now))return
   if(!Number.isFinite(data.rate)||data.rate<=0)return
   if(previousRate!==data.rate){
    for(const [id,old] of base){
     if(old.cny>0&&old.at<=data.rateTime&&old.rate!==data.rate){
      const v={...old,rate:data.rate,usd:+(old.cny/data.rate).toFixed(2)}
      base.set(id,v);changes.set(id,v)
     }
    }
   }
   previousRate=data.rate
   since=data.now
   for(const [at,rows] of data.updates)for(const [id,cny] of rows){
    if(!Number.isFinite(cny)||cny<=0||!Number.isFinite(at)||at>data.now+60000||at<=(base.get(id)?.at||0))continue
    const v={cny,rate:data.rate,usd:+(cny/data.rate).toFixed(2),at}
    base.set(id,v);changes.set(id,v)
   }
   if(changes.size){
    for(const el of all('[data-price]')){
     const v=changes.get(el.dataset.price)
     if(v){
      render(el,v)
      try{localStorage.setItem('lens-dp-v1-'+el.dataset.price,JSON.stringify(v))}catch{}
     }
    }
    window.dispatchEvent(new CustomEvent('lensPrices',{detail:changes}))
   }
  }catch{}finally{fetching=false}
 }
 attach()
 if(p==='product'){
  const refreshDetail=()=>{
   if(document.hidden||Date.now()<pausedUntil)return
   const id=$('#product .price[data-price]')?.dataset.price
   if(id&&Date.now()-(last.get(id)||0)>1800){last.delete(id);poll()}
  }
  for(const event of ['pageshow','focus'])window.addEventListener(event,refreshDetail)
  document.addEventListener('visibilitychange',refreshDetail)
 }
 window.addEventListener('online',()=>{
  last.clear();retry.clear();poll();syncDirectory()
 })
 syncDirectory()
 setInterval(syncDirectory,5000)
 document.addEventListener('visibilitychange',syncDirectory)
 window.addEventListener('pageshow',syncDirectory)
 for(const pane of all('.collection'))new MutationObserver(()=>{
  for(const el of pane.querySelectorAll('[data-price]')){
   const id=el.dataset.price
   if(pane.hidden)pending.delete(id)
   else if(Date.now()-(last.get(id)||0)>15000)pending.set(id,el)
  }
  poll()
 }).observe(pane,{attributes:true,attributeFilter:['hidden']})
 window.addEventListener('priceTargetChanged',attach)
 if($('#grid'))new MutationObserver(attach).observe($('#grid'),{childList:true})
 if($('#grid')||$('[data-price]')){poll();setInterval(poll,1250);document.addEventListener('visibilitychange',poll);window.addEventListener('pageshow',poll);window.addEventListener('focus',poll)}
}

function setupQuickMax(){
 const root=$('#quickMax'),form=$('#maxQuery'),field=$('#maxText'),panel=$('#maxPanel'),fold=$('#foldMax')
 const narrow=matchMedia('(max-width:760px)')
 const updateHint=()=>field.placeholder=t(narrow.matches?'Search':'Search items, brands, categories...')
 updateHint()
 narrow.addEventListener('change',updateHint)
 const upload=$('#quickUpload'),status=$('#quickFeedback')
 let job=0,ids
 const fitPanel=()=>{
  if(panel.hidden)return
  const view=window.visualViewport
  const bottom=view?view.offsetTop+view.height:innerHeight
  panel.style.maxHeight=Math.max(160,bottom-root.getBoundingClientRect().bottom-14)+'px'
 }
 window.addEventListener('resize',fitPanel)
 window.addEventListener('scroll',fitPanel,{passive:true})
 window.visualViewport?.addEventListener('resize',fitPanel)
 window.visualViewport?.addEventListener('scroll',fitPanel)
 const expand=show=>{
  if(show===!panel.hidden)return
  if(!show){$('#trackBox').hidden=true;$('#trackBox').open=false}
  panel.hidden=!show
  if(show){panel.scrollTop=0;fitPanel()}
  field.setAttribute('aria-expanded',String(show))
  fold.hidden=!show
 }
 function notice(message){expand(true);status.textContent=t(message)}
 function track(value){
  notice('')
  const link=document.createElement('a')
  link.href=trackUrl(value)
  link.target='_blank';link.rel='noopener noreferrer'
  link.textContent=t('Track with 17TRACK')+' · '+value+' ↗'
  status.append(link)
 }
 async function run(){
  const value=field.value.trim(),current=++job
  if(!value){field.focus();return}
  const category=all('.lensCats a').find(a=>a.textContent.trim().toLowerCase()===value.toLowerCase())
  if(category){location.assign(category.href);return}
  const id=listingID(value),isLink=/https?:\/\//i.test(value)
  if(isLink&&!id){notice('Check your input');return}
  if(id){
   try{ids??=new Set(await json('eligible'))}catch{notice('Please try again');return}
   if(current!==job)return
   if(ids.has(id)){location.assign('/product/'+id+'/');return}
   if(isLink){notice('No results');return}
  }
  const code=parcelID(value)
  if(code){track(code);return}
  location.assign('/spreadsheet/?q='+encodeURIComponent(value.slice(0,120)))
 }
 async function byPhoto(file){
  if(!file)return
  const current=++job
  notice('Comparing photos…')
  try{
   if(file.type&&!file.type.startsWith('image/'))throw Error('Photo decode failed')
   const order=await json('eligible').catch(()=>json('eligible'))
   const rows=await searchWithPicture(file,order.map(id=>({id})),true)
   const hits=rows.map(([id])=>id)
   const original=await (await import('./extras.js?v=19')).preview(file)
   if(current!==job)return
   try{
    sessionStorage.removeItem('lensQuery')
    sessionStorage.setItem('quickMatches',JSON.stringify(hits))
    try{sessionStorage.lensQuery=JSON.stringify({rows,original})}catch{}
    location.assign('/image-search/#matches')
   }catch{location.assign('/image-search/#matches='+hits.join(','))}
  }catch(err){
   if(current!==job)return
   console.warn('Image search',err.name,err.message)
   notice(/decode|image data/i.test(err.message)?'Photo search failed. Try a JPEG or PNG.':'Please try again')
   const retry=document.createElement('button')
   retry.textContent='↻ '+t('Search by image');retry.onclick=()=>byPhoto(file)
   status.append(retry)
  }
 }
 const zone=$('#lensZone')
 if(zone){
   const result=$('#lensProgress')
   $('#lensUpload').onclick=()=>{upload.value='';upload.click()}
   for(const b of all('[data-demo]'))b.onclick=()=>location.assign('/image-search/?demo='+b.dataset.demo)
   zone.ondragover=e=>{e.preventDefault();zone.classList.add('over')}
   zone.ondragleave=()=>zone.classList.remove('over')
   zone.ondrop=e=>{e.preventDefault();zone.classList.remove('over');byPhoto(e.dataTransfer.files[0])}
   new MutationObserver(()=>{result.textContent=status.textContent}).observe(status,{childList:true,subtree:true})
 }
 const tracker=$('#trackForm'),tracking=tracker.elements.namedItem('tracking')
 tracking.placeholder=t('Tracking number')
 tracker.onsubmit=e=>{
  e.preventDefault()
  const code=parcelID(tracking.value)
  if(!code){notice('Check your input');return}
  window.open(trackUrl(code),'_blank','noopener,noreferrer')
 }
 if(params.get('track')==='1'){
  $('#trackBox').hidden=false;$('#trackBox').open=true;expand(true);tracking.focus()
 }
 field.oninput=()=>{job++;status.replaceChildren();expand(false)}
 field.onfocus=()=>{updateHint();status.replaceChildren();expand(false)}
 form.onsubmit=e=>{e.preventDefault();run()}
 form.addEventListener('click',e=>{
  if(!e.target.closest('button')){field.focus()}
 })
 function close(restoreFocus=false){
  if(panel.hidden)return
  job++;status.replaceChildren()
  if(restoreFocus&&!narrow.matches)field.focus({preventScroll:true})
  else if(root.contains(document.activeElement))document.activeElement.blur()
  expand(false)
 }
 fold.onclick=()=>close(true)
 const outside=e=>{if(!root.contains(e.target))close()}
 document.addEventListener('pointerdown',outside,true)
 document.addEventListener('focusin',outside)
 window.addEventListener('pagehide',()=>close())
 document.removeEventListener('click',window.earlyCamera)
 delete window.earlyCamera
 $('#maxCamera').onclick=()=>{upload.value='';upload.click()}
 upload.onchange=()=>byPhoto(upload.files[0])
 if(upload.files.length)byPhoto(upload.files[0])
 root.ondragover=e=>{e.preventDefault();form.classList.add('drag')}
 root.ondragleave=e=>{if(!root.contains(e.relatedTarget))form.classList.remove('drag')}
 root.ondrop=e=>{e.preventDefault();form.classList.remove('drag');byPhoto(e.dataTransfer.files[0])}
 document.addEventListener('paste',e=>{
  const file=e.clipboardData?.files[0]
  if(file){e.preventDefault();byPhoto(file);return}
  const value=e.clipboardData?.getData('text/plain')?.trim()
  if(e.target===field&&value&&(listingID(value)||parcelID(value))){
   e.preventDefault();field.value=value;run()
  }
 })
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.isComposing||opener||navigation.classList.contains('open'))return
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();field.focus();return}
  if(e.key==='Escape'&&!panel.hidden){e.preventDefault();close(true);return}
  if(panel.hidden||tracker.contains(e.target)||!root.contains(e.target)||!['ArrowDown','ArrowUp'].includes(e.key))return
  e.preventDefault()
  const items=[field,...[...panel.querySelectorAll('button,a,summary,input')].filter(el=>el.getClientRects().length)]
  items[(items.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus()
 })
}

if(document.querySelector('#maxText')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 let i=0,el=document.getElementById('maxText'),hints=['Jordan 4','Stussy','Nike Tech','New Balance']
 setInterval(()=>{if(!el.value&&el!==document.activeElement)el.placeholder=t('Search')+' '+hints[i++%4]+'…'},3600)
}

const qcFocus=document.getElementById('qcFocus')
if(qcFocus&&typeof qcFocus.showModal==='function'){
 const thumbs=all('.qcThumb')
 let cursor=0,touch=null
 function showQC(n){
  cursor=(n+thumbs.length)%thumbs.length
  const a=thumbs[cursor],name=a.nextElementSibling.textContent
  $('#qcLarge').src=a.dataset.full
  $('#qcLarge').alt=name+' · QC'
  $('#qcLink').href=a.href
  $('#qcFocusName').textContent=name
  $('#qcIndex').textContent='QC   '+(cursor+1)+' / '+thumbs.length
 }
 thumbs.forEach((a,i)=>a.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault();showQC(i);qcFocus.showModal()
 }))
 $('#qcExit').onclick=()=>qcFocus.close()
 $('#qcBack').onclick=()=>showQC(cursor-1)
 $('#qcNext').onclick=()=>showQC(cursor+1)
 qcFocus.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showQC(cursor+(e.key==='ArrowLeft'?-1:1))}
 }
 qcFocus.onclick=e=>{
  if(e.target!==qcFocus)return
  const r=qcFocus.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)qcFocus.close()
 }
 $('#qcLarge').ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null}
 $('#qcLarge').ontouchend=e=>{
  if(!touch)return
  const b=e.changedTouches[0],dx=b.clientX-touch.clientX,dy=b.clientY-touch.clientY
  if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(dy))showQC(cursor+(dx>0?-1:1))
  touch=null
 }
}
