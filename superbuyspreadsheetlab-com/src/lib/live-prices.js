import { formatPrice, toUsd } from './catalog.js';

const cardSelector = '[data-refresh-price][data-price-path]';
const queue = [];
const known = new WeakSet();
const requests = new Map();
const concurrency = 3;
let active = 0;

export function applyListingPrice(element, listing) {
  const usd = listing.usd ?? toUsd(listing.price);
  if (!(usd > 0)) return false;
  if (listing.price > 0) element.dataset.priceCny = listing.price;
  else delete element.dataset.priceCny;
  element.dataset.priceUsd = usd;
  element.textContent = formatPrice(usd);
  return true;
}

function requestPrice(id, path) {
  const key = id + ':' + path;
  if (!requests.has(key)) {
    const query = new URLSearchParams({ id, path });
    requests.set(key, fetch('/api/listing?' + query, { signal: AbortSignal.timeout(9500) }).then(async (response) => {
      if (!response.ok) throw new Error('Findspreadsheet price unavailable');
      return response.json();
    }).finally(() => {
      requests.delete(key);
    }));
  }
  return requests.get(key);
}

function drain() {
  while (active < concurrency && queue.length) {
    const card = queue.shift();
    if (!card.isConnected) continue;
    active += 1;
    const { refreshPrice: id, pricePath: path } = card.dataset;
    const price = card.querySelector('[data-price-usd]');
    const note = card.querySelector('[data-price-note]');
    requestPrice(id, path).then((listing) => {
      if (!card.isConnected) return;
      if (applyListingPrice(price, listing)) note.hidden = true;
    }).catch(() => {}).finally(() => {
      active -= 1;
      drain();
    });
  }
}

const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    observer.unobserve(entry.target);
    queue.push(entry.target);
  }
  drain();
}, { rootMargin: '140px' });

function observeCards(root) {
  const cards = root.matches?.(cardSelector) ? [root] : root.querySelectorAll?.(cardSelector) ?? [];
  for (const card of cards) {
    if (known.has(card)) continue;
    known.add(card);
    observer.observe(card);
  }
}

observeCards(document);
new MutationObserver((changes) => {
  for (const change of changes) {
    for (const node of change.addedNodes) observeCards(node);
  }
}).observe(document.body, { subtree: true, childList: true });
