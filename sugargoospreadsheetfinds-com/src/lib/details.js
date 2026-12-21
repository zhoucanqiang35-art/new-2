import {checkPrice} from './latest.js'
import {normalizeSeller} from './seller-options'
const $=s=>document.getElementById(s),state=$('status'),id=state.dataset.id,hero=$('heroPhoto'),thumbs=$('thumbs'),copy=$('copyLink'),qc=$('qc')
let current=0
function choose(i){
 const list=Array.from(thumbs.children);if(!list.length)return;$('count').hidden=false
 current=(i+list.length)%list.length
 const b=list[current]
 hero.href=hero.firstElementChild.src=b.dataset.picture
 list.forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
 thumbs.scrollLeft=b.offsetLeft-(thumbs.clientWidth-b.offsetWidth)/2
 $('count').textContent=current+1+' / '+list.length
}
thumbs.onclick=e=>{let b=e.target.closest('button');if(b)choose([...thumbs.children].indexOf(b))}
$('backPhoto').onclick=()=>choose(current-1)
$('nextPhoto').onclick=()=>choose(current+1)
function arrows(){for(let k of ['backPhoto','nextPhoto'])$(k).disabled=thumbs.children.length<2}
arrows()
copy.onclick=async()=>{
 try{await navigator.clipboard.writeText(copy.dataset.seller);$('message').textContent='Weidian link copied.'}
 catch{let input=document.createElement('input');input.readOnly=true;input.value=copy.dataset.seller;$('message').replaceChildren(input);input.select()}
}
function render(groups){
 const holder=$('options')
 for(const group of groups||[]){
 if(!group.values?.length)continue
 const title=document.createElement('strong'),row=document.createElement('div')
 title.textContent=/size|尺码|尺寸|碼/i.test(group.name)?'Size':/quantity|数量/i.test(group.name)?'Quantity':/gift box|礼盒/i.test(group.name)?'Gift box':'Style'
 title.dataset.source=group.name
 holder.append(title,row)
 for(const opt of group.values){
 const b=document.createElement('button');b.dataset.option=opt.name;b.title=opt.name;b.setAttribute('aria-label',opt.name);b.setAttribute('aria-pressed','false')
 if(opt.image&&/^https:\/\//.test(opt.image)){
 const img=new Image();img.referrerPolicy='no-referrer';img.alt=opt.name;img.onerror=()=>b.textContent=b.title;img.src=opt.image;b.append(img)
 }else b.textContent=opt.name
 b.onclick=()=>{
 for(const v of row.children)v.setAttribute('aria-pressed',String(b===v))
 if(!b.querySelector('img'))return
 let i=[...thumbs.children].findIndex(x=>x.dataset.picture===opt.image)
 if(i<0){let thumb=document.createElement('button');thumb.dataset.picture=opt.image;thumb.append(b.firstChild.cloneNode());thumbs.append(thumb);arrows();i=thumbs.children.length-1}
 choose(i)
 }
 row.append(b)
 }
 }
}
async function options(){
 const k=id.slice(0,4)
 const file=['7857789312','7871821866','7869128363'].includes(id)?'examples':id==='7869128383'?'items/'+id:['7869','7870','7872','7873'].includes(k)?k:null
 if(file)try{let data=(await (await fetch('/seller-options/'+file+'.json')).json())[id];if(data?.groups?.length){render(data.groups);return}}catch{}
 try{const r=await fetch('https://findspreadsheet.com/api/Goods/getSkuData?weidian_id='+id,{signal:AbortSignal.timeout(7000)});if(r.ok)render(normalizeSeller(await r.json(),id).groups)}catch{}
}
options()
checkPrice(id)
if(import.meta.env.PUBLIC_LIVE_API==='true')fetch('/api/qc?id='+id).then(r=>r.json()).then(data=>{
 if(data.images?.length){qc.replaceChildren(...data.images.map(url=>{const a=document.createElement('a'),img=new Image();a.href=img.src=url;img.alt='Warehouse check';a.append(img);return a}));state.hidden=true}
}).catch(()=>{})
function skipBroken(img){
 const button=img.closest('#thumbs button')
 if(button){
 const prior=thumbs.children[current]
 button.remove()
 if(!thumbs.children.length){
 $('count').hidden=true;hero.firstElementChild.src='/unverified.svg';hero.href=$('copyLink').dataset.seller
 }else if(prior===button)choose(0)
 else{current=Math.max(0,[...thumbs.children].indexOf(prior));$('count').textContent=current+1+' / '+thumbs.children.length}
 arrows()
 }else if(img.closest('.photoGrid'))img.closest('a')?.remove()
}
document.querySelector('.itemPage').addEventListener('error',e=>{if(e.target instanceof HTMLImageElement)skipBroken(e.target)},true)
document.querySelectorAll('#thumbs img,.photoGrid img').forEach(img=>{if(img.complete&&!img.naturalWidth)skipBroken(img)})
for(const img of document.querySelectorAll('.related img')){
 const fallback=()=>{if(!img.src.endsWith('/unverified.svg'))img.src='/unverified.svg'}
 img.onerror=fallback
 if(img.complete&&!img.naturalWidth)fallback()
}
