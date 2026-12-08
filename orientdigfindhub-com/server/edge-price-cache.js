export const priceRetentionMs = 24 * 60 * 60_000;
let cacheRequest;

async function priceCache() {
  if (!globalThis.caches?.open) return null;
  cacheRequest ??= globalThis.caches.open('orientdig-main-prices-v1').catch(() => {
    cacheRequest = undefined;
    return null;
  });
  return cacheRequest;
}

export function edgePriceCache(request, context) {
  const key = (name) => new Request(new URL('/__price-state/' + encodeURIComponent(name), request.url));
  return {
    async read(name) {
      try {
        return await (await (await priceCache())?.match(key(name)))?.json() ?? null;
      } catch {
        return null;
      }
    },
    write(name, value, ttl = priceRetentionMs) {
      if (!context?.waitUntil) return;
      context.waitUntil((async () => {
        const cache = await priceCache();
        if (!cache) return;
        await cache.put(key(name), Response.json(value, {
          headers: { 'Cache-Control': 'public, max-age=' + Math.max(1, Math.ceil(ttl / 1000)) },
        }));
      })().catch(() => {}));
    },
  };
}
