import { priceRetentionMs } from './edge-price-cache.js';

// The authorized main-site feed returns a complete CNY snapshot:
// { generatedAt: "<ISO timestamp>", currency: "CNY", prices: { "<Weidian ID>": 123.45 } }.
const refreshMs = 60_000;
const maxSourceAge = 5 * 60_000;
const maxFeedBytes = 2_000_000;
let latest;
let pending;
let nextCheck = 0;
let savedPrices;
let hydration;

export function priceFeedUrl(env) {
  if (!env.MAIN_PRICE_FEED_URL) return null;
  const url = new URL(env.MAIN_PRICE_FEED_URL);
  const official = url.hostname === 'findspreadsheet.com' || url.hostname.endsWith('.findspreadsheet.com');
  if (!official || url.protocol !== 'https:' || url.username || url.password || url.port || url.hash) {
    throw new Error('Invalid main price feed URL');
  }
  return url;
}

function validAmount(value) {
  return value === null || (Number.isFinite(value) && value > 0);
}

export function parsePriceFeed(data, catalog, now = Date.now()) {
  const generated = typeof data?.generatedAt === 'string' ? Date.parse(data.generatedAt) : NaN;
  if (data?.currency !== 'CNY' || !Number.isFinite(generated) || generated > now + 60_000 ||
      !data.prices || typeof data.prices !== 'object' || Array.isArray(data.prices)) {
    throw new Error('Invalid main price feed');
  }

  const prices = Object.create(null);
  for (const id of catalog.keys()) {
    if (!Object.hasOwn(data.prices, id) || !validAmount(data.prices[id])) {
      throw new Error('Main price feed does not cover the catalog');
    }
    prices[id] = data.prices[id];
  }
  return { prices, generatedAt: new Date(generated).toISOString(), checkedAt: now };
}

function retryDeadline(response, now) {
  const retry = response.headers.get('Retry-After');
  const seconds = Number(retry);
  const announced = retry && Number.isNaN(seconds) ? Date.parse(retry) : 0;
  return Math.max(now + refreshMs, announced || 0, seconds > 0 ? now + seconds * 1000 : 0);
}

async function refresh(url, token, catalog) {
  try {
    const headers = new Headers({ Accept: 'application/json', 'Cache-Control': 'no-cache' });
    if (token) headers.set('Authorization', 'Bearer ' + token);
    const response = await fetch(url, { headers, redirect: 'manual', signal: AbortSignal.timeout(7500) });
    if (!response.ok) {
      nextCheck = retryDeadline(response, Date.now());
      return;
    }
    if (Number(response.headers.get('Content-Length')) > maxFeedBytes) return;
    const text = await response.text();
    if (text.length > maxFeedBytes) return;
    const record = parsePriceFeed(JSON.parse(text), catalog);
    if (latest && record.generatedAt < latest.generatedAt) return;
    latest = record;
    nextCheck = record.checkedAt + refreshMs;
  } catch {
    // Serve the previous complete snapshot through errors and invalid feeds.
  }
}

async function restoreFeed(url, catalog, cache) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(url.href));
  const key = 'bulk-' + Array.from(new Uint8Array(bytes), (part) => part.toString(16).padStart(2, '0')).join('');
  const prior = await cache.read(key);
  const now = Date.now();
  if (Number.isFinite(prior?.nextCheck)) nextCheck = prior.nextCheck;
  const stored = prior?.latest;
  if (Number.isFinite(stored?.checkedAt) && stored.checkedAt <= now && stored.checkedAt > now - priceRetentionMs) {
    try {
      latest = { ...parsePriceFeed({ ...stored, currency: 'CNY' }, catalog, now), checkedAt: stored.checkedAt };
    } catch {
      // The catalog can change between releases. Only complete snapshots are reusable.
    }
  }
  return key;
}

export async function mainPriceFeed(url, token, catalog, cache) {
  hydration ??= restoreFeed(url, catalog, cache);
  const key = await hydration;
  if (!pending && Date.now() >= nextCheck) {
    nextCheck = Date.now() + refreshMs;
    pending = refresh(url, token, catalog).finally(() => {
      cache.write(key, { latest, nextCheck }, Math.max(priceRetentionMs, nextCheck - Date.now()));
      pending = null;
    });
  }
  // Reuse a recent snapshot during network access. Expired snapshots wait for the refresh.
  if (pending && (!latest || Date.now() - latest.checkedAt >= refreshMs)) await pending;

  if (latest && latest.checkedAt > Date.now() - priceRetentionMs) {
    const now = Date.now();
    const fresh = now - latest.checkedAt < refreshMs && now - Date.parse(latest.generatedAt) < maxSourceAge;
    return { ...latest, source: fresh ? 'live' : 'saved' };
  }
  savedPrices ??= Object.fromEntries([...catalog].map(([id, { yuan }]) => [id, validAmount(yuan) ? yuan : null]));
  return { prices: savedPrices, generatedAt: null, checkedAt: null, source: 'saved' };
}
