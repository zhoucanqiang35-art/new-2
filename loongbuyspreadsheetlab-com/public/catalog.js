import { read, card, refresh } from './ui.js';

const root = document.getElementById('catalog');
const form = root.querySelector('form');
const input = form.elements.q;
const sortControl = document.getElementById('sort');
const grid = document.getElementById('catalog-grid');
const status = document.getElementById('catalog-status');
const pages = document.getElementById('catalog-pages');
const pageSize = 24;
const catalog = read('/catalog.json');
const available = Array.from(root.querySelectorAll('[data-category]')).map(item => item.dataset.category);
let resultsRevision = 0;

function params() {
 const query = new URLSearchParams(location.search);
 return {
  query: query.get('q') || '',
  category: available.includes(query.get('category')) ? query.get('category') : '',
  sort: ['newest','price-asc','price-desc'].includes(query.get('sort')) ? query.get('sort') : 'default',
  page: Math.max(1, Number.parseInt(query.get('page'), 10) || 1)
 };
}

function href(state) {
 const query = new URLSearchParams(location.search);
 for (const key of ['q','category','sort','page']) query.delete(key);
 if (state.query) query.set('q', state.query);
 if (state.category) query.set('category', state.category);
 if (state.sort !== 'default') query.set('sort', state.sort);
 if (state.page > 1) query.set('page', state.page);
 return '/spreadsheet/' + (query.size ? '?' + query : '');
}

function navigate(update) {
 history.pushState(null,'',href({...params(),...update}));
 render();
}

function showPagination(state, page, maxPage) {
 pages.replaceChildren();
 if (maxPage < 2) return;
 for (const [target,label] of [[page-1,'Previous page'],[page,''],[page+1,'Next page']]) {
  if (!label) {
   const position = document.createElement('span');
   position.textContent = page + ' / ' + maxPage;
   pages.append(position);
  } else if (target > 0 && target <= maxPage) {
   const link = document.createElement('a');
   link.className = 'button secondary';
   link.href = href({...state,page:target});
   link.dataset.page = target;
   link.textContent = label;
   pages.append(link);
  }
 }
}

async function render() {
 const current = ++resultsRevision;
 const state = params();
 input.value = state.query;
 sortControl.value = state.sort;
 for (const link of root.querySelectorAll('[data-category]')) link.setAttribute('aria-current', String(state.category === link.dataset.category));
 root.setAttribute('aria-busy','true');
 try {
  const all = await catalog;
  if (current !== resultsRevision) return;
  const query = (state.query.match(/itemID=(\d+)/i)?.[1] || state.query.normalize('NFKC')).trim().toLowerCase();
  let filtered = all.filter(product => {
   if (state.category && state.category !== product.category) return false;
   const title = window.siteI18n?.productName(product.id, product.name) || product.name;
   return !query || (product.name + ' ' + title + ' ' + product.weidianId + ' ' + product.id).normalize('NFKC').toLowerCase().includes(query);
  });
  if (state.sort === 'newest') filtered.sort((a,b) => Number(b.id)-Number(a.id));
  if (state.sort.startsWith('price-')) {
   const direction = state.sort === 'price-asc' ? 1 : -1;
   const price = product => product.price == null || product.price === '' ? direction*Infinity : Number(product.price);
   filtered.sort((a,b) => direction * (price(a)-price(b)));
  }
  const maxPage = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(state.page, maxPage);
  status.textContent = filtered.length.toLocaleString() + ' finds';
  grid.innerHTML = filtered.length ? filtered.slice((page-1)*pageSize,page*pageSize).map(card).join('') : '<p>No matching products.</p>';
  showPagination(state,page,maxPage);
  refresh(root);
 } catch(error) {
  if (current === resultsRevision) status.textContent = 'Content could not be loaded. Please try again.';
 } finally {
  if (current === resultsRevision) root.removeAttribute('aria-busy');
 }
}

form.addEventListener('submit', event => { event.preventDefault(); navigate({query:input.value.trim(),page:1}); });
sortControl.addEventListener('change', () => navigate({sort:sortControl.value,page:1}));
root.addEventListener('click', event => {
 const link = event.target.closest('a[data-category],a[data-page]');
 if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
 event.preventDefault();
 if (link.hasAttribute('data-category')) navigate({category:link.dataset.category,page:1});
 else { navigate({page:Number(link.dataset.page)}); root.scrollIntoView(); }
});
window.addEventListener('popstate',render);
document.addEventListener('site-language-changed',render);
render();
