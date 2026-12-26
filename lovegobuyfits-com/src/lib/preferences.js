import './search-hints.js';
import {watchPrices} from './live.js';
import { publishLocale } from './locale-state.js';
import { languages, translateCopy } from './locales.js';
import { categoryNames, currencies, price, outfitTotal } from './shared.js';
import { translateProduct } from './product-copy.js';

const controls = document.querySelector('[data-preferences]');
// These two menus are identical on every page. Build them once from the shared lists.
function fillMenu(name, entries, initial) {
  const list = controls.querySelector('[data-'+name+'-list]');
  for (const [code, label] of entries) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset[name] = code;
    button.dataset.catalogCopy = '';
    button.setAttribute('aria-pressed',String(code === initial));
    if (name === 'language') button.lang = code;
    button.textContent = label;
    list.append(button);
  }
}
fillMenu('language', Object.entries(languages), 'en');
fillMenu('currency', currencies.map(code => [code,code]), 'USD');
const textNodes = new WeakMap();
const attributes = new WeakMap();
const excluded = '[data-catalog-copy], [data-price-cny], script, style, noscript, textarea, [aria-hidden="true"]';
const fields = ['placeholder', 'aria-label', 'alt', 'title'];
const dictionaries = new Map([['en', Promise.resolve({})]]);
let dictionary = {};
let language = 'en';
const prefix = 'lovegobuyfits-';
function readPreference(key) {
  try { return localStorage.getItem(prefix + key); } catch { return null; }
}
function remember(key, value) {
  try { localStorage.setItem(prefix + key, value); } catch { /* Private browsing may block storage. */ }
}
let currency = readPreference('currency') || 'USD';
let pending = 0;
if (!currencies.includes(currency)) currency = 'USD';

function translateFor(element, source) {
  if (language !== 'en' && element.matches('.love[data-id]') && source.startsWith('Save ')) {
    return translateCopy('Save', dictionary)+' · '+(dictionary.productTitles?.[element.dataset.id] || source.slice(5));
  }
  const category = categoryNames[element.dataset.productName];
  if (category && language !== 'en') {
    const suffix = ' | LoveGoBuy Spreadsheet';
    const title = element.tagName === 'TITLE' && source.endsWith(suffix);
    const name = title ? source.slice(0, -suffix.length) : source;
    const id = element.dataset.titleId || document.querySelector('[data-product]')?.dataset.product;
    const value = translateProduct(name, language, translateCopy(category, dictionary), dictionary, id);
    return title ? value + ' | ' + translateCopy('LoveGoBuy Spreadsheet', dictionary) : value;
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
  description.content = localized;
  document.querySelector('meta[property="og:description"]').content = localized;
  document.querySelector('meta[property="og:title"]').content = document.title;
}
function paintControls() {
  const names = new Intl.DisplayNames(language, {type:'currency'});
  for (const button of controls.querySelectorAll('[data-currency]')) button.title = names.of(button.dataset.currency);
  controls.querySelector('[data-current-language]').textContent = languages[language];
  controls.querySelector('[data-current-currency]').textContent = currency;
  for (const button of controls.querySelectorAll('[data-language],[data-currency]')) {
    button.setAttribute('aria-pressed', String(button.dataset.language === language || button.dataset.currency === currency));
  }
}

async function selectLanguage(code) {
  if (!Object.hasOwn(languages, code)) return;
  const request = ++pending;
  const status = controls.querySelector('[data-language-status]');
  try {
    if (!dictionaries.has(code)) {
      dictionaries.set(code, fetch('/locales/' + code + '.json?v=20261226-21').then((response) => {
        if (!response.ok) throw new Error('Language unavailable');
        return response.json().then(data => {
          if (!data.productTitles || !data.Search) throw new Error('Incomplete language pack');
          return data;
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
    status.textContent = '';
    applyCopy(document.body);
    updateHead();
    publishLocale(language, dictionary);
    document.querySelectorAll('[data-price-cny]').forEach(applyPrice);
    paintControls();
  } catch {
    if (request === pending) status.textContent = 'Could not load the selected language. Please try again.';
  }
}

controls.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const details = button.closest('details');
  details.open = false;
  details.querySelector('summary').focus();
  if (button.dataset.language) void selectLanguage(button.dataset.language);
  if (button.dataset.currency) {
    currency = button.dataset.currency;
    remember('currency', currency);
    document.querySelectorAll('[data-price-cny]').forEach(applyPrice);
    paintControls();
  }
});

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
void selectLanguage(readPreference('language') || 'en');
window.addEventListener('pageshow',event=>{
  if(!event.persisted)return;
  const next = readPreference('language') || 'en';
  const money = readPreference('currency');
  if(currencies.includes(money))currency=money;
  void selectLanguage(next);
});
