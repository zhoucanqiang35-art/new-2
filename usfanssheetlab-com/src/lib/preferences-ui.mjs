import editorialNavigation from '../data/editorial-navigation.json';
import { currencies, defaultCurrency, defaultLanguage, formatPrice, languages } from './preferences.mjs';

const storageKey = 'usfans-sheet-lab-preferences';
const byCode = new Map(languages.map(language=>[language[0],language]));
const rtl = new Set(['ar']);
const ignoredText = 'script,style,.brand,.agent-name,.variant-values,.variant-selection,.card-copy strong,#product-name,[data-language],[data-currency],[data-current-language],[data-current-currency],[data-price-cny],[data-source-price-cny]';
const rendered = new WeakMap();
const editorial = document.querySelector('.editorial-shell:not([data-site-articles] .editorial-shell)');
let language = defaultLanguage;
let currency = defaultCurrency;
let terms = {};
let changing = 0;
let queued = false;

function localized(text) {
  return Object.hasOwn(terms,text) ? terms[text] : text;
}
function transform(text) {
  const trimmed = text.trim();
  return trimmed ? text.replace(trimmed,localized(trimmed)) : text;
}
function update(node, current, apply) {
  const last = rendered.get(node);
  const input = last?.output===current ? last.input : current;
  const output = transform(input);
  rendered.set(node,{input,output});
  if(output!==current) apply(output);
}
function refresh() {
  queued = false;
  const walker = document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{
    acceptNode(node) {
      return node.parentElement?.closest(ignoredText) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    },
  });
  while(walker.nextNode()) {
    const node = walker.currentNode;
    update(node,node.data,value=>{node.data=value;});
  }
  if(editorial) {
    const title = document.head.querySelector('title');
    if(title) update(title,title.textContent,value=>{title.textContent=value;});
    for(const node of document.querySelectorAll('meta[name="description"],meta[property="og:title"],meta[property="og:description"]')) {
      update(node,node.content,value=>{node.content=value;});
    }
    for(const node of editorial.querySelectorAll('[aria-label]')) {
      update(node,node.getAttribute('aria-label'),value=>{node.setAttribute('aria-label',value);});
    }
  }
  for(const node of document.querySelectorAll('input[type="search"][placeholder]')) {
    update(node,node.placeholder,value=>{node.placeholder=value;});
  }
  for(const node of document.querySelectorAll('[data-price-cny]')) {
    const value = formatPrice(node.dataset.priceCny,currency,language);
    if(node.textContent!==value) node.textContent=value;
  }
  for(const node of document.querySelectorAll('[data-source-price-cny]')) {
    const amount=Number(node.dataset.sourcePriceCny);
    const output=node.querySelector('span');
    const valid=node.dataset.sourcePriceCny!=='' && Number.isFinite(amount);
    node.hidden=currency==='CNY' || !valid;
    if(!node.hidden && output) {
      const text=new Intl.NumberFormat(language,{style:'currency',currency:'CNY',currencyDisplay:'code'}).format(amount);
      if(output.textContent!==text) output.textContent=text;
    }
  }
}
function scheduleRefresh() {
  if(!queued) {
    queued = true;
    requestAnimationFrame(refresh);
  }
}
function setIndicators() {
  document.documentElement.lang=language;
  document.documentElement.dir=rtl.has(language)?'rtl':'ltr';
  const name=byCode.get(language)[1];
  document.querySelector('[data-current-language]').textContent=name;
  document.querySelector('[data-current-currency]').textContent=currency;
  document.querySelectorAll('[data-language]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.language===language)));
  document.querySelectorAll('[data-currency]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.currency===currency)));
}
function persist() {
  try { localStorage.setItem(storageKey,JSON.stringify({language,currency})); } catch {}
}
async function readLocale(directory, code) {
  const response = await fetch('/data/' + directory + '/' + encodeURIComponent(code) + '.json');
  if(!response.ok) throw new Error('Language could not be loaded');
  return response.json();
}
async function setLanguage(next, panel) {
  const request=++changing;
  let messages={};
  if(next!==defaultLanguage) {
    try {
      const [siteMessages, articleMessages] = await Promise.all([
        readLocale('locales',next),
        editorial ? readLocale('editorial-locales',next) : null,
      ]);
      messages = { ...siteMessages, 'SEO Articles': editorialNavigation[next], ...articleMessages };
    } catch { return; }
  }
  if(request!==changing) return;
  language=next;
  terms=messages;
  if(panel) panel.open=false;
  setIndicators();
  persist();
  scheduleRefresh();
}

const panelSelector = '.preference, .platform-menu';
const openPanels = () => [...document.querySelectorAll(panelSelector)].filter(panel=>panel.open);
document.querySelectorAll(panelSelector).forEach(panel=>{
  panel.addEventListener('toggle',()=>{
    if(panel.open) openPanels().forEach(other=>{if(other!==panel) other.open=false;});
  });
});
document.addEventListener('click',event=>{
  const target=event.target;
  if(!(target instanceof Element)) return;
  const lang=target.closest('[data-language]');
  const code=target.closest('[data-currency]');
  if(lang) setLanguage(lang.dataset.language,lang.closest('details'));
  if(code) {
    currency=code.dataset.currency;
    code.closest('details').open=false;
    setIndicators();
    persist();
    scheduleRefresh();
  }
  if(!target.closest('.preferences, .platform-menu')) openPanels().forEach(panel=>{panel.open=false;});
});
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape') return;
  const panel=openPanels()[0];
  if(panel) { panel.open=false; panel.querySelector('summary').focus(); }
});
new MutationObserver(scheduleRefresh).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['data-price-cny','data-source-price-cny']});
try {
  const saved=JSON.parse(localStorage.getItem(storageKey));
  if(saved && currencies.includes(saved.currency)) currency=saved.currency;
  setIndicators();
  if(saved && byCode.has(saved.language)) setLanguage(saved.language);
} catch {}
refresh();
