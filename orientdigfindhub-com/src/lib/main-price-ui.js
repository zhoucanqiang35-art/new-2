import { feedPrice, feedRefreshMs, loadMainPriceFeed } from './main-price-feed.js';
import { pausePriceChecks, priceChecksPaused, rememberVerifiedPrice, verifiedPrice } from './main-price-cache.js';

const checks = new Map();
const queued = [];
const freshness = 120_000;
let active = 0;

function checkPrice(id) {
  const prior = checks.get(id);
  if (prior?.expires > Date.now()) return prior.result;
  if (priceChecksPaused()) return Promise.resolve(null);
  const entry = { expires: Infinity };
  entry.result = new Promise((resolve) => queued.push({ id, entry, resolve }));
  checks.set(id, entry);
  pump();
  return entry.result;
}

async function readPrice(id) {
  try {
    const response = await fetch('/api/main-price?id=' + id, { signal: AbortSignal.timeout(10_000) });
    if (!response.ok) {
      pausePriceChecks(Number(response.headers.get('Retry-After')) || 15);
      return null;
    }
    const quote = await response.json();
    if (quote.id !== id || !['live', 'saved'].includes(quote.source)) return null;
    pausePriceChecks(quote.retry);
    if (!Number.isFinite(quote.yuan) || quote.yuan <= 0) return null;
    rememberVerifiedPrice(id, quote);
    return quote;
  } catch {
    pausePriceChecks(15);
    return null;
  }
}

function pump() {
  while (active < 2 && queued.length) {
    const { id, entry, resolve } = queued.shift();
    if (priceChecksPaused()) {
      checks.delete(id);
      resolve(null);
      continue;
    }
    active++;
    void readPrice(id).then((quote) => {
      if (quote?.source === 'live') entry.expires = quote.checkedAt + freshness;
      else checks.delete(id);
      resolve(quote);
    }).finally(() => {
      active--;
      pump();
    });
  }
}

export function observeMainPrice(onUpdate) {
  const visible = new Set();
  function show(element, yuan, source) {
    if (!element.isConnected) return;
    element.dataset.mainPriceSource = source;
    const value = String(yuan ?? '');
    if (element.dataset.priceCny === value) return;
    element.dataset.priceCny = value;
    onUpdate(element);
  }

  async function sync(element) {
    if (!element.isConnected || document.hidden) return;
    const id = element.dataset.mainPriceId;
    if (!/^\d{8,15}$/.test(id)) return;
    await loadMainPriceFeed();
    if (!element.isConnected) return;
    const shared = feedPrice(id);
    if (shared) {
      show(element, shared.yuan, shared.source);
      return;
    }
    const existing = verifiedPrice(id);
    if (existing) show(element, existing.yuan, Date.now() - existing.checkedAt < freshness ? 'live' : 'saved');
    const quote = await checkPrice(id);
    const latest = verifiedPrice(id);
    if (latest && (!quote || latest.checkedAt > (quote.checkedAt || 0))) {
      show(element, latest.yuan, Date.now() - latest.checkedAt < freshness ? 'live' : 'saved');
    } else if (quote) {
      show(element, quote.yuan, quote.source);
    } else if (element.dataset.mainPriceSource === 'live') {
      element.dataset.mainPriceSource = 'saved';
    }
  }

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting && target.isConnected) {
        visible.add(target);
        void sync(target);
      } else {
        visible.delete(target);
      }
    }
  }, { rootMargin: '100px' });

  function refreshVisible() {
    if (!document.hidden) visible.forEach((element) => void sync(element));
  }

  document.addEventListener('visibilitychange', refreshVisible);
  window.addEventListener('pageshow', refreshVisible);
  window.setInterval(refreshVisible, feedRefreshMs);

  return {
    watch(element) {
      const shared = feedPrice(element.dataset.mainPriceId);
      const recent = shared ? null : verifiedPrice(element.dataset.mainPriceId);
      if (shared) show(element, shared.yuan, shared.source);
      if (recent) show(element, recent.yuan, Date.now() - recent.checkedAt < freshness ? 'live' : 'saved');
      if (element.matches('.detail-price')) {
        visible.add(element);
        void sync(element);
      } else observer.observe(element);
    },
    unwatch(element) {
      observer.unobserve(element);
      visible.delete(element);
    },
  };
}
