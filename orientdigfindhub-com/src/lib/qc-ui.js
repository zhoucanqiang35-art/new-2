import { catalog, makeCard } from './browser.js';
import { weidianId } from './shared.js';

const panel = document.querySelector('[data-qc]');
const form = panel.querySelector('form');
const input = form.elements.namedItem('item');
const status = panel.querySelector('[data-qc-status]');
const results = panel.querySelector('[data-qc-results]');
const retry = panel.querySelector('[data-qc-retry]');
const source = panel.querySelector('[data-qc-source]');
const fallback = panel.querySelector('[data-qc-fallback]');
const product = panel.querySelector('[data-qc-product]');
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
    image.addEventListener('error', () => {
      // Keep the original QC media link usable when the thumbnail fails.
      link.textContent = 'Warehouse inspection photo ' + (index + 1);
    }, { once: true });
    link.append(image);
  }
  return link;
}

async function showProduct(id, signal) {
  try {
    const { items } = await catalog();
    signal.throwIfAborted();
    const item = items.find((entry) => entry.id === id);
    if (!item) return;
    product.replaceChildren(makeCard(item));
    fallback.hidden = false;
  } catch {
    // The original Weidian listing remains available.
  }
}

function resetResults() {
  retry.hidden = true;
  fallback.hidden = true;
  product.replaceChildren();
  results.replaceChildren();
  source.hidden = true;
}

async function lookup(id) {
  activeRequest?.abort();
  const controller = new AbortController();
  const { signal } = controller;
  activeRequest = controller;
  currentItem = id;
  resetResults();
  source.href = 'https://weidian.com/item.html?itemID=' + encodeURIComponent(id);
  source.hidden = false;
  status.textContent = 'Checking Findspreadsheet for warehouse QC…';
  try {
    const records = await readSnapshot();
    const data = Object.hasOwn(records, id) ? records[id] : null;
    signal.throwIfAborted();
    if (data?.status === 'ready' && data.images.length) {
      results.replaceChildren(...data.images.map(photoLink));
      status.textContent = data.images.length + ' warehouse QC records from Findspreadsheet.'
        + (data.archived ? ' Showing archived photos.' : '');
      return;
    }
    status.textContent = data?.status === 'pending'
      ? 'Warehouse QC for this item is still being checked. Try again later.'
      : 'Findspreadsheet has no warehouse QC photos for this item in the preview snapshot.';
  } catch {
    if (signal.aborted) return;
    status.textContent = 'Could not load QC photos. Please try again or check the original Findspreadsheet listing.';
    retry.hidden = false;
  }
  void showProduct(id, signal);
}

retry.addEventListener('click', () => void lookup(currentItem));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const id = weidianId(input.value);
  if (!id) {
    activeRequest?.abort();
    resetResults();
    const url = new URL(location.href);
    url.searchParams.delete('item');
    history.replaceState(null, '', url);
    status.textContent = 'Enter your product’s Weidian item ID.';
    input.focus();
    return;
  }
  const url = new URL(location.href);
  url.searchParams.set('item', id);
  history.replaceState(null, '', url);
  void lookup(id);
});

const initialId = weidianId(new URLSearchParams(location.search).get('item') || '');
if (initialId) {
  input.value = initialId;
  void lookup(initialId);
}
