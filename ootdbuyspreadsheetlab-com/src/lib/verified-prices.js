import { referencePrice } from './shared.js';

const storageKey = 'ootdbuy-verified-prices';
const ttl = 24 * 60 * 60 * 1000;
const refreshInterval = 2 * 60 * 1000;
const maxEntries = 96;
const isPrice = (value) => Number.isFinite(value) && value > 0;
const isId = (id) => /^\d{8,15}$/.test(id);

function readPrices() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey) || '[]');
    if (!Array.isArray(saved)) return new Map();
    return new Map(saved.filter((entry) => Array.isArray(entry) && isId(entry[0]) &&
      isPrice(entry[1]?.yuan) && Number.isFinite(entry[1]?.verifiedAt)));
  } catch {
    return new Map();
  }
}

let prices = readPrices();

export function recentPrice(id, maxAge = ttl) {
  const entry = prices.get(id);
  const age = entry ? Date.now() - entry.verifiedAt : Infinity;
  return age >= 0 && age < maxAge ? entry.yuan : undefined;
}

export function needsPriceRefresh(id) {
  return recentPrice(id, refreshInterval) === undefined;
}

export function catalogPrice(item) {
  return recentPrice(item.id) ?? referencePrice(item);
}

export function rememberPrice(id, yuan) {
  if (!isId(id) || !isPrice(yuan)) return;
  const merged = new Map([...prices, ...readPrices()]);
  merged.set(id, { yuan, verifiedAt: Date.now() });
  const cutoff = Date.now() - ttl;
  prices = new Map([...merged].filter(([, value]) => value.verifiedAt > cutoff)
    .sort((a, b) => b[1].verifiedAt - a[1].verifiedAt).slice(0, maxEntries));
  try {
    window.localStorage.setItem(storageKey, JSON.stringify([...prices]));
  } catch {
    // The prices remain usable in this tab when storage is disabled.
  }
}

function updateCardPrices() {
  for (const node of document.querySelectorAll('[data-card-price-id]')) {
    const yuan = recentPrice(node.dataset.cardPriceId) ?? (node.dataset.snapshotPrice || '');
    const value = String(yuan);
    if (node.dataset.priceCny !== value) node.dataset.priceCny = value;
  }
}

if (typeof window !== 'undefined') {
  updateCardPrices();
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    prices = new Map([...prices, ...readPrices()]);
    updateCardPrices();
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== storageKey && event.key !== null) return;
    prices = readPrices();
    updateCardPrices();
    window.dispatchEvent(new Event('verified-prices-changed'));
  });
}
