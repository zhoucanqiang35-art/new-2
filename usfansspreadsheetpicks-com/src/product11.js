import {specs} from './spec'
import agents from './agentLinks'
const root=document.querySelector('.product11'),id=root.dataset.id
const find=s=>root.querySelector(s)
const film=find('.film11'),tiles=find('.tiles11'),hero=find('.hero11 img'),styles=find('.style11'),sizes=find('.size11')
const [prev,next]=root.querySelectorAll('.carousel11>button')
const original=[...film.children].map(b=>({url:b.firstElementChild.src,qc:b.dataset.qc==='1'}))
let gallery=original,active=hero.src,options=[],bad=new Set()
function sync(url){
 active=url
 const i=gallery.findIndex(entry=>entry.url===url)
 if(hero.src!==url)hero.src=url
 hero.hidden=false
 for(const area of [film,tiles,styles])for(const b of area.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.querySelector('img').src===url))
 find('.counter11').textContent=(i+1)+' / '+gallery.length
 const btn=film.children[i]
 if(btn)film.scrollLeft=btn.offsetLeft-(film.clientWidth-btn.clientWidth)/2
 prev.disabled=next.disabled=gallery.length<2
}
function pic(item,i,area){
 const button=document.createElement('button'),image=new Image()
 image.referrerPolicy='no-referrer'
 image.alt=item.label||(item.qc?'Warehouse QC ':'Seller photo ')+(i+1)
 if(area===tiles)image.loading='lazy'
 image.onerror=()=>remove(item.url)
 image.src=item.url
 button.append(image)
 button.onclick=()=>{
  if(area===styles&&!gallery.some(g=>g.url===item.url)){
    gallery=[...base.filter(g=>!bad.has(g.url)),item]
    draw(item.url)
  }else sync(item.url)
  if(area===tiles)find('.box11').scrollIntoView({block:'center',behavior:'smooth'})
 }
 return button
}
function unique(list){const seen=new Set();return list.filter(x=>x.url&&!bad.has(x.url)&&!seen.has(x.url)&&seen.add(x.url))}
let base=original
function draw(url){
 gallery=unique(gallery)
 film.replaceChildren(...gallery.map((x,i)=>pic(x,i,film)))
 tiles.replaceChildren(...gallery.map((x,i)=>pic(x,i,tiles)))
 const available=unique(options)
 if(available.length)styles.replaceChildren(...available.map((x,i)=>pic(x,i,styles)))
 else if(styles.querySelector('button'))styles.replaceChildren(styleFallback.cloneNode(true))
 if(gallery.length)sync(gallery.some(x=>x.url===url)?url:gallery[0].url)
 else{hero.hidden=true;find('.counter11').textContent='Photo unavailable';prev.disabled=next.disabled=true}
}
const styleFallback=styles.firstElementChild.cloneNode(true)
function remove(url){
 if(bad.has(url))return
 bad.add(url)
 if(!gallery.some(g=>!bad.has(g.url)))gallery=unique([...original,...options])
 draw(active)
}
hero.onerror=()=>remove(hero.src)
draw(active)
function move(dir){
 if(!gallery.length)return
 const i=gallery.findIndex(x=>x.url===active)
 sync(gallery[(i+dir+gallery.length)%gallery.length].url)
}
prev.onclick=()=>move(-1)
next.onclick=()=>move(1)
find('.left11').onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}}
let start
hero.ontouchstart=e=>start=e.touches[0]
hero.ontouchend=e=>{
 if(!start)return
 const dx=start.clientX-e.changedTouches[0].clientX
 if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(start.clientY-e.changedTouches[0].clientY))move(dx>0?1:-1)
 start=null
}
sizes.onclick=e=>{const pressed=e.target.closest('button');if(pressed)for(const b of sizes.children)b.setAttribute('aria-pressed',String(b===pressed))}
function safe(raw){
 if(typeof raw!=='string'||!raw.trim())return ''
 try{
 const u=new URL(raw,'https://findspreadsheet.com')
 return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&['si.geilicdn.com','img.geilicdn.com','findspreadsheet.com','www.findspreadsheet.com'].includes(u.hostname)?u.href:''
 }catch{return ''}
}
async function load(){
 const local=await fetch('/api/item?id='+id,{signal:AbortSignal.timeout(10500)}).catch(()=>null)
 const r=local?.ok?local:await fetch('https://findspreadsheet.com/api/Goods/getSkuData?weidian_id='+id,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(14000)})
 if(!r.ok)return
 const data=await r.json()
 if(String(data.weidian_id)!==id)return
 const sku=specs(data,id)
 if(sku?.sizes.length)sizes.replaceChildren(...sku.sizes.map(text=>{const b=document.createElement('button');b.textContent=text;b.setAttribute('aria-pressed','false');return b}))
 for(const group of data.specifications?.attrs||[])for(const v of group.attr_values||[]){
 const url=safe(v.img)
 if(url)options.push({url,label:String(v.attr_value||'').slice(0,90)})
 }
 const live=(data.images||[]).map(raw=>({url:safe(raw)})).filter(x=>x.url)
 base=unique([...live,...(live.length?original.slice(1):original)])
 if(!base.length)base=unique([...original,...options])
 const current=gallery.find(x=>x.url===active)
 if(current&&current.url!==original[0].url&&!base.some(x=>x.url===current.url))base.push(current)
 gallery=base
 draw(current?.url)
}
load().catch(()=>{})
const panel=find('#agentPanel'), trigger=find('#agents11')
for(const [name,template,logo] of agents){
 const a=document.createElement('a'),img=document.createElement('img')
 a.href=template.replace('{productId}',id)
 a.target='_blank';a.rel='noopener sponsored'
 img.src=logo;img.width=22;img.height=22;img.alt=''
 a.append(img,name)
 find('.agentGrid11').append(a)
}
function showAgents(open){
 panel.hidden=!open
 trigger.setAttribute('aria-expanded',String(open))
 if(!open)return
 const b=trigger.getBoundingClientRect()
 panel.classList.toggle('above',innerHeight-b.bottom<panel.offsetHeight+12&&b.top>innerHeight-b.bottom)
 panel.style.left=Math.min(0,innerWidth-12-panel.offsetWidth-b.left)+'px'
}
trigger.onclick=()=>showAgents(panel.hidden)
document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!trigger.parentElement.contains(e.target))showAgents(false)})
trigger.parentElement.addEventListener('focusout',e=>{if(e.relatedTarget&&!trigger.parentElement.contains(e.relatedTarget))showAgents(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){showAgents(false);trigger.focus()}})
window.addEventListener('resize',()=>{if(!panel.hidden)showAgents(true)})
const copy=find('#copy11')
copy.onclick=async()=>{
 const url=location.origin+location.pathname
 try{await navigator.clipboard.writeText(url);copy.textContent='Copied';setTimeout(()=>copy.textContent='Copy product link',1600)}
 catch{prompt(copy.textContent,url)}
}
