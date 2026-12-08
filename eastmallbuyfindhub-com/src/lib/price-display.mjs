import {priceFor, shoppingOptions} from './shopping.mjs';

const selector = '[data-reference-price][data-main-weidian-id]';
const checks = new Map();
const queue = [];
let active = 0;
let retryAt = 0;

function format(node) {
  node.textContent = priceFor(node.dataset.referencePrice, shoppingOptions().currency);
}

async function requestPrice(id) {
  try {
    const response = await fetch('/api/main-price?' + new URLSearchParams({id}), {
      signal: AbortSignal.timeout(9500),
    });
    const seconds = Number(response.headers.get('Retry-After'));
    if (seconds > 0) retryAt = Math.max(retryAt, Date.now() + seconds * 1000);
    if (!response.ok) return null;
    const quote = await response.json();
    if (quote.id !== id || !Number.isFinite(quote.yuan) || quote.yuan <= 0) return null;
    // The page already has the build snapshot. Preserve a newer quote after an upstream outage.
    return quote.source === 'catalog-snapshot' ? null : quote.yuan;
  } catch {
    return null;
  }
}

function pump() {
  while (active < 2 && queue.length) {
    const {id, resolve, entry} = queue.shift();
    if (Date.now() < retryAt) {
      checks.delete(id);
      resolve(null);
      continue;
    }
    active++;
    void requestPrice(id).then((amount) => {
      entry.expires = Date.now() + (amount === null ? 30_000 : 120_000);
      resolve(amount);
    }).finally(() => {
      active--;
      pump();
    });
  }
}

function checkPrice(id) {
  if (Date.now() < retryAt || !/^\d{10}$/.test(id)) return Promise.resolve(null);
  const existing = checks.get(id);
  if (existing?.expires > Date.now()) return existing.quote;
  const entry = {expires: Infinity};
  entry.quote = new Promise((resolve) => queue.push({id, entry, resolve}));
  checks.set(id, entry);
  pump();
  return entry.quote;
}

async function refresh(node) {
  if (!node.isConnected) return;
  const amount = await checkPrice(node.dataset.mainWeidianId);
  if (amount === null || !node.isConnected) return;
  node.dataset.referencePrice = String(amount);
  format(node);
}

export function setupPriceDisplay() {
  const visible = new Set();
  const observer = new IntersectionObserver((entries) => {
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting) {
        visible.add(target);
        void refresh(target);
      } else {
        visible.delete(target);
      }
    }
  }, {rootMargin: '100px'});

  function visit(root, apply) {
    if (!(root instanceof Element)) return;
    if (root.matches(selector)) apply(root);
    root.querySelectorAll(selector).forEach(apply);
  }

  function watch(node) {
    format(node);
    observer.observe(node);
    if (node.closest('.detail-estimate')) void refresh(node);
  }

  visit(document.body, watch);
  new MutationObserver((changes) => {
    for (const {addedNodes, removedNodes} of changes) {
      for (const root of removedNodes) visit(root, (node) => {
        if (node.isConnected) return;
        visible.delete(node);
        observer.unobserve(node);
      });
      for (const root of addedNodes) visit(root, watch);
    }
  }).observe(document.body, {childList: true, subtree: true});

  function refreshVisible() {
    if (!document.hidden) visible.forEach((node) => void refresh(node));
  }
  window.addEventListener('shopping-change', () => visit(document.body, format));
  window.addEventListener('pageshow', () => {
    visit(document.body, format);
    refreshVisible();
  });
  document.addEventListener('visibilitychange', refreshVisible);
  window.setInterval(refreshVisible, 120_000);
}
