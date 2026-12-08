import { catalog, makeCard } from './browser.js';
import { catalogPageSize, selectProducts } from './shared.js';
import { verifiedPrice } from './verified-prices.js';

const panel = document.querySelector('[data-catalog]');
const form = panel.querySelector('form');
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
let requestId = 0;
let page = 1;
let priceSortTimer;

async function render(updateUrl = false) {
  const currentRequest = ++requestId;
  results.setAttribute('aria-busy', 'true');
  try {
    const { items } = await catalog();
    if (currentRequest !== requestId) return;
    const pricedItems = sort.value.startsWith('price-') ? items.map((item) => {
      const current = verifiedPrice(item.id);
      return current === null ? item : { ...item, detailPrice: current };
    }) : items;
    const matches = selectProducts(pricedItems, { query: query.value, category: category.value, sort: sort.value });
    const pages = Math.max(1, Math.ceil(matches.length / catalogPageSize));
    page = Math.min(pages, Math.max(1, page));
    const start = (page - 1) * catalogPageSize;
    results.hidden = false;
    results.replaceChildren(...matches.slice(start, start + catalogPageSize).map(makeCard));
    status.textContent = matches.length ? matches.length.toLocaleString('en-US') + ' products' : 'No products found. Try another search or category.';
    pagination.hidden = pages < 2;
    previous.disabled = page <= 1;
    next.disabled = page >= pages;
    pageLabel.textContent = 'Page ' + page + ' of ' + pages;
    for (const link of categoryLinks) {
      if (link.dataset.catalogCategory === category.value) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    if (updateUrl) {
      const url = new URL(location.href);
      url.search = '';
      if (query.value.trim()) url.searchParams.set('q', query.value.trim());
      if (category.value !== panel.dataset.category) url.searchParams.set('category', category.value);
      if (sort.value !== 'latest') url.searchParams.set('sort', sort.value);
      if (page > 1) url.searchParams.set('page', String(page));
      if (url.href !== location.href) history.pushState(null, '', url);
    }
  } catch {
    if (currentRequest !== requestId) return;
    status.textContent = 'The catalog could not load. Select Search to retry.';
  } finally {
    if (currentRequest === requestId) results.removeAttribute('aria-busy');
  }
}

function readUrl(initial = false) {
  const params = new URLSearchParams(location.search);
  query.value = (params.get('q') || '').slice(0, 240);
  category.value = params.get('category') ?? panel.dataset.category;
  if (category.selectedIndex < 0) category.value = panel.dataset.category;
  sort.value = params.get('sort') || 'latest';
  if (!sort.value) sort.value = 'latest';
  page = Number.parseInt(params.get('page'), 10) || 1;
  if (initial) {
    if (!query.value.trim() && category.value === panel.dataset.category && sort.value === 'latest' && page === 1) return;
    results.hidden = true;
    pagination.hidden = true;
    status.textContent = 'Loading matching products…';
  }
  void render();
}
function updateFilters() {
  page = 1;
  void render(true);
}
form.addEventListener('submit', (event) => { event.preventDefault(); updateFilters(); });
category.addEventListener('change', updateFilters);
sort.addEventListener('change', updateFilters);
previous.addEventListener('click', () => { page -= 1; void render(true); });
next.addEventListener('click', () => { page += 1; void render(true); });
window.addEventListener('popstate', () => readUrl());
results.addEventListener('bbdbuy-price-updated', () => {
  if (!sort.value.startsWith('price-')) return;
  clearTimeout(priceSortTimer);
  priceSortTimer = setTimeout(() => void render(), 180);
});
document.addEventListener('bbdbuy-price-batch-updated', () => {
  if (sort.value.startsWith('price-')) void render();
});
readUrl(true);
