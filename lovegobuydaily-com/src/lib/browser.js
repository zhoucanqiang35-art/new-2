import {popular,hasBrand} from './brands.js'
import { categoryNames, price, productPath, productImage } from './shared.js';

async function loadItems(){
  if(typeof DecompressionStream==='function'){
    try{
      const response=await fetch(__DAILY_ITEMS__,{cache:'force-cache'});
      if(response.ok)return await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json();
    }catch { /* Older engines can still use the original catalog. */ }
  }
  const response=await fetch('/data/catalog.json');
  if(!response.ok)throw Error('Catalog unavailable');
  return response.json();
}

let catalogRequest;
export function catalog() {
  catalogRequest ??= loadItems().then((items) => {
    for(const item of items)item.brands=popular.filter(b=>hasBrand(item.id,b))
    return {items};
  }).catch((error) => {
    catalogRequest = undefined;
    throw error;
  });
  return catalogRequest;
}

export function makeCard(item) {
  const card = document.createElement('article');
  card.className = 'card';
  card.innerHTML = '<a class="card-link"><div class="card-image"><img width="360" height="300" loading="lazy" decoding="async"></div><div class="card-text"><small></small><h3></h3><strong></strong></div></a>';
  card.querySelector('a').href = productPath(item.id);
  const image = card.querySelector('img');
  if (item.qcCount > 0) {
    const badge = document.createElement('span');
    badge.className='qc-count';
    badge.dataset.catalogCopy='';
    badge.textContent='QC · '+item.qcCount;
    image.before(badge);
  }
  if(item.fallback) image.dataset.altSrc=item.fallback;
  image.src = productImage(item);
  image.alt = item.name;
  image.dataset.productName = item.category; image.dataset.titleId=item.id;
  card.querySelector('small').textContent = categoryNames[item.category] || 'Finds';
  const title = card.querySelector('h3');
  title.dataset.productName = item.category; title.dataset.titleId=item.id;
  title.textContent = item.name;
  const amount = card.querySelector('strong');
  amount.dataset.priceId=item.id;amount.dataset.priceCny = item.price;
  amount.textContent = price(item.price);
  return card;
}
