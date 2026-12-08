import { fetchPriceFeed, parsePriceFeed, priceFeedUrl } from './price-feed.js';

const origin = 'https://findspreadsheet.com';
const listingPath = /^\/[a-z0-9-]+\/[a-z0-9-]+-\d+-*\.html$/i;
const itemId = /^\d{8,15}$/;
const freshPriceMs = 5 * 60_000;
const freshBulkPriceMs = 60_000;
const freshQcMs = 60 * 60_000;
const freshEmptyQcMs = 15 * 60_000;
const retainMs = 2 * 24 * 60 * 60_000;
const inFlight = new Map();
const cooldowns = new Map();
const hotEntries = new Map();
let activeRequests = 0;
let catalogIndex;

function cooldownEnd(value, now) {
  const seconds = Number(value);
  if (value && Number.isFinite(seconds) && seconds > 0) return now + seconds * 1000;
  const date = Date.parse(value);
  return date > now ? date : now + 120_000;
}

async function lookup(cache, key) {
  const hot = hotEntries.get(key);
  if (hot?.expiresAt > Date.now()) return hot.data;
  if (hot) hotEntries.delete(key);
  try {
    return await (await cache?.match(key))?.json();
  } catch {
    return undefined;
  }
}

async function persist(cache, key, data, ttl) {
  if (hotEntries.size >= 256) hotEntries.delete(hotEntries.keys().next().value);
  hotEntries.set(key, { data, expiresAt: Date.now() + ttl * 1000 });
  try {
    await cache?.put(key, Response.json(data, { headers: { 'Cache-Control': 'public, max-age=' + ttl } }));
  } catch {
    // The origin response remains usable when regional cache storage is unavailable.
  }
}

async function upstream(path, type) {
  const response = await fetch(new URL(path, origin).href, {
    redirect: 'manual',
    signal: AbortSignal.timeout(6500),
    headers: { Accept: type },
  });
  if (!response.ok) return { status: response.status, retryAfter: response.headers.get('Retry-After') };
  return { data: type === 'application/json' ? await response.json() : await response.text() };
}

async function getFeed({ cache, url, name, identity, path, type, validate, freshness, context, read = () => upstream(path, type) }) {
  const key = new URL('/_findspreadsheet-cache/v2/' + name + '/' + identity, url);
  const cooldownKey = new URL('/_findspreadsheet-cache/v2/limit/' + name, url);
  const cached = await lookup(cache, key.href);
  const now = Date.now();
  const saved = cached?.value && Number.isFinite(cached.checkedAt) && now - cached.checkedAt < retainMs ? cached : null;
  if (saved && now - saved.checkedAt < freshness(saved.value)) return { ...saved, state: 'fresh' };
  const limitedUntil = Math.max(cooldowns.get(name) || 0, (await lookup(cache, cooldownKey.href))?.until || 0);
  const fallback = saved ? { ...saved, state: 'stale' } : { value: null, checkedAt: null, state: 'unavailable' };
  if (limitedUntil > now) return { ...fallback, retryAfter: Math.ceil((limitedUntil - now) / 1000) };

  let work = inFlight.get(key.href);
  if (!work) {
    if (activeRequests >= 4) return fallback;
    activeRequests += 1;
    async function backOff(until) {
      cooldowns.set(name, Math.max(cooldowns.get(name) || 0, until));
      const retryAfter = Math.ceil((until - Date.now()) / 1000);
      await persist(cache, cooldownKey.href, { until }, retryAfter);
      return { ...fallback, retryAfter };
    }
    work = (async () => {
      try {
        const result = await read();
        if (result.status === 429 || result.status === 403 || (name === 'bulk-price' && result.status)) {
          return await backOff(cooldownEnd(result.retryAfter, Date.now()));
        }
        const value = validate(result.data, saved?.value);
        if (!value) return name === 'bulk-price' ? await backOff(Date.now() + freshBulkPriceMs) : fallback;
        const entry = { value, checkedAt: Date.now() };
        await persist(cache, key.href, entry, retainMs / 1000);
        return { ...entry, state: 'verified' };
      } catch {
        return name === 'bulk-price' ? await backOff(Date.now() + freshBulkPriceMs) : fallback;
      } finally {
        activeRequests -= 1;
        inFlight.delete(key.href);
      }
    })();
    inFlight.set(key.href, work);
  }
  if (saved && context?.waitUntil) {
    context.waitUntil(work);
    return fallback;
  }
  return work;
}

export function listingPrice(html, id, path) {
  if (typeof html !== 'string') return null;
  const identity = html.match(/class="product-id"[^>]*>\s*ID:\s*(\d+)/);
  const price = html.match(/<div\s+class="product-price"([^>]*)>([\s\S]*?)<\/div>/);
  const cart = html.match(/<button\b[^>]*\bdata-cart-price="([\d.]+)"[^>]*\bdata-cart-url="([^"]+)"[^>]*\bdata-cart-weidian="(\d+)"/i);
  if (identity?.[1] !== id || cart?.[3] !== id || !price || /data-currency="USD"/i.test(price[1])) return null;
  if (!URL.canParse(cart[2], origin) || new URL(cart[2], origin).href !== new URL(path, origin).href) return null;
  const amount = price[2].replace(/<span\b[^>]*class="original-price"[^>]*>[\s\S]*?<\/span>/gi, '')
    .replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
  if (!/^(?:[¥￥]\s*)?\d[\d,]*(?:\.\d+)?$/.test(amount)) return null;
  const yuan = Number(amount.replace(/[¥￥,\s]/g, ''));
  return Number.isFinite(yuan) && yuan > 0 && yuan === Number(cart[1]) ? yuan : null;
}

function photoUrl(input) {
  try {
    const url = new URL(input, origin);
    return input && url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export function warehousePhotos(data, id) {
  if (String(data?.itemId) !== id || data.platform !== 'weidian' || data.degraded) return null;
  if (data.status === 'none' || data.status === 'pending') return { status: data.status, images: [] };
  if (data.status !== 'ready' || !Array.isArray(data.images)) return null;
  const images = data.images.slice(0, 24).flatMap((record) => {
    const url = photoUrl(record?.display);
    return url ? [{ display: url, video: Boolean(record.isVideo || record.mimeType?.startsWith('video/')) }] : [];
  });
  return images.length ? { status: 'ready', images } : null;
}

async function catalogPaths(env, url) {
  if (catalogIndex) return catalogIndex;
  try {
    const response = await env.ASSETS.fetch(new Request(new URL('/data/catalog.json', url)));
    if (!response.ok) return null;
    const items = await response.json();
    catalogIndex ??= new Map(items.map(({ id, path }) => [id, path]));
    return catalogIndex;
  } catch {
    return null;
  }
}

function bulkPriceSnapshot(cache, context, url, env, paths) {
  const source = priceFeedUrl(env.MAIN_PRICE_FEED_URL);
  if (!source) return null;
  return getFeed({
    cache, context, url, name: 'bulk-price', identity: 'catalog', freshness: () => freshBulkPriceMs,
    read: () => fetchPriceFeed(source, env.MAIN_PRICE_FEED_TOKEN),
    validate(data, previous) {
      const value = parsePriceFeed(data, paths);
      return value && (!previous || value.generatedAt >= previous.generatedAt) ? value : null;
    },
  });
}

async function priceQuote(cache, context, url, id, path, env, paths) {
  const bulk = await bulkPriceSnapshot(cache, context, url, env, paths);
  if (bulk && Object.hasOwn(bulk.value?.prices ?? {}, id)) {
    return { ...bulk, value: bulk.value.prices[id] };
  }
  return getFeed({ cache, url, context, name: 'price', identity: id + path, path, type: 'text/html',
    validate: (value) => listingPrice(value, id, path), freshness: () => freshPriceMs });
}

function quoteFields(price) {
  return { price: price.value, priceCheckedAt: price.checkedAt, priceState: price.state };
}

function quoteResponse(data, state, retryAfter) {
  return Response.json(data, { headers: {
    'Cache-Control': 'no-store',
    'X-Source-State': state,
    ...(retryAfter ? { 'Retry-After': String(retryAfter) } : {}),
  } });
}

async function mainProduct(request, env, cache, context) {
  const url = new URL(request.url);
  const id = url.searchParams.get('id') ?? '';
  if (!itemId.test(id)) return Response.json({ error: 'Invalid product' }, { status: 400 });
  const paths = await catalogPaths(env, url);
  if (!paths) return Response.json({ error: 'Catalog unavailable' }, { status: 503 });
  const path = paths.get(id);
  if (!path || !listingPath.test(path)) return Response.json({ error: 'Product not found' }, { status: 404 });
  const suppliedPath = url.searchParams.get('path');
  if (suppliedPath !== null && suppliedPath !== path) {
    return Response.json({ error: 'Product path mismatch' }, { status: 400 });
  }

  if (url.pathname === '/api/main-price') {
    const price = await priceQuote(cache, context, url, id, path, env, paths);
    return quoteResponse({ id, ...quoteFields(price) }, 'price-' + price.state, price.retryAfter);
  }

  const [price, qc] = await Promise.all([
    priceQuote(cache, context, url, id, path, env, paths),
    getFeed({ cache, url, context, name: 'qc', identity: id, path: '/qcradar-qc.php?item=' + id, type: 'application/json',
      validate: (value) => warehousePhotos(value, id),
      freshness: (value) => value.status === 'ready' ? freshQcMs : freshEmptyQcMs }),
  ]);
  return quoteResponse({
    id, ...quoteFields(price), qc: qc.value, qcCheckedAt: qc.checkedAt, qcState: qc.state,
  }, 'price-' + price.state + ', qc-' + qc.state, Math.max(price.retryAfter || 0, qc.retryAfter || 0));
}

async function mainPrices(request, env, cache, context) {
  if (!env.MAIN_PRICE_FEED_URL) return new Response(null, { status: 204, headers: { 'Cache-Control': 'public, max-age=60' } });
  const url = new URL(request.url);
  const paths = await catalogPaths(env, url);
  const bulk = paths && await bulkPriceSnapshot(cache, context, url, env, paths);
  if (!bulk?.value) {
    return new Response(null, {
      status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': String(bulk?.retryAfter ?? 60) },
    });
  }
  return quoteResponse({ ...bulk.value, checkedAt: bulk.checkedAt }, bulk.state, bulk.retryAfter);
}

export default {
  fetch(request, env, context) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/main-prices') {
      if (request.method !== 'GET') return new Response('Method not allowed', { status: 405 });
      return mainPrices(request, env, globalThis.caches?.default, context);
    }
    if (pathname === '/api/main-product' || pathname === '/api/main-price') {
      if (request.method !== 'GET') return new Response('Method not allowed', { status: 405 });
      return mainProduct(request, env, globalThis.caches?.default, context);
    }
    return env.ASSETS.fetch(request);
  },
};
