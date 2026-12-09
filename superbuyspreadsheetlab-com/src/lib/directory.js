import { lookupId, selectProducts, sorts } from './catalog.js';
import { loadCatalog, makeElement, showCards } from './cards.js';

const directory = document.querySelector('[data-directory]');
const state = new URLSearchParams(location.search);
const q = (state.get('q') || '').trim().slice(0, 200);
const cat = directory.dataset.category;
const requestedSort = state.get('sort');
const sort = Object.hasOwn(sorts, requestedSort) ? requestedSort : 'latest';
const page = Math.max(1, Math.min(10000, Number.parseInt(state.get('page'), 10) || 1));
const results = document.querySelector('#catalog-results');
const status = document.querySelector('#catalog-status');
const pager = document.querySelector('#catalog-pager');
const sorter = document.querySelector('#sort');
const field = directory.querySelector('[name=q]');
const batch = 24;
sorter.value = sort;
field.value = q;

function pageHref(target, order = sort, filter = q) {
  const next = new URLSearchParams();
  if (filter) next.set('q', filter);
  if (order !== 'latest') next.set('sort', order);
  if (target > 1) next.set('page', target);
  const string = next.toString();
  return location.pathname + (string ? '?' + string : '');
}

field.form.addEventListener('submit', (event) => {
  event.preventDefault();
  location.assign(pageHref(1, sort, field.value.trim()));
});
sorter.addEventListener('change', () => location.assign(pageHref(1, sorter.value)));

function showPager(hasNext) {
  pager.replaceChildren();
  const indicator = makeElement('span', '', 'Page ' + page);
  const add = (label, value) => {
    const link = makeElement('a', 'button outline', label);
    link.href = pageHref(value);
    pager.append(link);
  };
  if (page > 1) add('Previous', page - 1);
  pager.append(indicator);
  if (hasNext) add('Next', page + 1);
}

async function liveResults(catalog) {
  const upstreamParams = new URLSearchParams({ q, cat, page: String(page) });
  const response = await fetch('/api/catalog?' + upstreamParams, { signal: AbortSignal.timeout(9500) });
  if (!response.ok) throw new Error('Source unavailable');
  const { items, hasNext, discarded } = await response.json();
  const byPath = new Map(catalog.map((item) => [item.path, item]));
  const matched = items.flatMap((item) => {
    const snapshot = byPath.get(item.path);
    return snapshot ? [{ ...snapshot, name: item.name, date: item.date, views: item.views, image: snapshot.image.startsWith('/') ? snapshot.image : item.image }] : [];
  });
  if (items.length && !matched.length) throw new Error('Source page could not be matched');
  return { matched, hasNext, partial: matched.length !== items.length || discarded > 0 };
}

function showSnapshot(catalog) {
  const records = selectProducts(catalog, { q, cat, sort });
  const visible = records.slice((page - 1) * batch, page * batch);
  showCards(results, visible);
  status.textContent = visible.length ? records.length.toLocaleString('en-US') + ' matching listings · Findspreadsheet snapshot' : 'No matching listings on this page.';
  showPager(page * batch < records.length);
}

async function render() {
  const prefersLive = sort === 'latest' && !lookupId(q) && !(q && cat);
  status.textContent = 'Loading the Findspreadsheet catalog snapshot…';
  if (q || page !== 1 || sort !== 'latest') results.replaceChildren();
  const catalog = await loadCatalog();
  showSnapshot(catalog);
  if (!prefersLive) return;
  try {
    const { matched, hasNext, partial } = await liveResults(catalog);
    if (partial) return;
    showCards(results, matched);
    status.textContent = matched.length ? matched.length + ' Findspreadsheet results' : 'No matching listings found on Findspreadsheet.';
    showPager(hasNext);
  } catch {
    // The snapshot is already visible and remains usable.
  }
}

render().catch(() => {
  status.textContent = results.children.length ? 'The catalog could not refresh. Showing the listings already loaded.' : 'The catalog could not load. Reload this page to try again.';
});
