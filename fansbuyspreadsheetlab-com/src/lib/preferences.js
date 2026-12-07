import { applyPageCopy, setCopy } from './page-copy.js';
import { controlLabel } from './locale-controls.js';
import { interfaceLabel } from './locale-interface.js';
import { languages, euroRates, keys, money, ratesDate } from './locale.js';

import { translateProduct, translateVariant } from './product-copy.js';

const preferenceKey = 'fansbuy-lab-preferences';

function readPreferences() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(preferenceKey)); } catch {}
  const lang = Object.hasOwn(languages, saved?.lang) ? saved.lang : 'en';
  const currency = Object.hasOwn(euroRates, saved?.currency) ? saved.currency : 'USD';
  return { lang, currency };
}

let { lang, currency } = readPreferences();

const translations = Object.fromEntries(Object.entries(languages).map(([code, [, , row]]) => [code, row.split('|')]));

export function translate(key) {
  return translations[lang][keys.indexOf(key)] ?? interfaceLabel(lang, key) ?? controlLabel(lang, key) ?? key;
}

export function setLabel(node, key) {
  node.dataset.t = key;
  node.textContent = translate(key);
}
export function currentProductName(name, path) {
  return translateProduct(name, lang, path);
}

function renderProductName(node) {
  const name = currentProductName(node.dataset.productName, node.dataset.productPath);
  if (node.tagName === 'TITLE') setCopy(node, '[V0] | FansBuy Spreadsheet Lab', name);
  else node.textContent = name;
}

export function setProductName(node, name, path) {
  node.dataset.productName = name;
  node.dataset.productPath = path;
  renderProductName(node);
}

export function currentVariantLabel(label) {
  return translateVariant(label, lang);
}

function renderVariantLabel(node) {
  const label = currentVariantLabel(node.dataset.variantLabel);
  if (node.tagName === 'BUTTON') {
    node.title = label;
    node.setAttribute('aria-label', label);
  }
  if (node.dataset.variantImage !== 'true') node.textContent = label;
}

export function setVariantLabel(node, label, hasImage = false) {
  node.dataset.variantLabel = label;
  node.dataset.variantImage = String(hasImage);
  renderVariantLabel(node);
}

export function paintPrice(node, value) {
  if (!String(value ?? '').trim() || !Number.isFinite(Number(value))) return;
  node.dataset.cny = String(value);
  node.textContent = money(value, lang, currency);
  node.title = currency === 'USD' || currency === 'CNY'
    ? translate('reference') + ' · FindSpreadsheet'
    : translate('reference') + ' · ECB ' + ratesDate;
}
function apply(forceCopy = false) {
  const languageChanged = document.documentElement.lang !== lang;
  document.documentElement.lang = lang;
  for (const node of document.querySelectorAll('[data-t]')) node.textContent = translate(node.dataset.t);
  for (const node of document.querySelectorAll('[data-t-placeholder]')) node.placeholder = translate(node.dataset.tPlaceholder);
  for (const node of document.querySelectorAll('[data-cny]')) paintPrice(node,node.dataset.cny);
  for (const node of document.querySelectorAll('[data-product-name]')) renderProductName(node);
  for (const node of document.querySelectorAll('[data-variant-label]')) renderVariantLabel(node);
  const langButton = document.querySelector('[data-active-language]');
  langButton.textContent = languages[lang][0];
  langButton.setAttribute('aria-label', translate('language') + ': ' + languages[lang][0]);
  const currencyButton = document.querySelector('[data-active-currency]');
  currencyButton.textContent = currency;
  currencyButton.setAttribute('aria-label', translate('currency') + ': ' + currency);
  for (const button of document.querySelectorAll('[data-language]')) button.setAttribute('aria-pressed', String(button.dataset.language === lang));
  for (const button of document.querySelectorAll('[data-currency]')) button.setAttribute('aria-pressed', String(button.dataset.currency === currency));
  if (languageChanged || forceCopy) void applyPageCopy(lang);
}
const selectors = Array.from(document.querySelectorAll('.preferences details'));
for (const details of selectors) {
  details.querySelector('summary').addEventListener('click', () => {
    for (const other of selectors) if (other !== details) other.open = false;
  });
}
document.querySelector('.preferences').addEventListener('click', event => {
  const button = event.target.closest('[data-language], [data-currency]');
  if (!button) return;
  if (button.dataset.language) {
    lang = button.dataset.language;
  } else {
    currency = button.dataset.currency;
  }
  const details = button.closest('details');
  details.open = false;
  try { localStorage.setItem(preferenceKey, JSON.stringify({ lang, currency })); } catch {}
  apply(Boolean(button.dataset.language));
  details.querySelector('summary').focus({ preventScroll: true });
});
document.addEventListener('click', event => {
  if (!event.target.closest('.preferences')) for (const details of selectors) details.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  for (const details of selectors) if (details.open) {
    details.open = false;
    details.querySelector('summary').focus();
  }
});
function refreshPreferences() {
  ({ lang, currency } = readPreferences());
  apply();
}

window.addEventListener('pageshow', event => {
  if (event.persisted) refreshPreferences();
});
window.addEventListener('storage', event => {
  if (event.key === preferenceKey || event.key === null) refreshPreferences();
});
apply();
if (lang === 'en') void applyPageCopy(lang);
