import {referenceLabel} from './archive-label.js';
import { catalog } from './browser.js';
import { productPath, source as mainSite, price } from './shared.js';
import { qcId } from './qc-id.js';
const panel = document.querySelector('[data-qc]');
const form = panel.querySelector('form');
const status = panel.querySelector('[data-qc-status]');
const results = panel.querySelector('[data-qc-results]');
const retry = panel.querySelector('[data-qc-retry]');
const source = panel.querySelector('[data-qc-source]');
let activeRequest;
let currentItem;
let snapshot;

function readSnapshot() {
  snapshot ??= fetch('/data/qc-preview.json').then((response) => {
    if (!response.ok) throw new Error('QC lookup failed');
    return response.json();
  }).catch((error) => {
    snapshot = undefined;
    throw error;
  });
  return snapshot;
}

function photoLink(photo, index) {
  const link = document.createElement('a');
  link.href = photo.display;
  link.target = '_blank';
  link.rel = 'noopener';
  if (photo.video) {
    link.textContent = 'Open warehouse video ' + (index + 1);
  } else {
    const image = document.createElement('img');
    image.src = photo.thumbnail;
    image.alt = 'Warehouse inspection photo ' + (index + 1);
    image.loading = 'eager';
    image.decoding = 'async';
    link.append(image);
  }
  return link;
}

async function showListing(id, signal) {
  const match = panel.querySelector('[data-match]');
  match.hidden = true;
  match.replaceChildren();
  try {
    const {items} = await catalog();
    if (signal.aborted) return;
    const item = items.find(entry=>entry.id === id);
    if (!item) return;
    const photo = document.createElement('img');
    photo.src = item.image;
    photo.alt = '';
    photo.onerror = () => { photo.hidden = true; };
    const info=document.createElement('div');
    const name=document.createElement('strong');
    name.dataset.productName=item.category;name.dataset.titleId=item.id;
    name.textContent=item.name;
    const amount=document.createElement('strong');
    amount.dataset.priceId=item.id;amount.dataset.priceCny=item.price;
    amount.textContent=price(item.price);
    const product=document.createElement('a');
    product.href=productPath(id);
    product.textContent='View product';
    const original=document.createElement('a');
    original.href=mainSite+item.path;
    original.textContent='Original Findspreadsheet listing';
    info.append(name,amount,product,original);
    match.append(photo,info);
    match.hidden=false;
  } catch { /* The archive still works without the catalog. */ }
}
async function lookup(id) {
  activeRequest?.abort();
  const controller = new AbortController();
  activeRequest = controller;
  currentItem = id;
  if (form) {
    void showListing(id, controller.signal);
    panel.querySelector('.qc-response').hidden=false;
    panel.querySelector('[data-qc-number]').textContent='#'+id;
  }
  retry.hidden = true;
  if (source) {
    source.href = 'https://weidian.com/item.html?itemID=' + encodeURIComponent(id);
    source.hidden = false;
  }
  results.replaceChildren();
  delete results.dataset.reference;
  status.textContent = 'Checking saved photos…';
  try {
    const records = await readSnapshot();
    const data = Object.hasOwn(records, id) ? records[id] : { status: 'none', archived: true, images: [] };
    controller.signal.throwIfAborted();
    if (data.status === 'ready' && data.images.length) {
      results.replaceChildren(...data.images.map(photoLink));
      status.textContent = data.images.length + ' warehouse QC records from Findspreadsheet.'
        + ' Showing archived photos.';
    } else if (data.status === 'none') {
      const refs=await fetch('/data/inspection-refs.json?v=21').then(r=>r.json())
      controller.signal.throwIfAborted()
      if(Object.hasOwn(refs,id)){
        results.dataset.reference='true'
        status.textContent=referenceLabel(refs[id][0],true)
        results.replaceChildren(...refs[id].map(url=>{const a=photoLink({display:url,thumbnail:url},0);a.firstChild.alt='Archived reference photo';return a}))
        return
      }
      status.textContent = data.archived
        ? 'No archived photos for this ID in this preview. Check the original Findspreadsheet listing for updates.'
        : 'Findspreadsheet has no warehouse QC photos for this item at the moment.';
    } else {
      status.textContent = 'Warehouse QC for this item is still being checked. Try again later.';
    }
  } catch {
    if (controller.signal.aborted) return;
    status.textContent = 'Could not load QC photos. Please try again or check the original Findspreadsheet listing.';
    retry.hidden = false;
  }
}

retry.addEventListener('click', () => void lookup(currentItem));
if (form) {
  const tabs=panel.querySelectorAll('[data-group]');
  const archive=panel.querySelectorAll('[data-kind]');
  for(const button of tabs) button.addEventListener('click',()=>{
    const group=button.dataset.group;
    for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab===button));
    for(const card of archive)card.hidden=Boolean(group && card.dataset.kind!==group);
  });
  const input = form.elements.namedItem('item');
  const error = panel.querySelector('.qc-error');
  function search(value) {
    const id = qcId(value);
    error.hidden = Boolean(id);
    input.setAttribute('aria-invalid', String(!id));
    if (!id) {
      activeRequest?.abort();
      panel.querySelector('.qc-response').hidden = true;
      input.focus();
      return;
    }
    input.value = id;
    history.replaceState(null, '', '?item=' + id);
    void lookup(id);
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    search(input.value);
  });
  input.addEventListener('input', () => {
    activeRequest?.abort();
    history.replaceState(null, '', location.pathname);
    error.hidden = true;
    input.removeAttribute('aria-invalid');
    panel.querySelector('.qc-response').hidden = true;
  });
  const initial = new URLSearchParams(location.search).get('item');
  if (initial) search(initial);
}
