import {latest} from './latest.js'
import {selectedCurrency,priceLabel} from './catalog'
import {loadCatalog} from './local-catalog.js'
import dictionaries from 'virtual:sg-interface'
import langs from './languages.json'
const $=id=>document.getElementById(id)
const lang=$('language'),money=$('currency')
const defaultLanguage='en'
function preferredLanguage(){
 try{
  const saved=localStorage.getItem('sg-language')
  if(saved&&Object.hasOwn(langs,saved))return saved
 }catch{}
 return defaultLanguage
}
let locale=defaultLanguage,currency=selectedCurrency(),dict={},names={},version=0
const original=new WeakMap(),attrs=new WeakMap()
const pageTitle=document.title
const embedded=new WeakMap()
let variants={}
const aliases={'Find products':'Search','Search category':'Category','Sort':'Sort by','Browse by category':'All categories','Reference photo':'Your search image','language':'Languages','currency':'Currencies','QC photos':'QC Photos','Image search':'Search by image ↗','Categories':'All categories','Categories ↓':'All categories','How to buy':'Buying Guide','Buying guide':'Buying Guide','Browse by Category':'All categories','All products':'All categories','Sign up':'Register on Sugargoo','Hoodies':'Hoodies & sweaters','Pants':'Pants & shorts','Sets':'Short sets','All':'All categories','All finds':'All categories','Spreadsheet Finder':'Finding products','About the Spreadsheet':'FAQ','Search':'Search products','Other finds':'Other','Weidian item':'Weidian item ID','Choose photo':'Choose a photo','Find a similar product':'Search products','Image Search':'Search by image ↗','No saved photos. Check the source listing for updates.':'Check public QC','Saved warehouse photos':'Warehouse QC photos','Price ↑':'Price: low to high','Price ↓':'Price: high to low'}
function t(s){
 if(locale==='en')return s
 const key=s.trim(),v=Object.hasOwn(dict,key)?dict[key]:dict[aliases[key]]
 if(key.startsWith('Warehouse check via '))return dict['Warehouse check']+' · '+key.slice(20)
 if(/^QC (?:· #)?\d+$/.test(key))return key.replace('QC',dict['QC photos'])
 if(v)return s.replace(key,()=>key.endsWith('↗')?v:v.replace(/\s*↗$/,''))
 const found=key.match(/^Showing the (\d+) closest matches\.$/)
 if(found)return dict['Showing the [V0] closest matches.'].replace('[V0]',found[1])
 const photo=key.match(/^(?:Product photo|Photo) (\d+)$/)
 if(photo)return dict['Show product photo [V0]'].replace('[V0]',photo[1])
 const m=key.match(/^([\d,]+) products$/)
 if(m)return (dict['[V0] products']||'[V0] products').replace('[V0]',m[1])
 if(key.includes(' · '))return key.split(' · ').map(x=>t(x)).join(' · ')
 if(key.endsWith(' →'))return t(key.slice(0,-2))+' →'
 return s
}
function draw(){
 document.documentElement.lang=locale
 for(const [el,value] of [[lang,locale],[money,currency]]){
 el.querySelector('summary span').textContent=value.split('-')[0].toUpperCase()
 el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choice===value)))
 }
 const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
 while(walk.nextNode()){
  const n=walk.currentNode,p=n.parentElement
  if(!n.data.trim()||p.closest('script,style,.prefs,[data-option],[data-unit],[data-price],[data-name],code,[translate=no]'))continue
  let prior=original.get(n)
  const src=prior?.last===n.data?prior.src:n.data
  const last=t(src);original.set(n,{src,last});if(n.data!==last)n.data=last
 }
 document.querySelectorAll('[aria-label],[title],img[alt]').forEach(el=>{
  if(el.closest('[data-choice],[data-option],[translate=no]:not(.prefs)'))return
  const a=attrs.get(el)||{}
  for(const key of ['aria-label','title','alt']){
   if(!el.hasAttribute(key))continue
   a[key]??=el.getAttribute(key)
   const value=t(a[key])
   if(el.getAttribute(key)!==value)el.setAttribute(key,value)
  }
  attrs.set(el,a)
 })
 drawNames()
 drawOptions()
 document.querySelectorAll('[data-price]').forEach(e=>{
 const id=e.closest('a')?.querySelector('[data-item]')?.dataset.item||document.querySelector('h1[data-item]')?.dataset.item
 const label=t(priceLabel(latest(id,e.dataset.price),currency))
 if(e.textContent!==label)e.textContent=label
 })
 document.querySelectorAll('[data-unit]').forEach(e=>{if(e.textContent!==currency)e.textContent=currency})
 updateSearchHint()
}
function updateSearchHint(){
 const input=document.querySelector('input[type=search]')
 if(input)input.placeholder=locale==='en'?(innerWidth<=600?'Name, link or ID':'Search products, paste a link or enter an ID'):(innerWidth<=600?t('Search'):t('Product name or Weidian ID'))
}
function drawNames(){
 document.querySelectorAll('[data-name]').forEach(e=>{
 const name=e.dataset.name,id=e.dataset.item
 if(e.dataset.titles&&!embedded.has(e))embedded.set(e,JSON.parse(e.dataset.titles))
 const next=locale==='en'?name:(embedded.get(e)?.[locale]||names[id]||name)
 const image=e.parentElement.querySelector('img')
 if(image&&image.alt!==next)image.alt=next
 if(e.textContent!==next)e.textContent=next
 })
 const title=document.querySelector('h1')
 if(title)document.title=locale==='en'?pageTitle:title.textContent+(title.hasAttribute('data-name')?' | Sugargoo':'')
}
function drawOptions(){
 for(const button of document.querySelectorAll('[data-option]')){
  const raw=button.dataset.option
  const value=locale==='en'?raw:(Object.hasOwn(variants,raw)?variants[raw]:t(raw))
  const image=button.querySelector('img')
  if(image)image.alt=value
  else if(button.textContent!==value)button.textContent=value
  button.title=value
  button.setAttribute('aria-label',value)
 }
}
function setLanguage(k,remember=false){
 const token=++version
 if(!Object.hasOwn(langs,k))k='en'
 locale=k
 dict=dictionaries[k]||{}
 names={};variants={}
 if(remember)try{localStorage.setItem('sg-language',k)}catch{}
 draw()
 if(k==='en')return
 if($('options')){
  loadCatalog(k,'variants').then(data=>{
   if(token!==version)return
   variants=data
   drawOptions()
  })
 }
 if(document.querySelector("[data-name]:not([data-titles])")||!$("options")){
  loadCatalog(k).then(data=>{
   if(token!==version)return
   names=data
   drawNames()
  })
 }
}
for(const el of [lang,money]){
 el.addEventListener('toggle',()=>{if(el.open){(el===lang?money:lang).open=false;const b=el.querySelector('[aria-pressed=true]');if(b)b.parentElement.scrollTop=b.offsetTop-55}})
 el.querySelectorAll('button').forEach(b=>b.onclick=()=>{
 el.open=false
 if(el===lang)setLanguage(b.dataset.choice,true)
 else{currency=b.dataset.choice;try{localStorage.setItem('sugargoo-browse-currency',currency)}catch{}draw()}
 })
}
document.addEventListener('click',e=>document.querySelectorAll('.picker[open],.partners[open]').forEach(d=>{if(!d.contains(e.target))d.open=false}))
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.picker,.partners').forEach(d=>d.open=false)})
matchMedia('(max-width:600px)').addEventListener('change',updateSearchHint)
setLanguage(preferredLanguage())
const observer=new MutationObserver(()=>{observer.disconnect();draw();watch()})
function watch(){observer.observe(document.querySelector("main"),{subtree:true,childList:true})}
watch()
window.addEventListener('pageshow',e=>{if(e.persisted){currency=selectedCurrency();setLanguage(preferredLanguage())}})
window.addEventListener('sg-price',draw)
