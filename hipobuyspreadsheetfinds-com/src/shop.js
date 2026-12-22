import {setup,price,t,localize,productName} from './locale.js'
import {createIcons,ArrowUpRight,ArrowRight,Globe,Heart,Camera,Search,ChevronDown,ChevronLeft,ChevronRight,LayoutGrid,Grid3x3,X} from 'lucide'
import local from './local'
const icons=()=>createIcons({icons:{ArrowUpRight,ArrowRight,Globe,Heart,Camera,Search,ChevronDown,ChevronLeft,ChevronRight,LayoutGrid,Grid3x3,X}})
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)],ui=id=>$('#'+id)
const grid=ui('grid'),input=$('#search input'),sort=ui('sort'),note=ui('note')
const saved=new Set(JSON.parse(localStorage.hipofaves||'[]'))
icons();const localeReady=setup()

const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const img=x=>local.includes(x.id)?'/p/'+x.id+'.jpg':x.image
let submitted='',ready=false, a,qc,rows=[],cat='',mode='',heading='',count=16,seq=0
const featured='4161 6237 7775 8700 1748 4515 8431 8934 3148 7354 6005 4904 6026 6769 4124 8324'.split(' ')
const byId=id=>a.find(x=>x.id===id)
function draw(){
 if(ready){
  const url=new URL(location.href)
  url.search=''
  if(mode==='qc')url.searchParams.set('qc','1')
  if(mode==='search')url.searchParams.set('q',submitted)
  if(mode==='category'&&cat)url.searchParams.set('cat',cat)
  if(mode==='all'||mode==='category'&&!cat)url.searchParams.set('all','1')
  if(mode==='image'&&sessionStorage.hipoPhoto)url.searchParams.set('image','1')
  if(sort.value!=='featured')url.searchParams.set('sort',sort.value)
  if(count>16)url.searchParams.set('limit',count)
  if(mode!=='image'||sessionStorage.hipoPhoto)history.replaceState(null,'',url)
 }
 const list=[...rows]
 if(sort.value==='low'||sort.value==='high'){
  list.sort((x,y)=>(Number(x.price)-Number(y.price))*(sort.value==='low'?1:-1))
 }
 if(sort.value==='featured'&&mode==='home')list.unshift(...featured.map(byId))
 const batch=[...new Set(list)].slice(0,count)
 grid.innerHTML=batch.map(x=>`<div class="card"><a class="tile" href="/product/${x.weidianId}/${mode==='qc'?'#qc':''}"><span class="thumb">${qc[x.weidianId]?'<small class="qcBadge" translate="no">QC · '+qc[x.weidianId].length+'</small>':''}<img loading="lazy" src="${esc(mode==='qc'?qc[x.weidianId][0]:img(x))}" alt="${esc(x.name)}"></span><span class="name" data-product="${esc(x.name)}" data-category="${esc(x.category)}">${esc(x.name)}</span><span class="price" data-price="${x.price}">${price(x.price)}</span></a><button class="heart" aria-label="Save find" data-save="${x.id}"><i data-lucide="heart"></i></button></div>`).join('')
 ui('onlyQC').classList.toggle('active',mode==='qc')
 ui('onlyQC').setAttribute('aria-pressed',String(mode==='qc'))
 ui('more').hidden=rows.length<=count;ui('catalog').hidden=mode!=='home';ui('picks').classList.toggle('active',mode==='home'&&sort.value==='featured')
 ui('kicker').textContent=mode==='home'&&sort.value==='featured'?'Handpicked finds':'Product directory'
 ui('title').textContent=sort.value!=='featured'&&mode==='home'?'All Finds':heading
 ui('reset').hidden=mode==='home'&&sort.value==='featured'
 note.dataset.total=mode!=='home'&&rows.length>1?String(rows.length):'';note.textContent=!rows.length?'No finds here yet. Try another search or browse all finds.':mode==='home'?'':rows.length===1?'1 item':rows.length.toLocaleString('en-US')+' items'
 $$('[data-cat]').forEach(b=>b.classList.toggle('chosen',b.dataset.cat===cat))
 icons();sync();localize()
}
function sync(){
 ui('saved').classList.toggle('on',saved.size>0)
 $$('[data-save]').forEach(b=>{let on=saved.has(b.dataset.save);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})
}
function show(items,title,m='search',category=null,scroll=true){
 seq++;mode=m;cat=category;rows=items;heading=title;count=16;sort.value='featured';sort.options[0].text=m==='home'?'Featured':m==='image'?'Best match':'Default'
 if(m!=='search')input.value=''
 draw();if(scroll)ui('finds').scrollIntoView()
}
function reset(scroll=true){show(a,'Featured','home','',scroll)}
function search(){
 submitted=input.value.trim();let term=submitted.toLowerCase()
 if(!term)return reset()
 term=term.replace(/\s*·\s*/g,' ').trim()
 try{term=decodeURIComponent(term).toLowerCase()}catch{}
 const direct=term.match(/(?:itemid=|weidian\/|product\/(?:3\/)?|[?&]id=)(\d{7,})/)?.[1]
 const source=term.includes('.html')&&a.find(x=>term.includes(x.sourcePath.toLowerCase()))
 if(source)return show([source],'Search Results')
 term=direct||term
 const numeric=a.find(x=>x.weidianId===term)
 if(numeric)return show([numeric],'Search Results')
 const matched=[...document.querySelectorAll('.categorygrid button')].find(b=>b.querySelector('strong').textContent.toLowerCase()===term)
 if(matched)return matched.click()
 const words=term.split(/\s+/).filter(Boolean)
 show(a.filter(x=>words.every(w=>(x.name+' '+x.sourcePath.replaceAll('-',' ')+' '+productName(x.name,x.category)+' '+x.category+' '+x.weidianId+' '+x.id).toLowerCase().includes(w))),'Search Results')
}
async function match(file){
 if(!file)return
 const id=++seq;note.dataset.total=''
 note.textContent=t('Matching your photo…');ui('finds').scrollIntoView()
 try{
 const [photo,buf]=await Promise.all([createImageBitmap(file),fetch('/data/visual-index.bin').then(r=>r.arrayBuffer())])
 if(buf.byteLength%194)throw Error()
 const c=document.createElement('canvas');c.width=c.height=8;const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,8,8);ctx.drawImage(photo,0,0,8,8);photo.close()
 sessionStorage.hipoPhoto=c.toDataURL();const rgb=ctx.getImageData(0,0,8,8).data.filter((_,i)=>i%4!==3)
 const d=new Uint8Array(buf),scores=new Map()
 for(let i=0;i<d.length;i+=194){
 let n=d[i]+256*d[i+1],s=0
 for(let j=0;j<192;j++)s+=(rgb[j]-d[i+2+j])**2
 if(a[n]&&s<(scores.get(n)??Infinity))scores.set(n,s)
 }
 if(id===seq)show([...scores].sort((x,y)=>x[1]-y[1]).slice(0,60).map(([n])=>a[n]),'Similar Finds','image')
 }catch{if(id===seq)note.textContent=t('Could not match this photo. Try a JPG or PNG.')}
}
async function start(){
 [a,qc]=await Promise.all(['catalog','qc'].map(k=>fetch('/data/'+k+'.json').then(r=>r.json())))
 await localeReady
 const bySource=new Map(a.map(x=>[x.weidianId,x]))
 document.addEventListener('hipo-listing',e=>{
  let changed=false
  for(const [key,[value]] of Object.entries(e.detail)){
   const x=bySource.get(key)
   if(x&&value>0&&Number.isFinite(value)&&Number(x.price)!==value){x.price=value;changed=true}
  }
  if(ready&&changed&&['low','high'].includes(sort.value))draw()
 })
 $('.qc').innerHTML=Object.entries(qc).sort((a,b)=>b[1].length-a[1].length).slice(0,5).map(([id,p])=>{const x=a.find(x=>x.weidianId===id);return `<a href="/product/${x.weidianId}/#qc"><img src="${p[0]}" loading="lazy" alt="${esc(x.name)} QC"><span class="name" data-product="${esc(x.name)}" data-category="${esc(x.category)}">${esc(x.name)}</span></a>`}).join('')
 function density(v){
 grid.classList.toggle('roomy',v);ui('compact').setAttribute('aria-pressed',!v);ui('roomy').setAttribute('aria-pressed',v);localStorage.hipogrid=v?'roomy':'compact'
 }
 ui('compact').onclick=()=>density(false);ui('roomy').onclick=()=>density(true);density(localStorage.hipogrid==='roomy')
 ui('search').onsubmit=e=>{e.preventDefault();search()}
 ui('catalog').onclick=()=>show(a,'All Finds','all','')
 ui('picks').onclick=()=>reset()
 ui('onlyQC').onclick=()=>mode==='qc'?reset():show(a.filter(x=>qc[x.weidianId]?.length),'Warehouse QC Photos','qc')
 
 $$('[data-cat]').forEach(b=>b.onclick=()=>{const k=b.dataset.cat;show(k?a.filter(x=>x.category===k):a,b.dataset.name,'category',k)})
 ui('more').onclick=()=>{count+=24;draw()}
 
 ui('reset').onclick=()=>reset()
 sort.onchange=draw
 ui('camera').onclick=()=>ui('upload').click()
 ui('upload').onchange=e=>{match(e.target.files[0]);e.target.value=''}
 document.addEventListener('click',e=>{
 const el=e.target.closest('button')
 if(el?.dataset.save){const id=el.dataset.save;saved.has(id)?saved.delete(id):saved.add(id);localStorage.hipofaves=JSON.stringify([...saved]);if(mode==='saved'){rows=a.filter(x=>saved.has(x.id));draw()}sync()}
 })
 window.addEventListener('pageshow',e=>{if(e.persisted){saved.clear();for(const id of JSON.parse(localStorage.hipofaves||'[]'))saved.add(id);draw()}})
 const params=new URLSearchParams(location.search)
 if(params.has('image')&&sessionStorage.hipoPhoto){
 const url=sessionStorage.hipoPhoto
 reset(false)
 await match(await fetch(url).then(r=>r.blob()))
 }
 else if(params.has('q')){input.value=params.get('q');search()}
 else if(params.has('saved'))ui('saved').click()
 else if(params.has('qc'))ui('onlyQC').click()
 else if(params.has('cat')){
 const target=$$('[data-cat]').find(b=>b.dataset.cat===params.get('cat'))
 if(target)target.click();else reset(false)
 }
 else if(params.has('all'))ui('catalog').click()
 else reset(false)
 ready=true
 const order=params.get('sort'),limit=Number(params.get('limit'))
 if(['low','high','default'].includes(order))sort.value=order
 if(Number.isInteger(limit)&&limit>16)count=Math.min(limit,rows.length)
 if(order||limit)draw()
}
start().catch(e=>{console.error(e);note.textContent=t('Catalog unavailable. Please reload the page.')})
