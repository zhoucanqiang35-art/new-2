import { edgePriceCache, priceRetentionMs } from './edge-price-cache.js';
import { mainPriceFeed, priceFeedUrl } from './price-feed.js';

const mainSite = 'https://findspreadsheet.com';
const priceRoute = '/api/main-price';
const feedRoute = '/api/main-prices';
const validId = /^\d{8,15}$/;
const validListing = /^\/[a-z0-9-]+\/[a-z0-9-]+-\d+-*\.html$/i;
let catalogIndex;
let retryAt = 0;
let upstreamRequests = 0;
const inFlight = new Map();
const lastVerified = new Map();
const freshness = 120_000;

export function listingPrice(html, id, path) {
  const identity = html.match(/class="product-id"[^>]*>\s*ID:\s*(\d+)/);
  const price = html.match(/<div\s+class="product-price"([^>]*)>([\s\S]*?)<\/div>/);
  const cart = html.match(/<button\b[^>]*\bdata-cart-price="([\d.]+)"[^>]*\bdata-cart-url="([^"]+)"[^>]*\bdata-cart-weidian="(\d+)"/i);
  if (identity?.[1] !== id || cart?.[3] !== id || !price || /data-currency="USD"/i.test(price[1])) return null;
  if (!URL.canParse(cart[2], mainSite) || new URL(cart[2], mainSite).href !== new URL(path, mainSite).href) return null;
  const amount = price[2].replace(/<span\b[^>]*class="original-price"[^>]*>[\s\S]*?<\/span>/gi, '')
    .replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
  if (!/^(?:[¥￥]\s*)?\d[\d,]*(?:\.\d+)?$/.test(amount)) return null;
  const yuan = Number(amount.replace(/[¥￥,\s]/g, ''));
  return Number.isFinite(yuan) && yuan > 0 && yuan === Number(cart[1]) ? yuan : null;
}

async function readListing(id, path, cache) {
  upstreamRequests++;
  try {
    const response = await fetch(new URL(path, mainSite), {
      redirect: 'manual',
      headers: { Accept: 'text/html' },
      signal: AbortSignal.timeout(7500),
    });
    if (response.status === 429 || response.status === 403) {
      const retryAfter = response.headers.get('Retry-After');
      const seconds = Number(retryAfter);
      const now = Date.now();
      const date = retryAfter && Number.isNaN(seconds) ? Date.parse(retryAfter) : 0;
      retryAt = Math.max(retryAt, now + 60_000, date || 0, seconds > 0 ? now + seconds * 1000 : 0);
      cache.write('listing-cooldown', { retryAt }, retryAt - now);
    }
    if (!response.ok) return null;
    const yuan = listingPrice(await response.text(), id, path);
    if (yuan === null) return null;
    if (lastVerified.size >= 512) lastVerified.delete(lastVerified.keys().next().value);
    const checkedAt = Date.now();
    const record = { yuan, checkedAt, expires: checkedAt + freshness };
    lastVerified.set(id, record);
    cache.write('product-' + id + path, { yuan, checkedAt });
    return record;
  } catch {
    return null;
  } finally {
    upstreamRequests--;
    inFlight.delete(id);
  }
}

function indexListings(request, env) {
  catalogIndex ??= env.ASSETS.fetch(new Request(new URL('/data/catalog.json', request.url)))
    .then(async (response) => {
      if (!response.ok) throw new Error('Catalog unavailable');
      return new Map((await response.json()).map(({ id, path, price, detailPrice }) => [id, { path, yuan: detailPrice ?? price }]));
    }).catch((error) => {
      catalogIndex = undefined;
      throw error;
    });
  return catalogIndex;
}

function quote(id, yuan, source, maxAge, retry = 0, checkedAt = null) {
  return Response.json({ id, yuan, source, retry, checkedAt }, { headers: { 'Cache-Control': 'public, max-age=' + maxAge } });
}

function savedQuote(id, yuan) {
  const retry = Math.max(2, Math.ceil((retryAt - Date.now()) / 1000));
  const recent = lastVerified.get(id);
  const existing = recent?.checkedAt > Date.now() - priceRetentionMs ? recent : null;
  const amount = existing?.yuan ?? yuan;
  return quote(id, Number.isFinite(amount) && amount > 0 ? amount : null, 'saved', Math.min(30, retry), retry, existing?.checkedAt);
}

async function priceFeedResponse(request, env, cache, singleItem) {
  if (!env.MAIN_PRICE_FEED_URL) return new Response(null, { status: 204, headers: { 'Cache-Control': 'public, max-age=60' } });
  try {
    const url = priceFeedUrl(env);
    const catalog = await indexListings(request, env);
    if (singleItem && !catalog.has(singleItem)) return new Response('Product not found', { status: 404 });
    const snapshot = await mainPriceFeed(url, env.MAIN_PRICE_FEED_TOKEN, catalog, cache);
    // Site caches can reuse one response briefly, while the worker refreshes from the source every minute.
    if (singleItem) return quote(singleItem, snapshot.prices[singleItem], snapshot.source, 15, 0, snapshot.checkedAt);
    return Response.json(snapshot, { headers: { 'Cache-Control': 'public, max-age=15' } });
  } catch {
    return Response.json({ error: 'Main price feed unavailable' }, {
      status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '60' },
    });
  }
}

async function mainPrice(request, env, cache) {
  const id = new URL(request.url).searchParams.get('id');
  if (!id || !validId.test(id)) return new Response('Invalid product', { status: 400 });
  if (env.MAIN_PRICE_FEED_URL) return priceFeedResponse(request, env, cache, id);
  const catalog = await indexListings(request, env).catch(() => null);
  if (!catalog) return Response.json({ error: 'Catalog unavailable' }, {
    status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '15' },
  });
  const product = catalog.get(id);
  if (!product || !validListing.test(product.path)) return new Response('Product not found', { status: 404 });

  const now = Date.now();
  let cached = lastVerified.get(id);
  if (!cached || cached.expires <= now) {
    const [stored, cooldown] = await Promise.all([cache.read('product-' + id + product.path), cache.read('listing-cooldown')]);
    if (Number.isFinite(cooldown?.retryAt)) retryAt = Math.max(retryAt, cooldown.retryAt);
    if (Number.isFinite(stored?.checkedAt) && stored.checkedAt <= now && stored.checkedAt > now - priceRetentionMs &&
        Number.isFinite(stored.yuan) && stored.yuan > 0 && stored.checkedAt > (lastVerified.get(id)?.checkedAt ?? 0)) {
      if (lastVerified.size >= 512) lastVerified.delete(lastVerified.keys().next().value);
      lastVerified.set(id, { ...stored, expires: stored.checkedAt + freshness });
    }
    cached = lastVerified.get(id);
  }
  if (cached?.expires > now) {
    return quote(id, cached.yuan, 'live', Math.floor((cached.expires - now) / 1000), 0, cached.checkedAt);
  }
  let lookup = inFlight.get(id);
  if (!lookup) {
    if (Date.now() < retryAt || upstreamRequests >= 4) return savedQuote(id, product.yuan);
    lookup = readListing(id, product.path, cache);
    inFlight.set(id, lookup);
  }
  const result = await lookup;
  return result === null ? savedQuote(id, product.yuan) : quote(id, result.yuan, 'live', 120, 0, result.checkedAt);
}

export default {
  fetch(request, env, context) {
    const { pathname } = new URL(request.url);
    if (pathname !== priceRoute && pathname !== feedRoute) return env.ASSETS.fetch(request);
    if (request.method !== 'GET') return new Response('Method not allowed', { status: 405 });
    const cache = edgePriceCache(request, context);
    return pathname === feedRoute ? priceFeedResponse(request, env, cache) : mainPrice(request, env, cache);
  },
};
