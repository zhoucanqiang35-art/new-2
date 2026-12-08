import { feedPrice } from './main-price-feed.js';
import { savedMainPrice } from './shared.js';

const key = 'orientdig-findhub-verified-prices';
const retryKey = 'orientdig-findhub-main-price-retry';
const maxAge = 30 * 60_000;
const clockTolerance = 5 * 60_000;

function load(key) {
  try {
    return JSON.parse(sessionStorage.getItem(key));
  } catch {
    return null;
  }
}

function save(key, value) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The in-memory copy still works when storage is disabled.
  }
}

const entries = new Map(Object.entries(load(key) || {}));
let retryAt = Number(load(retryKey)) || 0;

export function verifiedPrice(id, now = Date.now()) {
  const quote = entries.get(id);
  return quote && Number.isFinite(quote.yuan) && quote.yuan > 0 &&
    Number.isFinite(quote.checkedAt) && quote.checkedAt <= now + clockTolerance && now - quote.checkedAt < maxAge
    ? quote : null;
}

export function rememberVerifiedPrice(id, quote) {
  const now = Date.now();
  const previous = verifiedPrice(id, now);
  if (!/^\d{8,15}$/.test(id) || !Number.isFinite(quote.yuan) || quote.yuan <= 0 ||
      !Number.isFinite(quote.checkedAt) || quote.checkedAt > now + clockTolerance ||
      now - quote.checkedAt >= maxAge || (previous && previous.checkedAt > quote.checkedAt)) return;

  entries.delete(id);
  entries.set(id, { yuan: quote.yuan, checkedAt: quote.checkedAt });
  for (const stored of entries.keys()) if (!verifiedPrice(stored, now)) entries.delete(stored);
  while (entries.size > 96) entries.delete(entries.keys().next().value);
  save(key, Object.fromEntries(entries));
}

export function currentMainPrice(item) {
  const shared = feedPrice(item.id);
  return shared ? shared.yuan : verifiedPrice(item.id)?.yuan ?? savedMainPrice(item);
}

export function priceChecksPaused() {
  return retryAt > Date.now();
}

export function pausePriceChecks(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return;
  retryAt = Math.max(retryAt, Date.now() + seconds * 1000);
  save(retryKey, retryAt);
}
