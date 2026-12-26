import {edits} from './edits.js'
import {searchWithPicture} from './photo-match.js'
const $=id=>document.getElementById(id)
const catalogRequest=fetch('/catalog.json').then(r=>r.json())
const data=(await catalogRequest).map(([id,t,i,c,u,n,q,kind,group])=>({id,t,i,c,u,n,q,kind,group}))
const byId=new Map(data.map(x=>[x.id,x]))
for(const key of Object.keys(localStorage)){
 if(!key.startsWith('fit-usd-'))continue
 const x=byId.get(key.slice(8))
 if(x)try{const p=JSON.parse(localStorage.getItem(key));if(p?.usd>0&&Date.now()-p.at<86400000)x.u=p.usd}catch{}
}
window.addEventListener('fit-price',e=>{const x=byId.get(e.detail.id);if(x)x.u=e.detail.usd})
const picks=[...document.querySelectorAll('#grid>div')].map(e=>e.dataset.id)
const covers=new Map([...document.querySelectorAll('#grid>div[data-id]')].map(e=>[e.dataset.id,e.querySelector('img').src]))
const photoCounts=new Map([...document.querySelectorAll('[data-photos]')].map(e=>[e.dataset.id,e.dataset.photos]))
const priority=new Set(picks)
const sorted=[...picks.map(k=>byId.get(k)),...data.filter(x=>!priority.has(x.id))]
const section=location.pathname.split('/')[1],saving=section==='saved',warehouse=section==='qc-photos'
const inspections={"7552531394": "/history/7552531394-0.webp", "7551842404": "/history/7551842404-0.webp", "7529907298": "/history/7529907298-0.webp", "7609958711": "/history/7609958711-0.webp", "7403416956": "/history/7403416956-0.webp", "7578035414": "/history/7578035414-0.webp", "7258338742": "/history/7258338742-0.webp", "7350721548": "/history/7350721548-0.webp", "7400535054": "/history/7400535054-0.webp", "7551984806": "/history/7551984806-0.webp", "7647613864": "/history/7647613864-0.webp", "7403509728": "/history/7403509728-0.webp", "7264001581": "/history/7264001581-0.webp", "7524570396": "/history/7524570396-0.webp", "7521051764": "/history/7521051764-0.webp", "7498293673": "/history/7498293673-0.webp", "7583665193": "/history/7583665193-0.webp", "7494777508": "/history/7494777508-0.webp", "7405460467": "/history/7405460467-0.webp", "7770650193": "/history/7770650193-0.webp", "7404403688": "/history/7404403688-0.webp", "7599740689": "/history/7599740689-0.webp", "7451291700": "/history/7451291700-0.webp", "7599789779": "/history/7599789779-0.webp", "7636701590": "/history/7636701590-0.webp", "7392090668": "/history/7392090668-0.webp", "7667409853": "/history/7667409853-0.webp", "7583195408": "/history/7583195408-0.webp", "7528935415": "/history/7528935415-0.webp", "7521699607": "/history/7521699607-0.webp", "7506392749": "/history/7506392749-0.webp", "7704743931": "/history/7704743931-0.webp", "7581305263": "/history/7581305263-0.webp", "7638018593": "/history/7638018593-0.webp", "7612944320": "/history/7612944320-0.webp", "7632831006": "/history/7632831006-0.webp", "7607226626": "/history/7607226626-0.webp", "7321418559": "/history/7321418559-0.webp", "7657817459": "/history/7657817459-0.webp", "7680142337": "/history/7680142337-0.webp", "7551827537": "/history/7551827537-0.webp", "7251669484": "/history/7251669484-0.webp", "7672946195": "/history/7672946195-0.webp", "7501101265": "/history/7501101265-0.webp", "7530871881": "/history/7530871881-0.webp", "7857247782": "/history/7857247782-0.webp", "7708809364": "/history/7708809364-0.webp", "7690668562": "/history/7690668562-0.webp", "7679746664": "/history/7679746664-0.webp", "7673417232": "/history/7673417232-0.webp"}
let facet=null,matches=null,limit=24,cat='',mode=saving?'Saved finds':''
if(warehouse){$('qc').value='warehouse';$('qc').disabled=true}
if(saving||warehouse)document.querySelector('.quick')?.remove()
const groups={bags:'Bags',shoes:'Shoes',tops:'Tops'}
const requested=new URLSearchParams(location.search).get('sheet')
const scoped=section==='search'&&(requested==='finds'||Object.hasOwn(groups,requested))
const categories=new Map()
let saved=readFavorites()
function interleave(list){
 const lanes=Object.keys(groups).map(key=>list.filter(x=>x.group===key))
 const result=[]
 for(let i=0;i<Math.max(...lanes.map(l=>l.length));i++){
  for(const lane of lanes)if(lane[i])result.push(lane[i])
 }
 return result
}
function draw(){
 const home=!section&&!matches
 const grouped=home
 const typed=$('query').value.trim().toLowerCase(),q=typed.match(/itemid(?:=|%3d)(\d+)/)?.[1]||typed,words=q.split(/\s+/)
 let list=(matches?matches.map(id=>byId.get(id)):sorted).filter(x=>(!facet||facet[1].test(x.t))&&((!saving&&mode!=='Saved finds')||saved.has(x.id))&&(!$('qc').value||x.kind===$('qc').value)&&(!grouped||x.group)&&(!cat||((!section||Object.hasOwn(groups,cat))?x.group:x.c)===cat)&&words.every(w=>(x.id+' '+x.n+' '+x.t+' '+(window.fitTitles?.[x.id]||'')+' '+x.c+' '+(categories.get(x.c)||'')+' '+(groups[x.group]||'')+' '+(tr(groups[x.group]||'')||'')).toLowerCase().includes(w)))
 const s=$('order').selectedIndex
 if(home){
   if(s&&!cat&&!q&&!$('qc').value)list=list.filter(x=>priority.has(x.id))
   for(const tab of document.querySelectorAll('[data-sort]'))tab.setAttribute('aria-pressed',String(+tab.dataset.sort===s))
   $('grid').scrollLeft=0
 }
 if(s)list.sort((a,b)=>s===1?b.n-a.n:(s===2?1:-1)*(a.u-b.u))
 if(home&&!cat&&!s)list=interleave(list)
 $('grid').replaceChildren()
 for(const x of list.slice(0,limit)){
 const wrap=document.createElement('div'),a=document.createElement('a'),img=new Image(),b=document.createElement('b'),heart=document.createElement('button')
 a.href='/product/'+x.id+'/'
 if(warehouse)a.setAttribute("href","/product/"+x.id+"/#album");img.loading='lazy';img.src=warehouse?inspections[x.id]||x.i:covers.get(x.id)||x.i;img.alt=x.t
 const cost=document.createElement('span');cost.dataset.price=x.id;cost.dataset.base=x.u;cost.textContent='≈ $'+x.u.toFixed(2);b.append(cost,x.kind==='archive'?' · QC ref':x.q?' · QC':'')
 heart.innerHTML='<svg><use href="#heart"/></svg>';heart.setAttribute('aria-label','Save '+x.t);heart.setAttribute('aria-pressed',saved.has(x.id))
 heart.dataset.save=x.id
 heart.onclick=()=>toggleFavorite(x.id)
 const label=document.createElement('small');label.textContent=grouped?tr(groups[x.group]):categories.get(x.c)||tr(x.c.replaceAll('-',' '))
 if(home){
  const node=(name,cls,value)=>{
   const el=document.createElement(name);el.className=cls;el.textContent=value;return el
  }
  const cover=node('span','pickMedia','')
  cover.append(img,label)
  if(photoCounts.has(x.id)){
   const badge=node('span','pickPhotos','')
   badge.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h5l2-3h6l2 3h5v14H2z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="13" r="4" stroke="currentColor" stroke-width="2" fill="none"/></svg>'
   badge.append(photoCounts.get(x.id));badge.title=tr('Product photos');cover.append(badge)
  }
  const title=node('span','pickName',window.fitTitles?.[x.id]||x.t)
  const meta=node('span','pickMeta','Weidian · '+x.id)
  const cta=node('span','pickCta',tr('Product details')+' →')
  b.replaceChildren(cost)
  a.append(cover,title,meta,b,cta,node('span','pickNote',tr('Shipping excluded')))
 }else a.append(img,label,window.fitTitles?.[x.id]||x.t,b)
 wrap.dataset.id=x.id;wrap.append(a,heart);$('grid').append(wrap)
 }
 for(const e of document.querySelectorAll('[data-cat]'))e.setAttribute('aria-pressed',!facet&&e.dataset.cat===cat)
 if($('term')){
 const term=$('term')
 term.hidden=!typed
 term.textContent=typed?'“'+(q.match(/^\d+$/)?q:$('query').value.trim())+'”':''
 document.title=(typed?term.textContent+' · ':'')+tr('Search results')+' | KakoBuy Fit'
 }
 $('count').textContent=facet?tr(facet[0]):mode||(scoped?(categories.get(cat)||tr('Spreadsheet')):q?'Search results':cat||s||$('qc').value?'All finds':'Shop the picks')
 $('status').hidden=!(facet||scoped||mode||cat||q||(!home&&s)||$('qc').value)
 $('status').firstElementChild.textContent=list.length?list.length===1&&lang==='en'?'1 item':list.length.toLocaleString('en-US')+' items':mode==='Saved finds'?'No saved items here. Use the heart to save a find.':'No matches. Try a different name or category.'
 $('more').hidden=limit>=list.length
}
if(!section){
 const filter=document.querySelector('.filterIcon')
 filter.onclick=()=>{
  const expanded=filter.getAttribute('aria-expanded')!=='true'
  filter.setAttribute('aria-expanded',String(expanded))
  $('pickOptions').classList.toggle('expanded',expanded)
 }
 for(const tab of document.querySelectorAll('[data-sort]'))tab.onclick=()=>{
  reset();$('order').selectedIndex=Number(tab.dataset.sort);draw()
 }
}
// Preserve the loaded result count across language, currency and back navigation.
function rememberLimit(){
 if(section)history.replaceState({...history.state,fitLimit:limit},'',location.href)
}
const go=()=>{$('catalog').scrollIntoView()}
function reset(){facet=null;cat='';mode=saving?'Saved finds':'';matches=null;$('order').selectedIndex=0;$('qc').value=warehouse?'warehouse':'';$('query').value='';limit=24}
$('query').addEventListener('search',()=>{
 if(!$('query').value&&section==='search'){history.replaceState(null,'',scoped?'/search/?sheet=finds':'/search/');reset();draw()}
})
for(const id of ['order','qc'])$(id).onchange=()=>{
 limit=24
 if(section){
  const url=new URL(location.href)
  const order=$('order').selectedIndex
  if(order)url.searchParams.set('sort',order);else url.searchParams.delete('sort')
  if(!warehouse&&$('qc').value)url.searchParams.set('photos',$('qc').value);else url.searchParams.delete('photos')
  history.replaceState(null,'',url)
 }
 draw()
}
$('more').onclick=()=>{const old=limit;limit+=24;rememberLimit();draw();if(!section)$('grid').children[old]?.scrollIntoView({block:'nearest',inline:'start'})}
$('reset').onclick=()=>{if(section)history.replaceState(null,'',section!=='search'?location.pathname:scoped?'/search/?sheet=finds':'/search/');reset();draw()}
function chooseCategory(key){
 facet=null;cat=key;limit=24
 if(section){
  const url=new URL(location.href)
  for(const k of ['sheet','style','cat'])url.searchParams.delete(k)
  if(scoped&&(!key||Object.hasOwn(groups,key)))url.searchParams.set('sheet',key||'finds')
  else if(key)url.searchParams.set('cat',key)
  history.replaceState(null,'',url)
 }
 draw()
}
for(const e of document.querySelectorAll('[data-cat]'))e.onclick=()=>chooseCategory(e.dataset.cat)
for(const e of document.querySelectorAll('[data-term]'))e.onclick=()=>{location.assign('/search/?q='+encodeURIComponent(e.dataset.term))}
if($('look'))$('look').onclick=()=>location.assign('/outfits/')
$('camera').onclick=()=>{$('info').textContent='';$('dialog').showModal()}
$('close').onclick=()=>$('dialog').close()
$('dialog').addEventListener('close',()=>{request++})
let request=0
async function runPhoto(f,inline=false){
 if(!f)return
 const token=++request,info=$(inline?'inlineInfo':'info')
 info.textContent=tr('Comparing photos…')
 try{
 const ids=await searchWithPicture(f,data)
 if(token!==request||(!inline&&!$('dialog').open))return
 const key=Date.now().toString(36)
 sessionStorage.setItem('fit-photo-'+key,JSON.stringify(ids))
 location.assign('/search/?photo='+key)
 }catch{if(token===request)info.textContent=tr('Photo search failed. Try a JPEG or PNG.')}
}
$('file').onchange=e=>{runPhoto(e.target.files[0]);e.target.value=''}
if($('inlineFile')){
 $('inlineFile').onchange=e=>{runPhoto(e.target.files[0],true);e.target.value=''}
 $('sample').onclick=async()=>{try{await runPhoto(await (await fetch('/versions/7857789312.webp')).blob(),true)}catch{$('inlineInfo').textContent='Photo search failed. Try a JPEG or PNG.'}}
 $('drop').ondragover=e=>e.preventDefault()
 $('drop').ondrop=e=>{e.preventDefault();runPhoto(e.dataTransfer.files[0],true)}
 document.addEventListener('paste',e=>{if(!document.querySelector('dialog[open]'))runPhoto(e.clipboardData.files[0],true)})
}
function route(h){
 if(h==='#photo')$('camera').click()
 if(h==='#saved'||h==='#catalog'){reset();if(h==='#saved')mode='Saved finds';draw();go()}
}
for(const a of document.querySelectorAll('header a'))if(['#photo','#saved','#catalog'].includes(a.hash))a.onclick=e=>{e.preventDefault();route(a.hash)}
await window.fitReady
if(scoped){
 cat=requested==='finds'?'':requested
 const strip=$('categories')
 const allCats=Object.fromEntries([...strip.children].map(b=>[b.dataset.cat,b.textContent]))
 strip.replaceChildren()
 for(const [key,name] of Object.entries({...allCats,...groups})){
 const button=document.createElement('button')
 button.dataset.cat=key;button.textContent=tr(name)
 button.onclick=()=>chooseCategory(key)
 strip.append(button)
 }
}
for(const el of document.querySelectorAll('[data-cat]'))categories.set(el.dataset.cat,el.textContent)
const params=new URLSearchParams(location.search)
function restoreFilters(){
 const loaded=history.state?.fitLimit
 if(section&&Number.isInteger(loaded)&&loaded>=24&&loaded<=data.length+23&&loaded%24===0)limit=loaded
 const sort=params.get('sort')
 if(/^[1-3]$/.test(sort))$('order').selectedIndex=Number(sort)
 if(!warehouse&&['warehouse','reference','archive'].includes(params.get('photos')))$('qc').value=params.get('photos')
}
restoreFilters()
if(section==='search'&&Object.hasOwn(edits,params.get('style'))){
 facet=edits[params.get('style')]
 draw()
 document.title=tr(facet[0])+' | KakoBuy Fit'
}else if(section==='search'&&params.get('photo')){
 let ids=[]
 try{ids=JSON.parse(sessionStorage.getItem('fit-photo-'+params.get('photo'))||'[]').filter(id=>byId.has(id))}catch{}
 reset();restoreFilters();matches=ids;mode='Photo matches';cat=categories.has(params.get('cat'))?params.get('cat'):'';draw();if(!ids.length)$('status').firstElementChild.textContent=tr('Photo search failed. Try a JPEG or PNG.')
}else if(params.has('q')||params.has('cat')||params.has('photos')){
 $('query').value=params.get('q')||''
 const c=params.get('cat')
 if(!scoped)cat=!section?(Object.hasOwn(groups,c)?c:''):(Object.hasOwn(groups,c)||data.some(x=>x.c===c))?c:''
 draw();if(section!=='search')go()
}else{draw();route(location.hash)}
$('catalog').inert=false
$('catalog').setAttribute('aria-busy','false')
window.addEventListener('fit-saved',e=>{
 saved=e.detail
 if(saving||mode==='Saved finds')draw()
})
