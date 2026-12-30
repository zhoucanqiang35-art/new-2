import {subscribeLocale} from './locale-state.js'
import {translateCopy} from './locales.js'
import {catalog} from './browser.js'
import {buy} from './shared.js'
import {qcId} from './qc-id.js'

const form=document.querySelector('#diy-order')
const product=document.querySelector('#item-link')
const quick=document.querySelector('#quick-buy'),status=document.querySelector('#link-status')
const {titleText,specs,notes,unit,qty,freight}=form.elements
const preview=form.querySelector('img'),file=form.querySelector('[type=file]')
const found=form.querySelector('[data-found]'),feedback=form.querySelector('[data-copy-note]')
const total=form.querySelector('output'),copy=form.querySelector('[readonly]')
let request=0,imageUrl='',matched=false
let currentItem,dict={}
const localName=item=>dict.productTitles?.[item.id] || item.name
subscribeLocale(({dictionary})=>{
 const auto=currentItem&&titleText.value===localName(currentItem)
 dict=dictionary
 if(auto)titleText.value=localName(currentItem)
 copy.hidden=true
})
function calc(){
 feedback.textContent='';copy.hidden=true
 const ready=unit.validity.valid&&qty.validity.valid
 const items=Math.round(unit.valueAsNumber*100)*qty.valueAsNumber
 form.querySelector('[data-subtotal]').textContent=ready?'¥'+(items/100).toFixed(2):'—'
 form.querySelector('[data-freight-hint]').hidden=!ready||freight.value!==''
 const cents=items+Math.round(freight.valueAsNumber*100)+500
 total.value=ready&&freight.validity.valid?'¥'+(cents/100).toFixed(2):'—'
}
form.addEventListener('input',calc)
function clearPreview(){
 if(imageUrl)URL.revokeObjectURL(imageUrl)
 imageUrl='';preview.hidden=true;preview.removeAttribute('src')
}
function resetMatch(){
 request++;currentItem=null;product.setCustomValidity('');found.textContent=''
 if(matched){titleText.value='';unit.value='';matched=false;calc()}
 feedback.textContent='';copy.hidden=true
 if(!imageUrl)clearPreview()
}
product.addEventListener('input',resetMatch)
function productURL(){
 const value=product.value.trim(),id=qcId(value)
 if(id)return 'https://weidian.com/item.html?itemID='+id
 try{
  const url=new URL(value)
  if(/^https?:$/.test(url.protocol)&&!url.username&&!url.password)return url.href
 }catch{}
 return ''
}
async function lookup(){
 const id=qcId(product.value),version=++request
 if(!id){
  found.textContent=productURL()?'Fill in the product details manually for this seller.':'Enter a valid product URL or Weidian ID.'
  return
 }
 found.textContent='Looking up this item…'
 try{
  const {items}=await catalog()
  if(version!==request)return
  const item=items.find(i=>i.id===id)
  if(!item){found.textContent='Item not in this catalog. Enter the details manually.';return}
  matched=true;currentItem=item;titleText.value=localName(item);unit.value=item.price;calc()
  if(!imageUrl){preview.src=item.fallback||item.image;preview.hidden=false}
  found.textContent='Saved catalog price. Checking Findspreadsheet…'
  const res=await fetch('/api/prices/?ids='+id,{cache:'no-store'})
  const price=(await res.json()).prices[id]?.cny
  if(version!==request)return
  if(!price)throw Error()
  if(unit.valueAsNumber!==item.price){found.textContent='Your edited unit price is retained.';return}
  unit.value=price;calc();found.textContent='Price checked on Findspreadsheet. Confirm your selected option.'
 }catch{if(version===request)found.textContent=matched?'Saved price only. Confirm it on the seller page.':'Lookup unavailable. Enter the details manually.'}
}
form.querySelector('[data-lookup]').onclick=lookup

preview.onerror=()=>{preview.hidden=true}
file.onchange=()=>{
 const f=file.files[0]
 if(!f)return
 clearPreview()
 if(!['image/jpeg','image/webp','image/png'].includes(f.type)||f.size>20971520){file.value='';found.textContent='Use a JPG, PNG or WebP image under 20 MB.';return}
 imageUrl=URL.createObjectURL(f);preview.src=imageUrl;preview.hidden=false
}
form.onsubmit=async e=>{
 e.preventDefault()
 const url=productURL()
 if(!url){product.setCustomValidity(translateCopy('Enter a valid product URL or Weidian ID.',dict));product.reportValidity();return}
 calc()
 copy.value=[['Product link',url],['Product name',titleText.value],['Specifications',specs.value],['Notes',notes.value],['Unit price (CNY)',unit.value],['Quantity',qty.value],['Domestic shipping (CNY)',freight.value],['Service fee (CNY)','5.00'],['Estimated total (CNY)',total.value]].map(([k,v])=>translateCopy(k,dict)+': '+v).join('\n')
 try{await navigator.clipboard.writeText(copy.value);feedback.textContent='Order details copied. Paste each field on LoveGoBuy.'}
 catch{copy.hidden=false;copy.select();feedback.textContent='Select and copy the details below.'}
}

form.querySelector('[type=submit]').disabled=false


function prepareTarget(){
 const id=qcId(product.value)
 quick.elements.namedItem('id').value=id
 status.textContent=id?'Weidian · '+id:''
 return id
}
product.addEventListener('input',prepareTarget)
quick.addEventListener('submit',async e=>{
 e.preventDefault()
 const id=prepareTarget()
 if(!id){status.textContent='Use a Weidian link, a Weidian ID or a LoveGoBuy Weidian link.';product.focus();return}
 const data=await catalog().catch(()=>null)
 if(qcId(product.value)!==id)return
 if(!data){status.textContent='The catalog could not load. Select Search to retry.';return}
 if(!data.items.some(item=>item.id===id)){status.textContent='No products found. Try another search or category.';return}
 location.assign(buy(id))
})
window.addEventListener('pageshow',()=>{prepareTarget();calc()})
document.querySelector('.estimate').addEventListener('toggle',e=>{
 if(e.target.open&&qcId(product.value)&&!titleText.value&&!unit.value)lookup()
})
prepareTarget()
