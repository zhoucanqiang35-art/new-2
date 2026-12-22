const languages={en:'English','zh-CN':'简体中文',es:'Español',fr:'Français',de:'Deutsch',it:'Italiano',pt:'Português',ja:'日本語',ko:'한국어',nl:'Nederlands',pl:'Polski',tr:'Türkçe',id:'Bahasa Indonesia',ms:'Bahasa Melayu',th:'ไทย',hi:'हिन्दी',sv:'Svenska',da:'Dansk',no:'Norsk',cs:'Čeština',hu:'Magyar',ro:'Română'}
const rates={USD:1,EUR:.93423,GBP:.78146,CNY:7.26,CAD:1.4437,AUD:1.546,JPY:161.5,KRW:1345.05,HKD:7.8352,SGD:1.3017,CHF:.86818,SEK:10.5409,NOK:9.9963,DKK:6.9839,CZK:22.889,HUF:341.65,RON:4.9979,PLN:4.1464,BRL:5.6756,INR:92.31,THB:34.2,MYR:4.186}
let language='en',currency='USD',dict={},version=0,format
const originals=new WeakMap(), $=s=>document.querySelector(s)
export const price=(usd,cny)=>format.format(currency==='CNY'&&cny!=null?+cny:+usd*rates[currency])
export function local(s){return Object.hasOwn(dict,s)?dict[s]:s}
function translate(s){
 if(!s||language==='en'&&currency==='USD')return s
 let m
 if(m=s.match(/^(.+) on USFans\. Weidian (\d+)\.$/))return local(m[1])+' · USFans · Weidian '+m[2]
 if(m=s.match(/^(.+) · (\d+) \| USFans Spreadsheet Picks$/))return local(m[1])+' · '+m[2]+' | '+local('USFans Spreadsheet Picks')
 if(s.includes(' is listed under ')&&s.endsWith('.')){
  const [name,category]=s.slice(0,-1).split(' is listed under ')
  return local('{name} is listed under {category}.').replace('{name}',()=>local(name)).replace('{category}',()=>local(category))
 }
 if(m=s.match(/^Compare the (\d+) pictured options before choosing a variant[.]$/))return local('Compare the {count} pictured options before choosing a variant.').replace('{count}',m[1])
 if(s.startsWith('Browse USFans Spreadsheet Picks by category'))return [local('USFans Spreadsheet Picks'),local('Image search'),local('Warehouse QC photos'),local('How to Buy')].join(' · ')
 if(s.startsWith('Use the QC filter')&&(m=s.match(/includes (\d+) photos across (\d+) listings/))){
  const template=s.replace(m[0],'includes {photos} photos across {items} listings')
  return local(template).replace('{photos}',Number(m[1]).toLocaleString(language)).replace('{items}',Number(m[2]).toLocaleString(language))
 }
 if(m=s.match(/^([\d,]+) (products?|images|QC photos|images compared|warehouse photos available.*)$/)){
  const n=Number(m[1].replaceAll(',','')).toLocaleString(language)
  if(language==='zh-CN'&&m[2]==='QC photos')return n+' 张仓库实拍图'
  return n+' '+local(m[2]==='QC photos'?'Warehouse QC photos':m[2])
 }
 if(Object.hasOwn(dict,s)&&!/^Under \$\d+$/.test(s)){
  const result=dict[s]
  return currency==='USD'?result:result.replace(/\$\s*(\d+(?:\.\d+)?)/g,(_,v)=>price(v))
 }
 if(m=s.match(/^(.*) on USFans\. Compare seller photos, check warehouse photo availability and verify Weidian listing (\d+)\.$/))return [local(m[1]),local('Seller photos'),local('Warehouse QC photos'),local('Weidian')+' '+m[2]].join(' · ')
 if(s.includes(' is listed under ')&&s.endsWith('.')){
  const [name,category]=s.slice(0,-1).split(' is listed under ')
  return local('{name} is listed under {category}.').replace('{name}',()=>local(name)).replace('{category}',()=>local(category))
 }
 if(m=s.match(/^Compare the (\d+) pictured options before choosing a variant[.]$/))return local('Compare the {count} pictured options before choosing a variant.').replace('{count}',m[1])
 if(s.startsWith('Browse USFans finds by photo,')||s.startsWith('Explore USFans spreadsheet finds for '))return local('USFans Spreadsheet Picks')+' · '+local('Product Links, QC Photos & Buying Guide')
 if(m=s.match(/^([0-9.]+)\s*\((female|male)\)(.*)$/i))return m[1]+' ('+local(m[2].toLowerCase())+')'+translate(m[3])
 if(m=s.match(/^(\d*)\(Customized, non refundable\)$/i))return m[1]+' ('+local('Customized, non refundable')+')'
 if(m=s.match(/^(\d+) leather shoe size \(larger than (?:athletic shoe|sneaker) sizes?\)(.*)$/i))return m[1]+' · '+local('Leather shoe size')+(m[2]?' · '+local('Custom sizes'):'')
 if(m=s.match(/^(.+) \(length\)\.?$/i))return m[1]+' ('+local('length')+')'
 if(m=s.match(/^Country code (.+)$/))return local('Country code')+' '+m[1]
 if(m=s.match(/^([\d. ]+) (Select this option and leave a note\.)$/))return m[1]+' '+local(m[2])
 if(m=s.match(/^(.*\d+)-(\d+) jin$/))return s.replace(/(\d+)-(\d+) jin/,(_,a,b)=>(+a/2)+'–'+(+b/2)+' kg')
 if(m=s.match(/^USFans screen · (.+)$/))return local('USFans screen')+' · '+local(m[1])
 if(m=s.match(/^QC (\d+\s*\/\s*\d+)$/))return local('Warehouse QC')+' '+m[1]
 if(m=s.match(/^QC · (\d+)$/))return local('Warehouse QC')+' · '+m[1]
 if(currency==='USD'&&s==='Under $30'&&dict[s])return dict[s]
 if(m=s.match(/^Under \$(\d+)$/))return language==='en'&&currency==='USD'?s:'< '+price(m[1]).replace(/[.,]00(?=\D|$)/,'')
 if(s.includes(' | '))return s.split(' | ').map(translate).join(' | ')
 if(s.startsWith('/ '))return '/ '+translate(s.slice(2))
 if(s.endsWith(' /'))return translate(s.slice(0,-2))+' /'
 if(m=s.match(/^(Results for|Search all products for) (”.*|“.*)/))return local(m[1])+' '+m[2]
 if(s==='Save item'||s==='Save product')return local(s)
 if(m=s.match(/^(Save|Quick view|Inspection photo for) (.+)/))return local(m[1]==='Save'?'Save item':m[1]==='Inspection photo for'?'Warehouse QC':m[1])+' '+local(m[2])
 if(m=s.match(/^(Warehouse QC|Seller photo|QC photo) (\d+)$/))return local(m[1]==='QC photo'?'Warehouse QC':m[1])+' '+m[2]
 if(m=s.match(/^Compared (.+) images…/))return local('Compared')+' '+m[1]+' '+local('images')+'…'
 if(s.includes(' · ')&&!Object.hasOwn(dict,s))return s.split(' · ').map(translate).join(' · ')
 let t=local(s)
 if(currency!=='USD')t=t.replace(/\$\s*(\d+(?:\.\d+)?)/g,(_,v)=>price(v))
 return t
}
function apply(node,key,read,write){
 let vals=originals.get(node)||{},now=read()
 if(!now)return
 const raw=vals[key]?.last===now?vals[key].raw:now
 // Some source titles end in spaces. Keep layout whitespace for prose only.
 const next=Object.hasOwn(dict,raw)&&raw!==raw.trim()?translate(raw):raw.replace(/^(\s*)([\s\S]*?)(\s*)$/,(_,a,b,c)=>a+translate(b)+c)
 if(next!==now)write(next)
 vals[key]={raw,last:next};originals.set(node,vals)
}
const observer=new MutationObserver(paint)
function paint(){
 observer.disconnect()
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
 let n
 while(n=w.nextNode())if(!n.parentElement.closest('script,style,.prefs,[translate=no],.itemId,[data-usd]'))apply(n,'text',()=>n.data,v=>n.data=v)
 for(const e of document.querySelectorAll('[data-usd]')){
 const v=price(e.dataset.usd,e.dataset.cny)
 if(e.textContent!==v)e.textContent=v
 }
 for(const e of document.querySelectorAll('[alt],[aria-label],[placeholder],[title]'))for(const a of ['alt','aria-label','placeholder','title'])if(e.hasAttribute(a))apply(e,a,()=>e.getAttribute(a),v=>e.setAttribute(a,v))
 const desc=$('meta[name="description"]')
 if(desc)apply(desc,'content',()=>desc.content,v=>desc.content=v)
 apply(document,'title',()=>document.title,v=>document.title=v)
 observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','aria-label','alt','title']})
}
const menus=[['locale',languages,'Language'],['money',rates,'Currency']]
function close(){
 for(const [key] of menus){$('#'+key+'Panel').hidden=true;$('#'+key+'Btn').setAttribute('aria-expanded','false')}
}
const packs=new Map([['en',{}]])
async function pack(l){
 if(packs.has(l))return packs.get(l)
 for(let attempt=0;attempt<3;attempt++){
 try{
 const r=await fetch('/lang/'+l+'.json?v=paper23',{cache:attempt?'reload':'default'})
 if(!r.ok)continue
 const data=await r.json()
 if(data.Spreadsheet){packs.set(l,data);return data}
 }catch{}
 }
 throw Error('Language pack unavailable')
}
async function change(l,c){
 const seq=++version
 if(l!==language){
 try{const data=await pack(l);if(seq!==version)return;dict=data;language=l}catch{if(seq!==version)return;$('#localeBtn b').textContent='↻';if(!format)await change('en',c);return}
 }
 currency=c
 try{localStorage.setItem('guide-lang',l);localStorage.setItem('guide-currency',c)}catch{}
 document.documentElement.lang=l
 format=new Intl.NumberFormat(l,{style:'currency',currency:c})
 for(const [key,choices,label] of menus){
 const btn=$('#'+key+'Btn'),panel=$('#'+key+'Panel'),selected=key==='money'?c:l
 btn.querySelector('b').textContent=selected.split('-')[0].toUpperCase()
 panel.firstElementChild.textContent=local(label)
 if(key==='money'){
 const note=panel.querySelector('small')||document.createElement('small')
 note.textContent=local('Estimated prices')+' · '+local('Exchange rates')+' 2026-12-18'
 panel.append(note)
 }
 btn.title=local(label)
 panel.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.value===selected))
 }
 paint()
 document.dispatchEvent(new CustomEvent('findslanguage',{detail:l}))
}
export async function setup(){
 for(const [key,choices,label] of menus){
 const btn=$('#'+key+'Btn'),panel=$('#'+key+'Panel')
 btn.onclick=()=>{const open=panel.hidden;close();if(open){panel.hidden=false;btn.setAttribute('aria-expanded','true');const selected=panel.querySelector('[aria-pressed=true]');if(selected)selected.parentNode.scrollTop=selected.offsetTop-135}}
 for(const [k,v] of Object.entries(choices)){
 const b=document.createElement('button');b.value=k;b.textContent=key==='locale'?v:k
 if(key==='locale')b.lang=k
 b.onclick=()=>{close();btn.focus();change(...(key==='locale'?[k,currency]:[language,k]))}
 panel.querySelector('div').append(b)
 }
 }
 document.addEventListener('click',e=>{if(!e.target.closest('.prefs'))close();else $('nav')?.classList.remove('open')})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})
 let l,c
 try{l=localStorage.getItem('guide-lang');c=localStorage.getItem('guide-currency')}catch{}
 await change(Object.hasOwn(languages,l)?l:'en',Object.hasOwn(rates,c)?c:'USD')
}
