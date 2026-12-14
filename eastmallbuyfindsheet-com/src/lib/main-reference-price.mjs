const source = '/api/product-media';
const ttl = 5 * 60 * 1000;
const maxConcurrent = 3;
const pending = [];
const cache = new Map();
let active = 0;

async function releaseRequests() {
  while (active < maxConcurrent && pending.length) {
    const {id, path, resolve} = pending.shift();
    active++;
    const url = new URL(source, location.origin);
    url.search = new URLSearchParams({type: 'price', id, path});
    void fetch(url, {credentials: 'omit', signal: AbortSignal.timeout(6500)})
      .then(async response => {
        if (!response.ok) return null;
        const item = await response.json();
        const price = typeof item?.price === 'number' || typeof item?.price === 'string' ? Number(item.price) : NaN;
        return String(item?.id) === id && Number.isFinite(price) && price > 0 ? price : null;
      })
      .catch(() => null)
      .then(price => {
        if (price === null) cache.delete(id);
        resolve(price);
      })
      .finally(() => {
        active--;
        void releaseRequests();
      });
  }
}

export function mainReferencePrice(id, path) {
  if (typeof id !== 'string' || !/^\d{10}$/.test(id)) return Promise.resolve(null);
  const cached = cache.get(id);
  if (cached && cached.expires > Date.now()) return cached.price;
  const price = new Promise(resolve => pending.push({id, path, resolve}));
  cache.set(id, {price, expires: Date.now() + ttl});
  void releaseRequests();
  return price;
}

export async function refreshReferencePrice(node, sellerId, path, update) {
  if (!node) return;
  const yuan = await mainReferencePrice(sellerId, path);
  if (yuan !== null && node.isConnected) update(node, yuan);
}
