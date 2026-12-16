import {formatPrice,currencies} from './site.mjs';
import {languages} from './languages.mjs';
import {catalogUiLabels} from './catalog-ui-labels.mjs';
import {catalogLabels} from './catalog-labels.mjs';
import {navigationLabels} from './language-labels.mjs';

const names = new Map(languages);
const dictionary = new Map();
const source = new WeakMap();
const leafSource = new WeakMap();
const attributeSource = new WeakMap();
const documentTitle = typeof document === 'undefined' ? '' : document.title;
const documentDescription = typeof document === 'undefined' ? null : document.querySelector('meta[name=description]');
const originalDescription = documentDescription?.content;
let language = 'en';
let currency = 'USD';
let labels = {};
let productNames = {};
let revision = 0;

async function json(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Translation unavailable');
  return response.json();
}

export function translate(text) {
  text = text.trim().replace(/\s+/g,' ');
  if (labels[text]) return labels[text];
  if (text.startsWith('Buy on ') && labels['Buy on ZZ1ZZ']) return labels['Buy on ZZ1ZZ'].replace('ZZ1ZZ',text.slice(7));
  const values = [];
  const key = text.replace(/\d+(?:,\d{3})*/g,value=>'ZZ'+values.push(value)+'ZZ');
  return labels[key]?.replace(/ZZ(\d+)ZZ/g,(_,index)=>values[index-1] ?? '') ?? text;
}

export function applyPreferences(root = document) {
  for (const node of root.querySelectorAll('[data-t]:not([translate=no])')) {
    const text = source.get(node) ?? node.textContent.trim();
    if (!text) continue;
    if (!source.has(node)) source.set(node,text);
    const product = node.dataset.product;
    const localized = product && productNames[product];
    if (localized && localized !== text) node.textContent = localized;
    else if (language !== 'en' && product && node.dataset.productCategory) node.textContent = translate(node.dataset.productCategory) + ' · ' + text;
    else node.textContent = translate(text);
  }
  for (const node of root.querySelectorAll('[data-cny-price]')) node.textContent = formatPrice(node.dataset.cnyPrice,currency,language);
  const counts = root.querySelectorAll('[data-catalog-count]');
  if (counts.length) {
    const number = new Intl.NumberFormat(language);
    for (const node of counts) node.textContent = number.format(Number(node.dataset.catalogCount));
  }
  const walker = document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  for(let node=walker.nextNode();node;node=walker.nextNode()) {
    if(node.parentElement?.closest('script,style,template,code,pre,[data-t],[data-cny-price],[data-catalog-count],[data-locale],[data-currency],[translate=no],time,.save-item')) continue;
    const raw=leafSource.get(node) ?? node.textContent;
    if(!raw.trim()) continue;
    if(!leafSource.has(node)) leafSource.set(node,raw);
    const core=raw.trim();
    node.textContent=raw.replace(core,()=>translate(core.replace(/\s+/g,' ')));
  }
  for (const node of root.querySelectorAll('[placeholder],[aria-label],[title],img[alt]')) {
    if(node.closest('[data-locale],[data-currency],[translate=no]')) continue;
    const raw=attributeSource.get(node) ?? new Map();
    for(const attr of ['placeholder','aria-label','alt','title']) {
      const value=node.getAttribute(attr);
      if(!value) continue;
      if(!raw.has(attr)) raw.set(attr,value);
      const localized=attr==='alt' && node.dataset.productAlt ? productNames[node.dataset.productAlt] : undefined;
      node.setAttribute(attr,localized || translate(raw.get(attr)));
    }
    attributeSource.set(node,raw);
  }
  const title=document.querySelector('#product-title');
  if(title?.textContent) document.title=title.textContent+' | '+translate('PikoBuy Spreadsheet Guide');
  else if(root===document && documentTitle) document.title=translate(documentTitle);
  if(root===document && originalDescription) documentDescription.content=translate(originalDescription);
}

export function updateCopy(node,text) {
  source.set(node,text);
  node.dataset.t='';
  node.textContent=translate(text);
}

export function updateCopyAttribute(node,attribute,text) {
  const attributes = attributeSource.get(node) ?? new Map();
  attributes.set(attribute,text);
  attributeSource.set(node,attributes);
  node.setAttribute(attribute, translate(text));
}

async function selectLanguage(code) {
  const request = ++revision;
  let [words,products] = [{},{}];
  if (code !== 'en') {
    if (!dictionary.has(code)) {
      const pending = Promise.all([
        Promise.all([json('/data/languages/'+code+'.json'),json('/data/page-i18n/'+code+'.json')]).then(([base,extra])=>({...base,...extra})),
        json('/data/catalog-i18n/'+code+'.json'),
      ]);
      dictionary.set(code,pending);
    }
    try { [words,products] = await dictionary.get(code); }
    catch { dictionary.delete(code); return; }
  }
  if (revision !== request) return;
  labels = {...words,...navigationLabels(code),...catalogLabels(code),...catalogUiLabels(code)};
  productNames = products.titles ?? {};
  language = code;
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.querySelector('#locale-label').textContent = code === 'zh-Hans' ? '中文' : code.toUpperCase();
  for (const button of document.querySelectorAll('[data-locale]')) button.setAttribute('aria-pressed',String(button.dataset.locale === code));
  localStorage.setItem('pikoguide-language',code);
  applyPreferences();
}

function selectCurrency(code) {
  currency = code;
  document.querySelector('#currency-label').textContent = code;
  for (const button of document.querySelectorAll('[data-currency]')) button.setAttribute('aria-pressed',String(button.dataset.currency === code));
  localStorage.setItem('pikoguide-currency',code);
  applyPreferences();
}

export function initializePreferences() {
  const savedCurrency = localStorage.getItem('pikoguide-currency');
  const savedLanguage = localStorage.getItem('pikoguide-language');
  if (currencies.includes(savedCurrency)) selectCurrency(savedCurrency);
  if (names.has(savedLanguage)) void selectLanguage(savedLanguage);
  document.addEventListener('click',event=>{
    const choice = event.target.closest('[data-locale], [data-currency]');
    const current = event.target.closest('details.picker');
    for (const details of document.querySelectorAll('details.picker[open]')) {
      if (details !== current || choice) details.open = false;
    }
    if (choice?.dataset.locale) void selectLanguage(choice.dataset.locale);
    if (choice?.dataset.currency) selectCurrency(choice.dataset.currency);
  });
  document.addEventListener('keydown',event=>{
    if (event.key === 'Escape') {
      for (const picker of document.querySelectorAll('details.picker[open]')) {
        picker.open=false;
        picker.querySelector('summary').focus();
      }
    }
  });
}
