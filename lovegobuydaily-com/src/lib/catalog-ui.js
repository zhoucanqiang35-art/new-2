import { subscribeLocale } from './locale-state.js';
import { catalog, makeCard } from './browser.js';
import { translateProduct } from './product-copy.js';
import { translateCopy } from './locales.js';
import { categoryNames, under30, catalogPageSize, selectProducts } from './shared.js';

import {hasBrand} from './brands.js';
const panel = document.querySelector('[data-catalog]');
const reset = panel.querySelector('[data-reset]');
const empty = panel.querySelector('[data-empty]');
const form = panel.querySelector('form');
const refsOnly=panel.querySelector('[data-refs-only]');
const qcOnly=panel.querySelector('[data-qc-only]');
const budget=panel.querySelector('[data-budget]');
const query = form.elements.q;
const category = form.elements.category;
const sort = form.elements.sort;
const results = panel.querySelector('[data-results]');
const status = panel.querySelector('[data-status]');
const pagination = panel.querySelector('[data-pagination]');
const previous = pagination.querySelector('[data-previous]');
const next = pagination.querySelector('[data-next]');
const pageLabel = pagination.querySelector('[data-page]');
const categoryLinks = document.querySelectorAll('[data-catalog-category]');
let localizedName;
let requestId = 0;
let page = 1;
let initialized = false;
subscribeLocale(({language, dictionary}) => {
  const names = new Map();
  localizedName = language === 'en' ? undefined : item => {
    if (!names.has(item.id)) names.set(item.id,translateProduct(item.name, language, translateCopy(categoryNames[item.category], dictionary), dictionary, item.id));
    return names.get(item.id);
  };
  if (initialized && query.value.trim()) void render();
});

async function render(updateUrl = false) {
  const currentRequest = ++requestId;
  results.setAttribute('aria-busy', 'true');
  try {
    for (const link of categoryLinks) {
      const target = new URL(link.href);
      if(budget.checked)target.searchParams.set('budget',budget.value);else target.searchParams.delete('budget');
      if(refsOnly.checked)target.searchParams.set('refs','1');else target.searchParams.delete('refs');
      if(qcOnly.checked)target.searchParams.set('qc','1');else target.searchParams.delete('qc');
      if (query.value.trim()) target.searchParams.set('q',query.value.trim()); else target.searchParams.delete('q');
      if (sort.value !== 'latest') target.searchParams.set('sort',sort.value); else target.searchParams.delete('sort');
      if(document.documentElement.lang!=='en')target.searchParams.set('lang',document.documentElement.lang);
      else target.searchParams.delete('lang');
      link.setAttribute('href',target.pathname+target.search+target.hash);
      if (link.dataset.catalogCategory === category.value) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    const { items } = await catalog();
    if (currentRequest !== requestId) return;
    items.forEach(item=>item.currentUsd=dollar(item));
    const visible = items.filter(item => (!panel.dataset.brand || hasBrand(item.id,panel.dataset.brand)) && (!refsOnly.checked || item.hasReference) && (!qcOnly.checked || item.qcCount > 0) && (!budget.checked || item.currentUsd<Number(budget.value)));
    const matches = selectProducts(visible, { query: query.value, localizedName, category:category.value, sort: sort.value });
    reset.hidden=!(refsOnly.checked || qcOnly.checked || budget.checked || query.value.trim() || sort.value!=='latest' || category.value!==panel.dataset.category || page>1);
    empty.hidden=matches.length>0;
    const pages = Math.max(1, Math.ceil(matches.length / catalogPageSize));
    page = Math.min(pages, Math.max(1, page));
    const start = (page - 1) * catalogPageSize;
    results.replaceChildren(...matches.slice(start, start + catalogPageSize).map(makeCard));
    if(refsOnly.checked)for(const link of results.querySelectorAll('.card-link'))link.hash='warehouse-qc'
    status.textContent = matches.length === 1 ? '1 product' : matches.length ? matches.length.toLocaleString('en-US') + ' products' : 'No products found. Try another search or category.';
    pagination.hidden = pages < 2;
    previous.disabled = page <= 1;
    next.disabled = page >= pages;
    pageLabel.textContent = 'Page ' + page + ' of ' + pages;
    if (updateUrl) {
      const url = new URL(location.href);
      url.search = '';
      if(document.documentElement.lang!=='en')url.searchParams.set('lang',document.documentElement.lang);
      if(refsOnly.checked)url.searchParams.set('refs','1');
      if(qcOnly.checked)url.searchParams.set('qc','1');
      if(budget.checked)url.searchParams.set('budget',budget.value);
      if (query.value.trim()) url.searchParams.set('q', query.value.trim());
      if (category.value !== panel.dataset.category) url.searchParams.set('category', category.value);
      if (sort.value !== 'latest') url.searchParams.set('sort', sort.value);
      if (page > 1) url.searchParams.set('page', String(page));
      if (url.href !== location.href) history.pushState(null, '', url);
    }
  } catch {
    if (currentRequest === requestId) {
      status.textContent = 'The catalog could not load. Select Search to retry.';
      results.replaceChildren();
      pagination.hidden = true;
      empty.hidden=true;
    }
  } finally {
    if (currentRequest === requestId) {
      results.removeAttribute('aria-busy');
      panel.removeAttribute('data-initial-filter');
    }
  }
}

function readUrl(initial = false) {
  const params = new URLSearchParams(location.search);
  qcOnly.checked=params.get('qc')==='1';
  refsOnly.checked=!qcOnly.checked && params.get('refs')==='1';
  budget.value=['10','20','30','50'].includes(params.get('budget'))?params.get('budget'):'30';budget.checked=params.has('budget');panel.querySelector('[data-cap]').dataset.limit=budget.value;
  window.dispatchEvent(new Event('budget-change'));
  query.value = (params.get('q') || '').slice(0, 240);
  category.value = params.get('category') ?? panel.dataset.category;
  if (category.selectedIndex < 0) category.value = panel.dataset.category;
  sort.value = params.get('sort') || 'latest';
  if (!sort.value) sort.value = 'latest';
  page = Number.parseInt(params.get('page'), 10) || 1;
  if (initial && category.value===panel.dataset.category) for(const link of categoryLinks){if(link.dataset.catalogCategory===category.value)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')}
  if (initial && !refsOnly.checked && !qcOnly.checked && !budget.checked && !query.value.trim() && category.value === panel.dataset.category && sort.value === 'latest' && page === 1) {
    panel.removeAttribute('data-initial-filter');
    return;
  }
  void render();
}
function updateFilters() {
  page = 1;
  void render(true);
}
reset.addEventListener('click',()=>{
  refsOnly.checked=qcOnly.checked=budget.checked=false;
  budget.value='30';
  panel.querySelector('[data-cap]').dataset.limit=budget.value;
  window.dispatchEvent(new Event('budget-change'));
  query.value='';
  category.value=panel.dataset.category;
  sort.value='latest';
  updateFilters();
  // Focusing the search input would immediately reopen the search dialog.
  status.tabIndex = -1;
  status.focus({preventScroll:true});
});
qcOnly.addEventListener('change',()=>{if(qcOnly.checked)refsOnly.checked=false;updateFilters()});
refsOnly.addEventListener('change',()=>{if(refsOnly.checked)qcOnly.checked=false;updateFilters()});
budget.addEventListener('change',updateFilters);
form.addEventListener('submit', (event) => { event.preventDefault(); updateFilters(); });
category.addEventListener('change', updateFilters);
sort.addEventListener('change', updateFilters);
async function goPage(delta) {
  page += delta;
  await render(true);
  status.tabIndex=-1;
  status.focus({preventScroll:true});
  status.scrollIntoView?.({block:'start'});
}
previous.addEventListener('click', () => void goPage(-1));
next.addEventListener('click', () => void goPage(1));
window.addEventListener('popstate', () => readUrl());
readUrl(true);
initialized=true;

import {dollar} from './live.js'
window.addEventListener('fits-price',()=>{if(budget.checked||sort.value.startsWith('price-'))void render()})

// Keep rail movement local to the category list, including on filter changes.
const rail = document.querySelector('#category-rail');
if (rail) {
  const controls = rail.previousElementSibling;
  const [back, forward] = controls.querySelectorAll('button');
  const rtl = () => getComputedStyle(rail).direction === 'rtl';
  function syncRail() {
    const limit = rail.scrollWidth - rail.clientWidth;
    controls.hidden = limit <= 1;
    back.disabled = Math.abs(rail.scrollLeft) < 1;
    forward.disabled = Math.abs(rail.scrollLeft) >= limit - 1;
  }
  function revealSelection() {
    const current = rail.querySelector('[aria-current]');
    if (current?.dataset.catalogCategory) {
      const rect = current.getBoundingClientRect(), edge = rail.getBoundingClientRect();
      rail.scrollBy({left:rect.left-edge.left+(rect.width-edge.width)/2});
    } else rail.scrollLeft = 0;
    syncRail();
  }
  for (const [button,delta] of [[back,-1],[forward,1]]) {
    button.onclick = () => rail.scrollBy({
      left: (rtl()?-1:1)*delta*Math.max(120,rail.clientWidth-100),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
    });
  }
  rail.addEventListener('scroll', syncRail, {passive:true});
  new ResizeObserver(syncRail).observe(rail);
  new MutationObserver(changes=>{
    if(changes.some(c=>c.oldValue!==c.target.getAttribute('aria-current')))revealSelection();
  }).observe(rail,{subtree:true,attributes:true,attributeOldValue:true,attributeFilter:['aria-current']});
  revealSelection();
}
