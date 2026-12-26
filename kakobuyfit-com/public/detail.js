import {variantLabels} from './variants.js'
const termsReady=fetch('/style-terms.json').then(r=>r.json()).catch(()=>null)
const $=id=>document.getElementById(id),id=document.querySelector('.product').dataset.item
const rail=$('thumbs'),pic=$('mainPic'),buttons=[...rail.children]
let index=0
function select(i){
 index=(i+buttons.length)%buttons.length
 delete pic.dataset.fallback;pic.classList.remove('missing')
 pic.src=buttons[index].firstElementChild.src
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===index))
 const box=rail.getBoundingClientRect(),thumb=buttons[index].getBoundingClientRect()
 rail.scrollBy({left:thumb.left-box.left+(thumb.width-box.width)/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 $('counter').textContent=(index+1)+' / '+buttons.length
}
buttons.forEach((b,i)=>b.onclick=()=>select(i))
$('prev').onclick=()=>select(index-1)
$('next').onclick=()=>select(index+1)
let start
pic.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null}
pic.ontouchcancel=()=>{start=null}
pic.ontouchend=e=>{
 if(!start)return
 const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
 start=null
 if(Math.abs(dx)>Math.max(50,Math.abs(dy)*1.25))select(index+(pic.matches(':dir(rtl)')?1:-1)*Math.sign(dx))
}
function zoom(url){$('large').querySelector('img').src=url;$('large').showModal()}
$('zoom').onclick=()=>zoom(pic.src)
for(const a of document.querySelectorAll('.photos a'))a.onclick=e=>{e.preventDefault();zoom(a.href)}
for(const dlg of [$('large'),$('agents')]){
 dlg.firstElementChild.onclick=()=>dlg.close()
 dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
}
$('copy').onclick=async e=>{
 const b=e.currentTarget,t=b.textContent
 if(b.disabled)return
 b.disabled=true
 try{await navigator.clipboard.writeText($('wd').href);b.textContent='✓ '+t}catch{prompt(t,$('wd').href)}finally{setTimeout(()=>{b.textContent=t;b.disabled=false},1800)}
}
$('others').onclick=async()=>{
 if($('others').disabled)return
 $('others').disabled=true
 try{
 const list=$('agents').lastElementChild
 if(!list.children.length){
 const agents=await (await fetch('/agents.json')).json()
 for(const a of agents){
 const link=document.createElement('a'),img=new Image()
 img.src=a.logo;img.alt='';link.href=a.template.replaceAll('{productId}',id)
 link.target='_blank';link.rel='noopener sponsored nofollow';link.append(img,a.name);list.append(link)
 }
 }
 $('agents').showModal()
 }finally{$('others').disabled=false}
}
let sizeHeading
const sizeButtons=[]
function group(name,options,forSize=false){
 const heading=document.createElement('h3'),label=document.createElement('span'),out=document.createElement('small'),row=document.createElement('div')
 label.textContent=name;heading.append(label,out);row.className='choices'
 for(const [original,url] of options){
 if(/whatsapp|https?:|wechat|telegram|yupoo/i.test(original)&&!url)continue
 const value=variant.text(original)
 const accessible=name+' · '+value
 const b=document.createElement('button');b.title=value;b.setAttribute('aria-label',accessible);b.setAttribute('aria-pressed','false')
 if(url){
 const img=new Image();img.alt=value;img.src=url;img.loading='lazy';b.append(img);img.onerror=()=>b.textContent=value
 }else b.textContent=value
 b.onclick=()=>{
 for(const el of row.children)el.setAttribute('aria-pressed',el===b)
 out.textContent=' · '+value
 if(lang!=='en'&&value!==original){
 const source=document.createElement('details'),summary=document.createElement('summary'),raw=document.createElement('bdi')
 source.className='variantSource';summary.textContent=variant.label('Original');raw.textContent=original;raw.lang='en'
 source.append(summary,raw);out.append(source)
 }
 if(url){
 const i=buttons.findIndex(el=>el.firstElementChild.src===new URL(url,location.href).href)
 if(i>=0)select(i)
 else {pic.src=url;delete pic.dataset.fallback;pic.classList.remove('missing');buttons.forEach(el=>el.setAttribute('aria-pressed','false'));$('counter').textContent=value}
 }
 }
 if(forSize){sizeHeading=heading;sizeButtons.push({b,original})}
 row.append(b)
 }
 if(row.children.length)$('options').append(heading,row)
}
const [,terms]=await Promise.all([window.fitReady,termsReady])
const variant=terms?variantLabels(lang,dictionary,terms):{text:x=>x,group:k=>tr(/size/i.test(k)?'Size':'Style'),label:tr}
const groups=await fetch('/options/'+Number(id)%128+'.json').then(r=>r.json()).then(chunk=>chunk[id]||[]).catch(()=>[])
if(!groups.some(([k,opts])=>opts.some(o=>o[1]))&&buttons.length>1)group('Product photos',buttons.map((el,i)=>[String(i+1),el.firstElementChild.src]))
const sizeGroup=groups.find(([k])=>/^size$/i.test(k))||groups.find(([k])=>/size/i.test(k))
for(const [k,opts] of groups)group(variant.group(k),opts,opts===sizeGroup?.[1])
if(!groups.some(([k])=>/size/i.test(k))){
 const a=document.createElement('a');a.href=document.querySelector('.purchase .btn').href;a.textContent='Check options on KakoBuy';a.rel='sponsored nofollow';$('options').append(a)
}

const {addSizeGuide}=await import('./fit-size.js')
addSizeGuide(document.querySelector('.purchase .badge').pathname.split('/')[1],sizeButtons,sizeHeading)
