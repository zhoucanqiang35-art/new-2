import './search-hints.js';
import {collection,localName,prepareNames} from './brand-locale.js'
import {watchPrices} from './live.js';
import { publishLocale } from './locale-state.js';
import { languages, translateCopy } from './locales.js';
import { categoryNames, currencies, price, outfitTotal } from './shared.js';
import { translateProduct } from './product-copy.js';

const controls = document.querySelector('[data-preferences]');
const textNodes = new WeakMap();
const attributes = new WeakMap();
const excluded = '[data-catalog-copy], [data-price-cny], script, style, noscript, textarea, [aria-hidden="true"]';
const fields = ['placeholder', 'aria-label', 'alt', 'title'];
const dictionaries = new Map([['en', Promise.resolve({})]]);
let dictionary = {};
let language = 'en';
const prefix = 'lovegobuydaily-';
function readPreference(key) {
  try { return localStorage.getItem(prefix + key); } catch { return null; }
}
function remember(key, value) {
  try { localStorage.setItem(prefix + key, value); } catch { /* Private browsing may block storage. */ }
}
const query=new URL(location.href).searchParams
const chosenCurrency=query.get('currency')
if(currencies.includes(chosenCurrency)) remember('currency',chosenCurrency)
let currency = currencies.includes(chosenCurrency)?chosenCurrency:readPreference('currency') || 'USD';
let pending = 0;
if (!currencies.includes(currency)) currency = 'USD';

function translateFor(element, source) {
  if (element.matches('.department-grid a span')) return translateCopy(source,dictionary).replaceAll('/', '/\u200b');
  if (language !== 'en' && element.matches('.love[data-id],[data-save]') && source.startsWith('Save ')) {
    return translateCopy('Save', dictionary)+' · '+(dictionary.productTitles?.[element.dataset.id||element.dataset.save] || source.slice(5));
  }
  if(language!=='en'){
    if(element.matches('.brandlinks a,.other a[href*="/brands/"],.brand-back,.brand-heading')){
      const name=source.replace(/ →$/,'')
      return collection(name,language,dictionary)+(source.endsWith(' →')?' →':'')
    }
    if(element.matches('.qs-terms a'))return localName(source,language)
    if(element.tagName==='TITLE'&&document.querySelector('.brand-heading'))return localName(source.split(' | ')[0],language)+' | '+translateCopy('LoveGoBuy Spreadsheet',dictionary)
  }
  const category = categoryNames[element.dataset.productName];
  if (category && language !== 'en') {
    const suffix = ' | LoveGoBuy Spreadsheet';
    const title = element.tagName === 'TITLE' && source.endsWith(suffix);
    const name = title ? source.slice(0, -suffix.length).replace(/ · \d+$/, '') : source;
    const id = element.dataset.titleId || document.querySelector('[data-product]')?.dataset.product;
    const value = translateProduct(name, language, translateCopy(category, dictionary), dictionary, id);
    return title ? value + (id ? ' · ' + id : '') + ' | ' + translateCopy('LoveGoBuy Spreadsheet', dictionary) : value;
  }
  return translateCopy(source, dictionary);
}

function updateText(node) {
  if (!node.parentElement || node.parentElement.closest(excluded) || !/\p{L}/u.test(node.data)) return;
  const prev = textNodes.get(node);
  const source = prev && prev.current === node.data ? prev.source : node.data;
  const current = translateFor(node.parentElement, source);
  textNodes.set(node, { source, current });
  if (node.data !== current) node.data = current;
}

function updateElement(element) {
  if (element.closest(excluded)) return;
  let tracked = attributes.get(element);
  for (const field of fields) {
    const value = element.getAttribute(field);
    if (!value) continue;
    const prev = tracked?.[field];
    const source = prev && prev.current === value ? prev.source : value;
    const current = translateFor(element, source);
    tracked ??= {};
    tracked[field] = { source, current };
    if (current !== value) element.setAttribute(field, current);
  }
  if (tracked) attributes.set(element, tracked);
}

function applyCopy(root) {
  if (root.nodeType === Node.TEXT_NODE) { updateText(root); return; }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  updateElement(root);
  for (const element of root.querySelectorAll('[placeholder],[aria-label],[alt],[title]')) updateElement(element);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) updateText(walker.currentNode);
}

function applyPrice(element) {
  const original = price(Number(element.dataset.priceCny), currency, language, Number(element.dataset.usd)||undefined);
  const formatted = (element.dataset.priceId&&element.dataset.current!=='yes'?'≈ ':'')+translateCopy(original, dictionary);
  if (element.textContent !== formatted) element.textContent = formatted;
  const look=element.closest('[data-look]');
  if(look){
    const total=look.querySelector('[data-outfit-total]');
    total.textContent=outfitTotal(Array.from(look.querySelectorAll('[data-price-id]'),el=>el.dataset),currency,language);
  }
}

const description = document.querySelector('meta[name="description"]');
const originalDescription = description.content;
function updateHead() {
  applyCopy(document.querySelector('title'));
  const item = document.querySelector('[data-product]');
  const template = 'View listing photos, the Findspreadsheet reference price and warehouse QC availability for PRODUCTNAME (Weidian ' + item?.dataset.product + ').';
  const localized = item && language !== 'en'
    ? (translateCopy(template, dictionary).includes('PRODUCTNAME')
      ? translateCopy(template, dictionary).replace('PRODUCTNAME', () => item.querySelector('h1').textContent)
      : [item.querySelector('h1').textContent, 'Weidian ' + item.dataset.product,
         ...['Product photos','QC photos','Buy on LoveGoBuy'].map(t => translateCopy(t, dictionary))].join(' · '))
    : translateCopy(originalDescription, dictionary);
  const brand = document.querySelector('.brand-heading')
  description.content = brand && language!=='en' ? [document.title,brand.closest('.market-catalog').querySelector('p').textContent].join(' · ') : localized;
  document.querySelector('meta[property="og:description"]').content = description.content;
  document.querySelector('meta[property="og:title"]').content = document.title;
}
import usdRate from '../data/store-rate.json' with {type:'json'}
function paintLimits(){
 document.querySelectorAll('[data-limit]').forEach(el=>{
   const n=Number(el.dataset.limit)
   const usd=translateCopy('Under $'+n,dictionary)
   el.textContent=currency==='USD'?usd:'< '+price(n*usdRate,currency,language)
   el.title=usd
 })
}
window.addEventListener('budget-change',paintLimits)
function paintControls() {
  paintLimits()
  const names = new Intl.DisplayNames(language, {type:'currency'});
  for(const el of document.querySelectorAll('[data-money]'))el.textContent=names.of(el.dataset.money)
  const short = {'zh-Hans':'中',ja:'日',ko:'한',nb:'NO'}
  controls.querySelector('[data-current-language]').textContent = short[language] || language.split('-')[0].toUpperCase()
  for(const link of controls.querySelectorAll('[data-pref]')){
    const isLang=link.dataset.pref==='language'
    const label=translateCopy(isLang?'Language':'Currency',dictionary)+' · '+(isLang?languages[language]:currency)
    link.title=label
    link.setAttribute('aria-label',label)
  }
  controls.querySelector('[data-current-currency]').textContent = currency;

  for(const a of document.querySelectorAll('[data-choice]')){
    const isLang=a.dataset.kind==='language',key=a.dataset.choice
    const dest=returnURL()
    dest.searchParams.set('lang',isLang?key:language)
    if(!isLang)dest.searchParams.set('currency',key)
    a.href=dest.href
    if(key===(isLang?language:currency))a.setAttribute('aria-current','true')
    else a.removeAttribute('aria-current')
  }
  syncLinks()
}
function returnURL(){
  const u=new URL(location.href)
  try{
    const target=new URL(u.searchParams.get('from')||'/',location.origin)
    if(target.origin===location.origin&&target.pathname.endsWith('/')&&!target.username&&!target.password&&!['/currency/','/language/','/menu/'].includes(target.pathname))return target
  }catch{}
  return new URL('/',location.origin)
}
function syncLinks(){
  const current=new URL(location.href)
  const prev=['/currency/','/language/','/menu/'].includes(current.pathname)?returnURL():current
  for(const a of document.querySelectorAll('a[href^="/"],[data-return],[data-pref]')){
    if(a.dataset.choice||a.hasAttribute('download'))continue
    const dst=a.hasAttribute('data-return')?returnURL():new URL(a.href)
    if(dst.origin!==location.origin||!dst.pathname.endsWith('/'))continue
    if(['/language/','/currency/','/menu/'].includes(dst.pathname))dst.searchParams.set('from',prev.pathname+prev.search+prev.hash)
    if(language!=='en')dst.searchParams.set('lang',language)
    else dst.searchParams.delete('lang')
    const next=dst.pathname+dst.search+dst.hash
    if(a.getAttribute('href')!==next)a.setAttribute('href',next)
  }
  for(const f of document.querySelectorAll('form[action="/spreadsheet/"]')){
    let input=f.querySelector('input[name=lang]')
    if(!input){input=document.createElement('input');input.type='hidden';input.name='lang';f.append(input)}
    input.value=language
  }
}
window.addEventListener('popstate',syncLinks)
document.addEventListener('click',e=>{if(e.target.closest('a'))syncLinks()},true)

async function selectLanguage(code) {
  if (!Object.hasOwn(languages, code)) return;
  const request = ++pending;
  const status = controls.querySelector('[data-language-status]');
  try {
    if (!dictionaries.has(code)) {
      dictionaries.set(code, fetch('/locales/' + code + '.json?v=daily-category-31').then((response) => {
        if (!response.ok) throw new Error('Language unavailable');
        return response.json().then(data => {
          if (!data.productTitles || !data.Search) throw new Error('Incomplete language pack');
          return prepareNames(data,code);
        });
      }).catch((error) => {
        dictionaries.delete(code);
        throw error;
      }));
    }
    const copy = await dictionaries.get(code);
    if (request !== pending) return;
    dictionary = copy;
    language = code;
    document.documentElement.lang = code;
    remember('language', code);
    const nextURL=new URL(location.href)
    if(currencies.includes(chosenCurrency))nextURL.searchParams.delete('currency')
    if(code==='en')nextURL.searchParams.delete('lang')
    else nextURL.searchParams.set('lang',code)
    window.history.replaceState(window.history.state,'',nextURL)
    const original=document.querySelector('link[rel=canonical]')
    const canon=new URL(original.href)
    if(code==='en')canon.searchParams.delete('lang')
    else canon.searchParams.set('lang',code)
    original.href=canon.href;
    status.textContent = '';
    applyCopy(document.body);
    updateHead();
    publishLocale(language, dictionary);
    document.querySelectorAll('[data-price-cny]').forEach(applyPrice);
    paintControls();
    document.documentElement.dataset.localeReady=code;
  } catch {
    if (request === pending) status.textContent = 'Could not load the selected language. Please try again.';
  }
}

document.addEventListener('click', (event) => {
  for (const details of document.querySelectorAll('.preferences details[open], .agent-menu[open]')) if (!details.contains(event.target)) details.open = false;
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const details = [...document.querySelectorAll('.preferences details[open], .agent-menu[open]')].find((menu) => menu.contains(document.activeElement));
  if (details) {
    details.open = false;
    details.querySelector('summary').focus();
  }
});

const picker=document.createElement('div')
picker.id='pref-picker'
picker.hidden=true
picker.setAttribute('role','group')
picker.setAttribute('data-catalog-copy','')
document.body.append(picker)
let trigger=null
function positionPicker(){
  if(!trigger)return
  const rect=trigger.getBoundingClientRect()
  const h=window.innerHeight, w=document.documentElement.clientWidth
  const above=rect.top>h-180 && rect.top>h-rect.bottom
  const room=(above?rect.top:h-rect.bottom)-18
  picker.style.maxHeight=Math.min(266,Math.max(96,room))+'px'
  picker.style.left=Math.max(10,Math.min(w-picker.offsetWidth-10,rect.right-picker.offsetWidth))+'px'
  picker.style.top=Math.max(8,Math.min(h-picker.offsetHeight-8,above?rect.top-picker.offsetHeight-8:rect.bottom+8))+'px'
}
function closePicker(focus=false){
  if(!trigger)return
  const old=trigger
  trigger=null
  picker.hidden=true
  old.setAttribute('aria-expanded','false')
  if(focus)old.focus({preventScroll:true})
}
function openPicker(link,keyboard){
  if(trigger===link){closePicker(true);return}
  closePicker()
  trigger=link
  link.setAttribute('aria-expanded','true')
  const lang=link.dataset.pref==='language'
  const names=new Intl.DisplayNames(language,{type:'currency'})
  picker.setAttribute('aria-label',translateCopy(lang?'Language':'Currency',dictionary))
  picker.replaceChildren()
  for(const key of lang?Object.keys(languages):currencies){
    const button=document.createElement('button')
    button.type='button'
    button.dataset.value=key
    button.setAttribute('aria-pressed',String(key===(lang?language:currency)))
    if(lang){button.lang=key;button.textContent=languages[key]}
    else{
      const name=document.createElement('small')
      name.textContent=names.of(key)
      button.append(key,name)
    }
    button.onclick=()=>{
      closePicker(true)
      if(lang){void selectLanguage(key);return}
      currency=key
      remember('currency',key)
      document.querySelectorAll('[data-price-cny]').forEach(applyPrice)
      paintControls()
    }
    picker.append(button)
  }
  picker.hidden=false
  positionPicker()
  const active=picker.querySelector('[aria-pressed=true]')
  picker.scrollTop=Math.max(0,active.offsetTop-(picker.clientHeight-active.offsetHeight)/2)
  if(keyboard)active.focus({preventScroll:true})
}
for(const link of controls.querySelectorAll('a[data-pref]')){
  link.setAttribute('aria-expanded','false')
  link.setAttribute('aria-controls',picker.id)
  link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return
    event.preventDefault()
    openPicker(link,event.detail===0)
  })
  link.addEventListener('keydown',e=>{
    if(e.key===' '||e.key==='ArrowDown'){e.preventDefault();openPicker(link,true)}
  })
}
document.addEventListener('pointerdown',e=>{
  if(!picker.contains(e.target)&&!controls.contains(e.target))closePicker()
})
document.addEventListener('focusin',e=>{
  if(!picker.contains(e.target)&&!controls.contains(e.target))closePicker()
})
document.addEventListener('keydown',e=>{
  if(!trigger)return
  if(e.key==='Escape'){e.preventDefault();closePicker(true);return}
  if(!picker.contains(e.target))return
  const delta={ArrowUp:-2,ArrowDown:2,ArrowLeft:-1,ArrowRight:1}[e.key]
  if(delta){e.preventDefault();picker.children[[...picker.children].indexOf(e.target)+delta]?.focus()}
})
window.addEventListener('resize',positionPicker)
window.addEventListener('scroll',positionPicker,{passive:true})

new MutationObserver((changes) => {
  for (const change of changes) {
    if (change.type === 'characterData') updateText(change.target);
    if (change.type === 'attributes') updateElement(change.target);
    for (const node of change.addedNodes) {
      applyCopy(node);
      if (node.nodeType !== Node.ELEMENT_NODE) continue;
      if (node.matches('[data-price-cny]')) applyPrice(node);
      node.querySelectorAll('[data-price-cny]').forEach(applyPrice);
    }
  }
}).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: fields });

paintControls();
document.querySelectorAll('[data-price-cny]').forEach(applyPrice);
watchPrices(applyPrice);
const requested=new URL(location.href).searchParams.get('lang')
const savedLanguage=readPreference('language')
const initial=Object.hasOwn(languages,requested)?requested:Object.hasOwn(languages,savedLanguage)?savedLanguage:'en'
void selectLanguage(initial);
window.addEventListener('pageshow',event=>{
  if(!event.persisted)return;
  const next = readPreference('language') || 'en';
  const money = readPreference('currency');
  if(currencies.includes(money))currency=money;
  void selectLanguage(next);
});
