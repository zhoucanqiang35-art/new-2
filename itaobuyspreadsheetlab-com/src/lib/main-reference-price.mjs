import { checkedPrices, checkedRate, officialUsdAmount, positiveAmount } from './currency.js';
export { officialUsdAmount } from './currency.js';

const api = 'https://api.itaobuy.com';
const ttl = 5 * 60 * 1000;
const maxConcurrent = 3;
const pending = [];
const cache = new Map();
const guestLimitKey = 'itaobuy-price-guest-limit';
const checkedAt = Date.parse('2026-12-09T05:29:00Z');
let guestLimitedUntil = 0;
try {
  guestLimitedUntil = Number(sessionStorage.getItem(guestLimitKey)) || 0;
} catch {
  // Some browsers disable session storage.
}
let usdRate;
let active = 0;

async function officialData(path) {
  const response = await fetch(api + path, { credentials: 'omit', signal: AbortSignal.timeout(10000) });
  if (!response.ok) return null;
  const result = await response.json();
  if (path.startsWith('/product/') && String(result?.code) === '200017') {
    guestLimitedUntil = Date.now() + ttl;
    try {
      sessionStorage.setItem(guestLimitKey, String(guestLimitedUntil));
    } catch {
      // The in-memory limit is still used for this page.
    }
  }
  return result?.success === true ? result.data : null;
}

export function officialUsdRate() {
  if (usdRate && usdRate.expires > Date.now()) return usdRate.value;
  const request = {
    expires: Date.now() + ttl,
    value: officialData('/pay/currentList')
      .then(rates => Array.isArray(rates) ? positiveAmount(rates.find(rate => rate.currency === 'USD')?.rate) : null)
      .catch(() => null)
      .then(rate => {
        if (rate === null && usdRate === request) usdRate = undefined;
        return rate;
      }),
  };
  usdRate = request;
  return request.value;
}

function recentlyCheckedPrice(id, rate = checkedRate) {
  return Date.now() - checkedAt < 24 * 60 * 60 * 1000
    ? officialUsdAmount(checkedPrices.get(id), rate)
    : null;
}

async function quote(id) {
  if (guestLimitedUntil > Date.now()) return recentlyCheckedPrice(id, (await officialUsdRate()) ?? checkedRate);
  const seller = 'https://weidian.com/item.html?itemID=' + id;
  const query = new URLSearchParams({ url: seller });
  const [product, rate] = await Promise.all([
    officialData('/product/item/detail?' + query),
    officialUsdRate(),
  ]);
  if (String(product?.id) === id && product.sourceType === 'wd') {
    const amount = officialUsdAmount(product.price, rate);
    if (amount !== null) return amount;
  }
  return recentlyCheckedPrice(id, rate ?? checkedRate);
}

function releaseRequests() {
  while (active < maxConcurrent && pending.length) {
    const { id, resolve } = pending.shift();
    active++;
    void quote(id).catch(() => recentlyCheckedPrice(id)).then(price => {
      if (price === null) cache.delete(id);
      resolve(price);
    }).finally(() => {
      active--;
      releaseRequests();
    });
  }
}

export function purchasePagePrice(id) {
  if (typeof id !== 'string' || !/^\d{10}$/.test(id)) return Promise.resolve(null);
  const cached = cache.get(id);
  if (cached && cached.expires > Date.now()) return cached.price;
  const price = new Promise(resolve => pending.push({ id, resolve }));
  cache.set(id, { price, expires: Date.now() + ttl });
  releaseRequests();
  return price;
}
