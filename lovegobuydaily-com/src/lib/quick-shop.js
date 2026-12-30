import {subscribeLocale} from './locale-state.js'
let localizedName
subscribeLocale(({dictionary})=>{
 localizedName = dictionary.productTitles ? item=>dictionary.productTitles[item.id] || item.name : undefined
})
import {catalog} from './browser.js'
import {selectProducts,productPath,buy} from './shared.js'
import {qcId} from './qc-id.js'

const modal=document.querySelector('#quick-shop')
const pick=s=>modal.querySelector(s)
const form=pick('form'),input=form.elements.q,tools=pick('.qs-tools'),link=pick('#qs-link')
const note=pick('[data-link-note]'),converted=pick('[data-converted]'),track=pick('[data-track]')
const suggestions=pick('.qs-suggestions'),matches=pick('.qs-suggestions div')
let original,selected,delay,restoring=false
function deselect(){selected?.classList.remove('qs-selected');selected=null}
function suggest(){
 deselect()
 clearTimeout(delay)
 suggestions.hidden=true
 matches.replaceChildren()
 const query=input.value.trim()
 if(!query)return
 delay=setTimeout(async()=>{
  try{
   const {items}=await catalog()
   if(query!==input.value.trim()||!modal.open||!tools.hidden)return
   const results=selectProducts(items,{query,localizedName,sort:'popular'}).slice(0,4)
   for(const item of results){
    const a=document.createElement('a'),img=document.createElement('img'),name=document.createElement('span'),code=document.createElement('small')
    img.alt='';img.src=item.fallback||item.image;img.onerror=()=>img.remove()
    name.dataset.productName=item.category;name.dataset.titleId=item.id;name.textContent=item.name
    code.textContent='#'+item.id
    a.href=productPath(item.id);a.append(img,name,code);matches.append(a)
   }
   suggestions.hidden=!results.length
  }catch{/* The full catalog form stays usable. */}
 },140)
}
function open(field){
 if(restoring||modal.open)return
 original=field;input.value=field.value;modal.showModal();modal.scrollTop=0
 input.focus({preventScroll:true});input.select();suggest()
}
document.querySelectorAll('[data-search-hints]').forEach(field=>{
 field.setAttribute('aria-haspopup','dialog')
 field.addEventListener('focus',()=>open(field))
 field.addEventListener('click',()=>open(field))
})
function close(){
 restoring=true
 modal.close()
 restoring=false
}
modal.addEventListener('cancel',e=>{e.preventDefault();close()})
modal.addEventListener('close',()=>{
 deselect();tools.hidden=true;link.value='';updateLink()
 if(!pick('#image-query').hidden)pick('#image-reset').click()
 pick('#image-status').textContent=''
})
pick('[data-close]').onclick=close
modal.addEventListener('click',e=>{if(e.target===modal)close()})
pick('[data-camera]').onclick=()=>pick('#image-file').click()
input.addEventListener('input',()=>{tools.hidden=true;suggest()})
import {isOutfitQuery} from '../data/outfits.js'
form.onsubmit=e=>{
 e.preventDefault()
 if(isOutfitQuery(input.value)){location.assign('/outfits/');return}
 if(selected){selected.click();return}
 if(!input.value.trim()){const hadValue=original.value.trim();original.value='';close();if(hadValue&&!original.form.hasAttribute('data-home-search'))original.form.requestSubmit();return}
 const text=input.value.trim()
 if(/^(?=.*[a-z])(?=.*\d{6})[a-z0-9-]{10,40}$/i.test(text)){openTools(text);return}
 if(/^https?:\/\//i.test(text)&&!qcId(text)){openTools(text);return}
 original.value=qcId(text)||text
 close()
 original.form.requestSubmit()
}
modal.addEventListener('pointermove',()=>{if(selected)deselect()})
modal.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();close();return}
 if(e.target!==input||e.isComposing)return
 if(e.key==='Enter'&&selected){e.preventDefault();selected.click();return}
 if(!['ArrowUp','ArrowDown'].includes(e.key))return
 const links=[...modal.querySelectorAll('.qs-suggestions a,.qs-terms a,.qs-grid a,.qs-shortcuts a,.qs-shortcuts button')].filter(a=>a.getClientRects().length)
 const delta=e.key==='ArrowDown'?1:-1
 const next=selected?(links.indexOf(selected)+delta+links.length)%links.length:delta>0?0:links.length-1
 deselect();selected=links[next];selected?.classList.add('qs-selected');selected?.scrollIntoView({block:'nearest'})
 e.preventDefault()
})
function updateLink(){
 const value=link.value.trim()
 converted.hidden=true;converted.removeAttribute('href');converted.textContent=''
 track.hidden=!/^(?=.*[0-9])[a-z0-9-]{8,40}$/i.test(value)
 pick('[data-convert]').hidden=!track.hidden&&!qcId(value)
 if(!track.hidden)track.href='https://t.17track.net/en#nums='+encodeURIComponent(value)
 else track.removeAttribute('href')
 note.textContent=''
}
async function convert(){
 updateLink()
 const id=qcId(link.value)
 if(id){
   const data=await catalog().catch(()=>null)
   if(id!==qcId(link.value))return
   if(!data){note.textContent='The catalog could not load. Select Search to retry.';return}
   if(!data.items.some(item=>item.id===id)){if(!track.hidden){track.focus();return}note.textContent='No products found. Try another search or category.';return}
   converted.href=buy(id);converted.textContent=converted.href;converted.hidden=false;return}
 if(!track.hidden){track.focus();return}
 note.textContent='Use a Weidian link, a Weidian ID or a LoveGoBuy Weidian link.'
}
function openTools(value=''){
 clearTimeout(delay);suggestions.hidden=true;tools.hidden=false;deselect();link.value=value;updateLink()
 link.focus();tools.scrollIntoView({block:'nearest'})
 if(qcId(value))convert()
}
pick('[data-tools]').onclick=()=>openTools(input.value.trim())
pick('[data-paste]').onclick=async()=>{
 openTools()
 try{const text=await navigator.clipboard.readText();if(modal.open&&!link.value)openTools(text.trim().slice(0,2048))}
 catch{note.textContent='Paste the link or number into the field above.'}
}
link.oninput=updateLink
link.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();convert()}}
pick('[data-convert]').onclick=convert
window.addEventListener('pageshow',e=>{if(e.persisted&&modal.open)close()})

// The landing form still works without JavaScript.
const home=document.querySelector('[data-home-search]')
if(home){
 const field=home.elements.q
 home.addEventListener('submit',event=>{
  if(!field.value.trim()){event.preventDefault();open(field)}
 })
 home.querySelector('a').addEventListener('click',event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
  event.preventDefault()
  open(field)
  pick('#image-file').click()
 })
 home.addEventListener('click',event=>{
  if(event.target===home||event.target.closest('svg')?.parentElement===home)open(field)
 })
}
