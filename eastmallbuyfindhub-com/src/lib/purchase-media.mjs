const source = 'https://findspreadsheet.com/api/Goods/getSkuData';
const ttl = 5 * 60 * 1000;
const maxConcurrent = 3;
const pending = [];
const cache = new Map();
let active = 0;

async function releaseRequests() {
  while (active < maxConcurrent && pending.length) {
    const {id, resolve} = pending.shift();
    active++;
    const url = new URL(source);
    url.searchParams.set('weidian_id', id);
    void fetch(url, {credentials: 'omit', signal: AbortSignal.timeout(6500)})
      .then(async response => {
        if (!response.ok) return null;
        const item = await response.json();
        return String(item?.weidian_id) === id ? item : null;
      })
      .catch(() => null)
      .then(item => {
        if (item === null) cache.delete(id);
        resolve(item);
      })
      .finally(() => {
        active--;
        void releaseRequests();
      });
  }
}

export function mainProductData(id) {
  if (typeof id !== 'string' || !/^\d{10}$/.test(id)) return Promise.resolve(null);
  const cached = cache.get(id);
  if (cached && cached.expires > Date.now()) return cached.item;
  const item = new Promise(resolve => pending.push({id, resolve}));
  cache.set(id, {item, expires: Date.now() + ttl});
  void releaseRequests();
  return item;
}
