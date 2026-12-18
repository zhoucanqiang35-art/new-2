// ECB 2026-12-17 units per EUR. Preserve FindSpreadsheet's own USD and CNY quotes.
export const rates={USD:null,CNY:7.1818,EUR:1,GBP:.83848,CAD:1.5465,AUD:1.6631,JPY:172.65,KRW:1440.18,CHF:.9302,PLN:4.4565,SEK:11.3355,TRY:54.9552,BRL:6.1274,MXN:21.2684,HKD:8.3904,SGD:1.3942,INR:98.8640}
export function amount(p,code){
 if(code==='USD')return Number(p.usd)
 if(code==='CNY')return Number(p.price)
 return p.price*rates[code]/rates.CNY
}
export function switcher(){
 return '<div class="fx"><button type="button" aria-expanded="false" aria-controls="fxList" id="fxButton"><span>USD</span> ▾</button><div id="fxList" hidden>'+Object.keys(rates).map(k=>'<button type="button" data-fx="'+k+'">'+k+'</button>').join('')+'</div></div>'
}
export function updateQuote(product,lang,t){
 const root=document.querySelector('.fx')
 if(!root||!product)return
 let code=localStorage.getItem('litCurrency')
 if(!Object.hasOwn(rates,code))code='USD'
 const names=new Intl.DisplayNames([lang],{type:'currency'})
 const fmt=k=>new Intl.NumberFormat(lang,{style:'currency',currency:k,currencyDisplay:'code'}).format(amount(product,k))
 const toggle=root.querySelector('#fxButton')
 toggle.querySelector('span').textContent=code
 toggle.setAttribute('aria-label',t('Currency')+' · '+names.of(code))
 for(const b of root.querySelectorAll('[data-fx]')){
  b.setAttribute('aria-pressed',String(b.dataset.fx===code))
  b.title=names.of(b.dataset.fx)
 }
 const label=document.querySelector('.order h2')
 label.dir='ltr'
 label.textContent=code==='CNY'?fmt('CNY'):fmt('CNY')+' ≈ '+fmt(code)
 const source=document.querySelector('.quoteSource')
 source.textContent=code==='USD'||code==='CNY'?'FindSpreadsheet':'FindSpreadsheet · ECB 2026-12-17'
}
export function initCurrency(onChange){
 const button=document.querySelector('#fxButton'),list=document.querySelector('#fxList')
 if(!button)return
 const close=()=>{list.hidden=true;button.setAttribute('aria-expanded','false')}
 button.onclick=()=>{
  if(!list.hidden)return close()
  list.hidden=false;button.setAttribute('aria-expanded','true')
  const rect=button.getBoundingClientRect()
  const above=rect.top-14,below=innerHeight-rect.bottom-14
  list.classList.toggle('below',above<210&&below>above)
  list.style.setProperty('--room',Math.max(0,above,below)+'px')
  const selected=list.querySelector('[aria-pressed=true]')
  list.scrollTop=selected.offsetTop-40
  selected.focus({preventScroll:true})
 }
 list.onclick=e=>{
  const code=e.target.dataset.fx
  if(!Object.hasOwn(rates,code))return
  localStorage.setItem('litCurrency',code)
  close();button.focus({preventScroll:true});onChange()
  const price=document.querySelector('.order h2')
  if(price&&price.getBoundingClientRect().top<65)price.scrollIntoView({block:'center'})
 }
 document.addEventListener('click',e=>{if(!e.target.closest('.fx'))close()})
 document.addEventListener('focusin',e=>{if(!e.target.closest('.fx'))close()})
 document.addEventListener('keydown',e=>{if(!list.hidden&&e.key==='Escape'){close();button.focus({preventScroll:true})}})
}
