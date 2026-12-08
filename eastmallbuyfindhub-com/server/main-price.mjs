const origin = 'https://findspreadsheet.com';
const priceRoute = '/api/main-price';
const validId = /^\d{10}$/;
const validPath = /^\/[a-z0-9-]+\/[a-z0-9-]+-\d+-*\.html$/i;
const pending = new Map();
const prices = new Map();
const freshness = 120_000;
const retained = 24 * 60 * 60 * 1000;
let catalog;
let retryAt = 0;

export function listingPrice(html, id, path) {
  const identity = html.match(/class="product-id"[^>]*>\s*ID:\s*(\d+)/);
  const detail = html.match(/<div\s+class="product-price"([^>]*)>([\s\S]*?)<\/div>/);
  const cart = html.match(/<button\b[^>]*\bdata-cart-price="([\d.]+)"[^>]*\bdata-cart-url="([^"]+)"[^>]*\bdata-cart-weidian="(\d+)"/i);
  if (identity?.[1] !== id || cart?.[3] !== id || !detail || /data-currency="USD"/i.test(detail[1])) return null;
  if (!URL.canParse(cart[2], origin) || new URL(cart[2], origin).href !== new URL(path, origin).href) return null;
  const text = detail[2].replace(/<span\b[^>]*class="original-price"[^>]*>[\s\S]*?<\/span>/gi, '')
    .replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
  if (!/^(?:[¥￥]\s*)?\d[\d,]*(?:\.\d+)?$/.test(text)) return null;
  const amount = Number(text.replace(/[¥￥,\s]/g, ''));
  return Number.isFinite(amount) && amount > 0 && amount === Number(cart[1]) ? amount : null;
}

async function readListing(id, path) {
  try {
    const response = await fetch(new URL(path, origin), {
      redirect: 'manual',
      headers: {Accept: 'text/html'},
      signal: AbortSignal.timeout(7500),
    });
    if (response.status === 429 || response.status === 403) {
      const retry = response.headers.get('Retry-After');
      const now = Date.now();
      const requested = Number(retry) > 0 ? now + Number(retry) * 1000 : Date.parse(retry) || 0;
      retryAt = Math.max(retryAt, now + 60_000, requested);
    }
    const yuan = response.ok ? listingPrice(await response.text(), id, path) : null;
    if (yuan === null) return null;
    if (prices.size >= 512) prices.delete(prices.keys().next().value);
    prices.set(id, {yuan, expires: Date.now() + freshness});
    return yuan;
  } catch {
    return null;
  }
}

function listingPaths(request, env) {
  catalog ??= env.ASSETS.fetch(new Request(new URL('/data/catalog.json', request.url)))
    .then(async (response) => {
      if (!response.ok) throw new Error('Catalog unavailable');
      return new Map((await response.json()).map(({weidianId, sourcePath, price}) => [weidianId, {path: sourcePath, snapshot: Number(price)}]));
    }).catch((error) => {
      catalog = undefined;
      throw error;
    });
  return catalog;
}

function unavailable() {
  const headers = {'Cache-Control': 'no-store'};
  if (retryAt > Date.now()) headers['Retry-After'] = String(Math.ceil((retryAt - Date.now()) / 1000));
  return Response.json({error: 'Main price unavailable'}, {status: 503, headers});
}

function quote(id, yuan, source, maxAge = 0) {
  const headers = {'Cache-Control': maxAge > 0 ? 'public, max-age=' + maxAge : 'no-store'};
  if (source !== 'live' && retryAt > Date.now()) headers['Retry-After'] = String(Math.ceil((retryAt - Date.now()) / 1000));
  return Response.json({id, yuan, source}, {headers});
}

function cacheKey(request, id) {
  const key = new URL('/_price-cache', request.url);
  key.searchParams.set('id', id);
  return new Request(key);
}

async function readCached(key) {
  try {
    return await (await globalThis.caches?.default?.match(key))?.json();
  } catch {
    return null;
  }
}

function saveCached(ctx, key, data) {
  const cache = globalThis.caches?.default;
  if (cache && ctx) ctx.waitUntil(cache.put(key, Response.json(data, {
    headers: {'Cache-Control': 'public, max-age=' + retained / 1000},
  })).catch(() => {}));
}

async function mainPrice(request, env, ctx) {
  const id = new URL(request.url).searchParams.get('id');
  if (!validId.test(id ?? '')) return new Response('Invalid product', {status: 400});
  const paths = await listingPaths(request, env).catch(() => null);
  if (paths === null) return unavailable();
  const item = paths.get(id);
  if (!item || !validPath.test(item.path)) return new Response('Product not found', {status: 404});
  const now = Date.now();
  const memory = prices.get(id);
  if (memory?.expires > now) return quote(id, memory.yuan, 'live', Math.floor((memory.expires - now) / 1000));

  const key = cacheKey(request, id);
  const previous = await readCached(key);
  if (previous?.checkedAt + freshness > now) {
    return quote(id, previous.yuan, 'live', Math.floor((previous.checkedAt + freshness - now) / 1000));
  }
  const cooldownKey = cacheKey(request, 'upstream-cooldown');
  const sharedCooldown = await readCached(cooldownKey);
  retryAt = Math.max(retryAt, sharedCooldown?.retryAt ?? 0);

  function fallback() {
    if (previous?.checkedAt + retained > now) return quote(id, previous.yuan, 'verified-cache');
    if (Number.isFinite(item.snapshot) && item.snapshot > 0) return quote(id, item.snapshot, 'catalog-snapshot');
    return unavailable();
  }

  let lookup = pending.get(id);
  if (!lookup) {
    if (now < retryAt || pending.size >= 4) return fallback();
    lookup = readListing(id, item.path).finally(() => pending.delete(id));
    pending.set(id, lookup);
  }
  const yuan = await lookup;
  if (yuan === null) {
    if (retryAt > (sharedCooldown?.retryAt ?? now)) saveCached(ctx, cooldownKey, {retryAt});
    return fallback();
  }
  saveCached(ctx, key, {yuan, checkedAt: Date.now()});
  return quote(id, yuan, 'live', freshness / 1000);
}

export default {
  fetch(request, env, ctx) {
    if (new URL(request.url).pathname !== priceRoute) return env.ASSETS.fetch(request);
    if (request.method !== 'GET') return new Response('Method not allowed', {status: 405});
    return mainPrice(request, env, ctx);
  },
};
