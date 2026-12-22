import {watchPrices,repaintPrices} from './live.js'
const languages={en:'English','zh-CN':'简体中文',fr:'Français',de:'Deutsch',es:'Español',it:'Italiano',pt:'Português',nl:'Nederlands',pl:'Polski',ru:'Русский',ar:'العربية',ja:'日本語',ko:'한국어',tr:'Türkçe',vi:'Tiếng Việt',id:'Bahasa Indonesia',th:'ไทย',cs:'Čeština',sv:'Svenska',da:'Dansk',fi:'Suomi',el:'Ελληνικά'}
const rates={USD:1/7.26,CNY:1,EUR:.13675,GBP:.1139,AUD:.22282,BRL:.87271,CAD:.21456,CHF:.1264,CZK:3.3348,DKK:1.0221,HKD:1.1769,HUF:50.379,IDR:2737.88,ILS:.48954,INR:14.0155,ISK:18.7348,JPY:23.911,KRW:199.83,MXN:2.7861,MYR:.61735,NOK:1.4502,NZD:.27283,PHP:9.5495,PLN:.60331,RON:.73116,SEK:1.5238,SGD:.19342,THB:5.0959,TRY:7.565,ZAR:2.5832,AED:.55129,RUB:12.3555,UAH:6.7992,VND:3866}
const el=id=>document.getElementById(id)
let lang=localStorage.hipolang in languages?localStorage.hipolang:'en',money=localStorage.hipocurrency in rates?localStorage.hipocurrency:'USD',dict={},version=0
export const t=k=>Object.hasOwn(dict,k)?dict[k]:k
export const price=v=>new Intl.NumberFormat(lang,{style:'currency',currency:money,currencyDisplay:'narrowSymbol'}).format(money==='USD'?Number((Number(v)/7.26).toFixed(2)):Number(v)*rates[money])
const cache=new WeakMap()
function translate(node,attr){
 let original=cache.get(node)||{},value=attr?node.getAttribute(attr):node.nodeValue
 if(!value?.trim())return
 const key=attr||'text',prior=original[key],source=prior?.result===value?prior.source:value
 const result=source.replace(source.trim(),()=>t(source.trim()))
 original[key]={source,result};cache.set(node,original)
 if(result===value)return
 if(attr)node.setAttribute(attr,result);else node.nodeValue=result
}
let terms=new Map()
const productCache=new Map(),packs=new Map()
function loadLanguage(key){
 if(key==='en')return Promise.resolve({})
 if(!packs.has(key))packs.set(key,fetch('/lang/'+key+'.json').then(r=>{
  if(!r.ok)throw Error('locale')
  return r.json()
 }).catch(err=>{packs.delete(key);throw err}))
 return packs.get(key)
}
const categories={shoes:'Shoes',jackets:'Jackets','hoodies-sweaters':'Hoodies & Sweaters','t-shirts':'T-Shirts',jersey:'Jerseys','pants-shorts':'Pants & Shorts',ShortSets:'Matching Sets',headwear:'Headwear',accessories:'Accessories',electronics:'Electronics','other-stuff':'Other Finds'}
export function productName(raw,cat){
 const name=raw.replace(/Collectio$/,'Collection')
 if(lang==='en'||!terms.size)return name
 const key=cat+'|'+name
 if(productCache.has(key))return productCache.get(key)
 const brand=[]
 const base=name.replace(/New Balance|Stone Island|Air Jordan|Air Max|Air Force|Chrome Hearts|Palm Angels|The North Face|Golden Goose|Louis Vuitton|Off-White|Off White|White Mountaineering|On Running|Under Armour|Jordan Brand|Fear of God|[A-Za-z]+\d+[A-Za-z0-9-]*/gi,w=>{brand.push(w);return '§'+(brand.length-1)+'§'})
 const tokens=base.replace(/\b([a-z]+)-([a-z]+)\b/gi,(s,a,b)=>terms.has(s.toLowerCase())||a.length<2?s:a+' '+b).replace(/\bshose\b/gi,'shoes').replace(/\bteeshirt\b/gi,'T-shirt').replace(/\bshirtshorts?\b/gi,'shirt shorts').replace(/\bhoodiessweaters\b/gi,'hoodies sweaters').replace(/\bT[ -]?shirts?\b/gi,'T-shirt').replace(/\b(zip|short|wide|long|low|high|over|two|cable|letter|quick|full|graphic|lace|slim|straight|closed)-/gi,'$1 ').match(/§\d+§|[\p{L}\d]+(?:-[\p{L}\d]+)*|[^\s]/gu)||[]
 const out=[]
 for(let i=0;i<tokens.length;){
  let size=Math.min(6,tokens.length-i),value
  for(;size;size--){
   const word=tokens.slice(i,i+size).join(' ').toLowerCase()
   value=terms.get(word)||terms.get(word.replaceAll(' ','-'))
   if(value&&value.toLowerCase()!==word)break
  }
  out.push(size?value:tokens[i]);i+=size||1
 }
 let result=out.join(' ').replace(/§(\d+)§/g,(_,i)=>brand[i]).replace(/\s+([,.:;)\]])/g,'$1').replace(/([(\[])\s+/g,'$1')
 if(Object.hasOwn(dict,name)&&dict[name]!==name)result=dict[name]
 const same=str=>str.toLowerCase().replace(/[^\p{L}\d]/gu,'')
 if((name.match(/\d+/g)||[]).some(v=>!result.includes(v)))result=name
 if(same(name)===same(result)&&categories[cat])result=t(categories[cat])+' · '+name
 if(lang==='zh-CN'||lang==='ja')result=result.replace(/([\u3040-\u9fff]) +(?=[\u3040-\u9fff])/g,'$1')
 productCache.set(key,result)
 return result
}
export function choiceName(name){
 if(lang==='en'||!name||/^[0-9XSML. +\/-]+$/i.test(name))return name
 const exact=t(name)
 if(exact!==name)return exact
 return name.replace(/[a-zA-Z]+/g,w=>/^(black|blue|white|red|yellow|purple|green|orange|pink|navy|grey|gray|silver|gold|brown|beige|dark|light|khaki|cream|style|color|size|leather|men|women|short|long)$/i.test(w)?terms.get(w.toLowerCase())||w:w)
}
function products(){
 for(const n of document.querySelectorAll('[data-product]')){
  const name=productName(n.dataset.product,n.dataset.category)
  n.textContent=name;n.dir='auto'
  const pic=n.closest('a')?.querySelector('img')||((n.tagName==='H1')?el('mainpic'):null)
  if(pic)pic.alt=name
 }
 const main=document.querySelector('.productpage')
 if(main){
  document.title=main.querySelector('h1').textContent+' | '+t('Hipobuy Spreadsheet Finds')+' · '+main.dataset.productId
  const caption=el('caption');if(caption?.dataset.key)caption.textContent=t(caption.dataset.key)
  document.querySelectorAll('[data-pic] img').forEach(n=>n.alt=t('Photo')+' '+(+n.parentElement.dataset.pic+1))
 }else if(document.body.dataset.pageTitle) document.title=t(document.body.dataset.pageTitle)+' | '+t('Hipobuy Spreadsheet Finds')+(document.querySelector('.directoryPager span')?.textContent?' · '+document.querySelector('.directoryPager span').textContent:'')
 else document.title=lang==='en'?'Hipobuy Spreadsheet Finds | Sneakers, Hoodies & QC Photos':t('Hipobuy Spreadsheet Finds')+' | '+t('Search products and QC photos')
}

export function localize(){
 const tree=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
 while(tree.nextNode()){
  const n=tree.currentNode
  if(!n.parentElement.closest('.picker,script,svg,[data-product],.price,[translate=no],#caption'))translate(n)
 }
 for(const n of document.querySelectorAll('[placeholder],[aria-label],[title],.shots img,.choices img'))for(const a of ['placeholder','aria-label','title','alt'])translate(n,a)
 repaintPrices(price)
 for(const n of document.querySelectorAll('[data-label-key]'))n.textContent=n.closest('#variants')?choiceName(n.dataset.labelKey):t(n.dataset.labelKey)
 for(const n of document.querySelectorAll('.choices button')){const name=choiceName(n.dataset.choice);n.title=name;const pic=n.querySelector('img');if(pic)pic.alt=name;else n.textContent=name}
 products();const note=el('note');if(note?.dataset.total)note.textContent=new Intl.NumberFormat(lang).format(+note.dataset.total)+' '+t('items')
}
const menus=()=>[...document.querySelectorAll('.picker')]
function closeAll(){menus().forEach(p=>{p.lastElementChild.hidden=true;p.firstElementChild.setAttribute('aria-expanded','false')})}
function refresh(){
 el('language').querySelector('span').textContent=lang.split('-')[0].toUpperCase()
 el('money').querySelector('span').textContent=money
 const names=new Intl.DisplayNames([lang],{type:'currency'})
 for(const p of menus()){
  const isLang=p.firstElementChild.id==='language',box=p.lastElementChild
  box.replaceChildren()
  for(const key of Object.keys(isLang?languages:rates)){
   const btn=document.createElement('button')
   btn.textContent=isLang?languages[key]:key
   if(!isLang){
    const label=document.createElement('small')
    label.textContent=names.of(key);btn.append(label)
   }
   btn.setAttribute('aria-pressed',key===(isLang?lang:money))
   btn.onclick=()=>{closeAll();p.firstElementChild.focus();if(isLang)apply(key);else{money=key;localStorage.hipocurrency=money;refresh()}}
   box.append(btn)
  }
 }
 localize()
}
async function apply(key){
 const stamp=++version
 try{
 const data=await loadLanguage(key)
 if(stamp!==version)return
 lang=key;dict=data;productCache.clear();terms=new Map(Object.entries(data).filter(([k])=>k.length>1&&k.length<60).map(([k,v])=>[k.toLowerCase(),v]));document.documentElement.lang=lang;document.querySelectorAll('summary,details p,article p,.sub,.info p,.intro p').forEach(n=>n.dir=lang==='ar'?'rtl':'ltr');localStorage.hipolang=lang;refresh();document.dispatchEvent(new Event('hipo-locale'))
 }catch{if(stamp===version){lang=document.documentElement.lang||'en';refresh()}}
}
export function setup(){
 watchPrices(price)
 attachSuggestions()
 window.addEventListener('pageshow',e=>{if(e.persisted){if(localStorage.hipocurrency in rates)money=localStorage.hipocurrency;apply(localStorage.hipolang in languages?localStorage.hipolang:'en');el('saved').classList.toggle('on',JSON.parse(localStorage.hipofaves||'[]').length>0)}})
 const bar=document.querySelector("header");new ResizeObserver(()=>document.documentElement.style.setProperty("--header",bar.offsetHeight+"px")).observe(bar)
 for(const p of menus()){
  const b=p.firstElementChild,box=p.lastElementChild
  b.onclick=()=>{const was=box.hidden;closeAll();if(was){b.setAttribute('aria-expanded','true');box.hidden=false;box.style.transform=''
   const bounds=box.getBoundingClientRect()
   const dx=Math.min(innerWidth-10-bounds.right,Math.max(10-bounds.left,0))
   box.style.transform='translateX('+dx+'px)';box.scrollTop=Math.max(0,box.querySelector('[aria-pressed=true]').offsetTop-80)}}
 }
 document.addEventListener('click',e=>{if(!e.target.closest('.picker'))closeAll()})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll()})
 window.addEventListener('resize',closeAll);refresh();return apply(lang)
}

// Suggestions use the same catalog as the results page. No visitor queries leave the browser.
function attachSuggestions(){
 const field=document.querySelector('input[name=q]')
 if(!field)return
 const choices=document.createElement('datalist')
 choices.id='catalogHints';field.setAttribute('list',choices.id);field.setAttribute('autocomplete','off')
 field.after(choices)
 let items=[],timer,pending
 function populate(){
  const query=field.value.trim().toLowerCase()
  const matches=new Set()
  if(!query)for(const s of ['Sneakers','Hoodies','Jackets','T-Shirts','Socks','Headphones'])matches.add(t(s))
  else for(const x of items){
   const visible=productName(x.name,x.category)
   if((x.name+' '+visible+' '+x.weidianId).toLowerCase().includes(query))matches.add(/^\d{5}/.test(query)?x.weidianId:visible)
   if(matches.size>=7)break
  }
  choices.replaceChildren(...Array.from(matches,value=>{
   const option=new Option(value,value)
   if(!query)option.label=t('Popular searches')
   return option
  }))
 }
 field.addEventListener('focus',()=>{
  populate()
  pending??=fetch('/data/catalog.json').then(r=>r.json()).then(list=>{items=list;populate()}).catch(()=>{pending=null})
 })
 field.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(populate,130)})
 document.addEventListener('hipo-locale',()=>{if(document.activeElement===field)populate()})
}
