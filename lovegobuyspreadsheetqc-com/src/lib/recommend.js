import { catalog } from './data.js';
const buckets = new Map();
const byCategory = new Map();
const tokens = name => [...new Set(name.toLowerCase().match(/[a-z0-9]{3,}/g) || [])];
for (const item of catalog) {
  if (!byCategory.has(item.category)) byCategory.set(item.category, []);
  byCategory.get(item.category).push(item);
  for (const word of tokens(item.name)) {
    const key = item.category + ':' + word;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(item);
  }
}
export function recommend(item) {
  const candidates = new Map();
  for (const word of tokens(item.name)) {
    const matches = buckets.get(item.category + ':' + word);
    if (!matches) continue;
    for (const other of matches.slice(0,100)) {
      if (other.id!==item.id) candidates.set(other,(candidates.get(other)||0)+1/Math.sqrt(matches.length));
    }
  }
  const best = [...candidates.keys()].sort((a,b)=>candidates.get(b)-candidates.get(a)||Number(!!b.qcCount)-Number(!!a.qcCount)||Math.abs(a.price-item.price)-Math.abs(b.price-item.price));
  if (best.length < 4) for (const other of byCategory.get(item.category)) {
    if (other.id!==item.id && !candidates.has(other)) best.push(other);
    if (best.length===4) break;
  }
  return best.slice(0,4);
}
