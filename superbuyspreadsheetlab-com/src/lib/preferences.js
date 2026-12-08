import { currencies, languages, localizedPrice } from './preferences-data.js';

const controls = document.querySelector('[data-preferences]');
const dictionaries = new Map([['en', Promise.resolve({ copy: {}, names: {} })]]);
const attributes = ['aria-label', 'alt', 'title', 'placeholder', 'content'];
const originalText = new WeakMap();
const originalAttributes = new WeakMap();
const blocked = 'script,style,noscript,textarea,[translate="no"],[aria-hidden="true"],[data-price-usd]';
const numbers = /\d+(?:[.,]\d+)*/g;
const selectedLanguage = 'superbuy-sheetlab-language';
const selectedCurrency = 'superbuy-sheetlab-currency';
let language = 'en';
let currency = currencies.includes(localStorage.getItem(selectedCurrency)) ? localStorage.getItem(selectedCurrency) : 'USD';
let dictionary = { copy: {}, names: {} };
let pending = 0;

function translateCopy(text) {
  const normalized = text.trim().replace(/\s+/g, ' ');
  if (!normalized) return text;
  let index = 0;
  const replacement = dictionary.copy[normalized] || dictionary.copy[normalized.replace(numbers, () => '[V' + index++ + ']')];
  if (!replacement) return text;
  const values = normalized.match(numbers) ?? [];
  const formatted = replacement.replace(/\[V(\d+)\]/g, (_, position) => values[position] ?? '');
  return (text.match(/^\s*/)?.[0] ?? '') + formatted + (text.match(/\s*$/)?.[0] ?? '');
}

function translate(element, source) {
  const itemName = element.dataset.itemName?.trim().replace(/\s+/g, ' ');
  const name = dictionary.names[itemName];
  if (itemName && name && source.includes(itemName)) {
    return source.replace(itemName, () => name);
  }
  return translateCopy(source);
}

function updateText(node) {
  const element = node.parentElement;
  if (!element || element.closest(blocked) || !/\p{L}/u.test(node.data)) return;
  const old = originalText.get(node);
  const source = old?.localized === node.data ? old.source : node.data;
  const localized = translate(element, source);
  originalText.set(node, { source, localized });
  if (localized !== node.data) node.data = localized;
}

function updateAttributes(element) {
  if (element.closest(blocked)) return;
  const tracked = originalAttributes.get(element) ?? {};
  for (const key of attributes) {
    const current = element.getAttribute(key);
    if (!current) continue;
    const source = tracked[key]?.localized === current ? tracked[key].source : current;
    const localized = translate(element, source);
    tracked[key] = { source, localized };
    if (localized !== current) element.setAttribute(key, localized);
  }
  originalAttributes.set(element, tracked);
}

function applyCopy(root) {
  if (root.nodeType === Node.TEXT_NODE) { updateText(root); return; }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  updateAttributes(root);
  for (const element of root.querySelectorAll('[placeholder],[aria-label],[alt],[title],[content]')) updateAttributes(element);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) updateText(walker.currentNode);
}

function updatePrice(element) {
  const usd = Number(element.dataset.priceUsd);
  const cny = Number(element.dataset.priceCny);
  const price = localizedPrice(usd, currency, language, cny) || translateCopy('Price unavailable');
  if (element.textContent !== price) element.textContent = price;
}

function updatePrices(root = document) {
  if (root.matches?.('[data-price-usd]')) updatePrice(root);
  root.querySelectorAll?.('[data-price-usd]').forEach(updatePrice);
}

function paintControls() {
  controls.querySelector('[data-current-language]').textContent = language.split('-')[0].toUpperCase();
  controls.querySelector('[data-current-currency]').textContent = currency;
  for (const option of controls.querySelectorAll('[data-language],[data-currency]')) {
    option.setAttribute('aria-pressed', String(option.dataset.language === language || option.dataset.currency === currency));
  }
}

async function getJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error('Language unavailable');
  return response.json();
}

async function selectLanguage(code) {
  if (!Object.hasOwn(languages, code)) return;
  const request = ++pending;
  const status = controls.querySelector('[data-preference-status]');
  if (!dictionaries.has(code)) {
    const dictionaryRequest = Promise.all([getJson('/locales/' + code + '.json'), getJson('/locales/products/' + code + '.json')])
      .then(([copy, names]) => ({ copy, names }))
      .catch((error) => {
        dictionaries.delete(code);
        throw error;
      });
    dictionaries.set(code, dictionaryRequest);
  }
  try {
    const selected = await dictionaries.get(code);
    if (request !== pending) return;
    language = code;
    dictionary = selected;
    document.documentElement.lang = language;
    localStorage.setItem(selectedLanguage, language);
    status.textContent = '';
    applyCopy(document.body);
    applyCopy(document.head.querySelector('title'));
    updateAttributes(document.head.querySelector('meta[name=description]'));
    updatePrices();
    paintControls();
  } catch {
    if (request === pending) status.textContent = 'Could not load the selected language. Please try again.';
  }
}

function closePicker(details, focus = false) {
  details.open = false;
  if (focus) details.querySelector('summary').focus();
}

controls.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-language],button[data-currency]');
  if (!button) return;
  closePicker(button.closest('details'), true);
  if (button.dataset.language) void selectLanguage(button.dataset.language);
  if (button.dataset.currency) {
    currency = button.dataset.currency;
    localStorage.setItem(selectedCurrency, currency);
    updatePrices();
    paintControls();
  }
});

document.addEventListener('click', (event) => {
  for (const details of document.querySelectorAll('[data-dropdown][open]')) {
    if (!details.contains(event.target)) closePicker(details);
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const details = document.activeElement?.closest('[data-dropdown][open]');
  if (details) closePicker(details, true);
});

new MutationObserver((changes) => {
  for (const change of changes) {
    if (change.type === 'characterData') updateText(change.target);
    if (change.type === 'attributes') {
      if (change.attributeName === 'data-price-usd' || change.attributeName === 'data-price-cny') updatePrice(change.target);
      else updateAttributes(change.target);
    }
    for (const node of change.addedNodes) {
      applyCopy(node);
      updatePrices(node);
    }
  }
}).observe(document.body, {
  subtree: true, childList: true, characterData: true, attributes: true,
  attributeFilter: [...attributes, 'data-price-usd', 'data-price-cny'],
});

paintControls();
updatePrices();
void selectLanguage(localStorage.getItem(selectedLanguage) || 'en');
