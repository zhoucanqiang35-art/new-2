import { batchPrice, batchRefreshMs, refreshPriceBatch, rememberVerifiedPrice, verifiedPrice } from './verified-prices.js';

const selector = '.card [data-price-item]';
const requests = new Map();
const queue = [];
const freshness = 5 * 60_000;
const maxConcurrent = 2;
const maxChecksPerPage = 48;
let active = 0;
let started = 0;
let pausedUntil = 0;

async function requestPrice(id) {
  try {
    const response = await fetch('/api/main-price?' + new URLSearchParams({ id }), {
      signal: AbortSignal.timeout(8500),
    });
    const retryAfter = Number(response.headers.get('Retry-After'));
    if (retryAfter > 0) pausedUntil = Math.max(pausedUntil, Date.now() + retryAfter * 1000);
    if (!response.ok) {
      pausedUntil = Math.max(pausedUntil, Date.now() + 30_000);
      return null;
    }
    const quote = await response.json();
    if (quote.id !== id || !Number.isFinite(quote.price) || quote.price <= 0) {
      pausedUntil = Math.max(pausedUntil, Date.now() + 30_000);
      return null;
    }
    rememberVerifiedPrice(id, quote.price, quote.priceCheckedAt);
    return verifiedPrice(id);
  } catch {
    pausedUntil = Math.max(pausedUntil, Date.now() + 30_000);
    return null;
  }
}

function pump() {
  while (active < maxConcurrent && queue.length) {
    const { id, resolve, entry } = queue.shift();
    if (Date.now() < pausedUntil || started >= maxChecksPerPage) {
      requests.delete(id);
      resolve(null);
      continue;
    }
    active += 1;
    started += 1;
    void requestPrice(id).then((amount) => {
      entry.until = Date.now() + (amount === null ? 30_000 : freshness);
      resolve(amount);
    }).finally(() => {
      active -= 1;
      pump();
    });
  }
}

function checkPrice(id) {
  const existing = requests.get(id);
  if (existing?.until > Date.now()) return existing.result;
  if (Date.now() < pausedUntil || started >= maxChecksPerPage) return Promise.resolve(null);
  const entry = { until: Infinity };
  entry.result = new Promise((resolve) => queue.push({ id, resolve, entry }));
  requests.set(id, entry);
  pump();
  return entry.result;
}

async function refresh(node) {
  if (!node.isConnected) return;
  await refreshPriceBatch();
  if (!node.isConnected) return;
  const id = node.dataset.priceItem;
  const amount = batchPrice(id) === null ? await checkPrice(id) : verifiedPrice(id);
  if (amount === null || !node.isConnected || Number(node.dataset.priceCny) === amount) return;
  node.dataset.priceCny = amount;
  node.dispatchEvent(new Event('bbdbuy-price-updated', { bubbles: true }));
}

if ('IntersectionObserver' in window && document.querySelector('.card, [data-catalog], [data-image-finder]')) {
  const visible = new Set();
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) {
        visible.add(target);
        void refresh(target);
      } else {
        visible.delete(target);
      }
    }
  }, { rootMargin: '80px' });

  function visit(root, action) {
    if (!(root instanceof Element)) return;
    if (root.matches(selector)) action(root);
    root.querySelectorAll(selector).forEach(action);
  }

  visit(document.body, (node) => observer.observe(node));
  new MutationObserver((changes) => {
    for (const change of changes) {
      for (const root of change.removedNodes) visit(root, (node) => {
        if (node.isConnected) return;
        visible.delete(node);
        observer.unobserve(node);
      });
      for (const root of change.addedNodes) visit(root, (node) => observer.observe(node));
    }
  }).observe(document.body, { childList: true, subtree: true });

  function refreshVisible() {
    if (!document.hidden) visible.forEach((node) => void refresh(node));
  }

  document.addEventListener('visibilitychange', refreshVisible);
  document.addEventListener('bbdbuy-price-batch-updated', refreshVisible);
  window.addEventListener('pageshow', refreshVisible);
  window.setInterval(refreshVisible, freshness);
  window.setInterval(() => {
    if (!document.hidden) void refreshPriceBatch();
  }, batchRefreshMs);
}
