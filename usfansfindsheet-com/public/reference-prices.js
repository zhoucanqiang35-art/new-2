(() => {
 const selector = '[data-main-price-item]';
 const queued = new Map();
 const checked = new WeakSet();
 let running = false;
 let delay;

 async function refresh() {
  if (running || !queued.size) return;
  running = true;
  try {
   while (queued.size) {
    const batch = [...queued.entries()].slice(0,4);
    for (const [id] of batch) queued.delete(id);
    try {
     const params = new URLSearchParams({ids: batch.map(([id]) => id).join(',')});
     const response = await fetch('/api/reference-prices?' + params, {signal: AbortSignal.timeout(6500)});
     if (!response.ok) continue;
     const prices = await response.json();
     for (const [id, nodes] of batch) {
      const usd = prices[id];
      if (!Number.isFinite(usd) || usd <= 0) continue;
      for (const node of nodes) {
       if (!node.isConnected || Number(node.dataset.priceUsd) === usd) continue;
       node.dataset.priceUsd = String(usd);
       node.textContent = '$' + usd.toFixed(2) + ' USD';
      }
     }
    } catch {}
   }
  } finally {
   running = false;
  }
 }

 const intersection = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
   if (!isIntersecting) continue;
   intersection.unobserve(target);
   if (!target.isConnected) continue;
   const id = target.dataset.mainPriceItem;
   const nodes = queued.get(id) ?? [];
   nodes.push(target);
   queued.set(id,nodes);
  }
  clearTimeout(delay);
  delay = setTimeout(refresh,80);
 });

 function observe(root) {
  if (!(root instanceof Element)) return;
  const candidates = root.matches(selector) ? [root] : root.querySelectorAll(selector);
  for (const node of candidates) {
   if (checked.has(node)) continue;
   checked.add(node);
   intersection.observe(node);
  }
 }
 observe(document.body);
 new MutationObserver(records => {
  for (const record of records) record.addedNodes.forEach(observe);
 }).observe(document.body,{childList:true,subtree:true});
})();
