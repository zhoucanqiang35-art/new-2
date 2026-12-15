const source = 'https://findspreadsheet.com';
const cache = new Map();
const pending = [];
let active = 0;
let retryAfter = 0;

function drain() {
  while (active < 3 && pending.length) {
    const {path, id, resolve} = pending.shift();
    if (Date.now() < retryAfter) { resolve(null); continue; }
    active++;
    const params = new URLSearchParams({path,id});
    void fetch('/api/reference-price?' + params, {signal:AbortSignal.timeout(5500)})
      .then(async response => {
        if (response.status === 429) retryAfter = Date.now() + 30_000;
        if (!response.ok) return null;
        const data = await response.json();
        return data.path === path && data.id === id && Number.isFinite(data.price) && data.price > 0 ? data.price : null;
      })
      .catch(() => null)
      .then(resolve)
      .finally(() => { active--; drain(); });
  }
}

export function mainReferencePrice(sellerId, listing) {
  if (!listing) return Promise.resolve(null);
  let url;
  try { url = new URL(listing, source); } catch { return Promise.resolve(null); }
  const {pathname: path} = url;
  const id = String(sellerId || '');
  if (url.origin !== source || !/^\/[\w-]+\/[\w-]+-\d+\.html$/.test(path) || (id && !/^\d{5,18}$/.test(id))) {
    return Promise.resolve(null);
  }
  const key = path + '\t' + id;
  const previous = cache.get(key);
  if (previous && previous.until > Date.now()) return previous.result;
  const result = new Promise(resolve => pending.push({path,id,resolve}));
  cache.set(key, {result, until:Date.now()+120_000});
  drain();
  return result;
}

export async function refreshReferencePrice(node, sellerId, listing, update) {
  if (!node) return;
  const yuan = await mainReferencePrice(sellerId, listing);
  if (yuan !== null && node.isConnected) update(node,yuan);
}

export function observeReferencePrices(update) {
  const selector = '[data-main-catalog-path]';
  const watching = new WeakSet();
  const intersection = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      intersection.unobserve(target);
      if (target.isConnected) void refreshReferencePrice(target,target.dataset.mainCatalogId,target.dataset.mainCatalogPath,update);
    }
  });
  function observe(root) {
    if (!(root instanceof Element)) return;
    const nodes = root.matches(selector) ? [root] : root.querySelectorAll(selector);
    for (const node of nodes) {
      if (watching.has(node)) continue;
      watching.add(node);
      intersection.observe(node);
    }
  }
  observe(document.body);
  new MutationObserver(records => {
    for (const record of records) record.addedNodes.forEach(observe);
  }).observe(document.body,{childList:true,subtree:true});
}
