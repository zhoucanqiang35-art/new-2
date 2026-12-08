const key = 'bbdbuy-verified-main-prices';
const maxAge = 24 * 60 * 60_000;
const maxRecords = 96;
const clockTolerance = 5 * 60_000;
export const batchRefreshMs = 60_000;
let records = {};
let batch;
let pendingBatch;
let nextBatchCheck = 0;

try {
  records = JSON.parse(sessionStorage.getItem(key)) || {};
} catch {
  // Browser storage can be unavailable in private contexts.
}

function savedPrice(id, now) {
  const entry = records[id];
  return entry && Number.isFinite(entry.value) && entry.value > 0 &&
    Number.isFinite(entry.checkedAt) && entry.checkedAt <= now + clockTolerance && now - entry.checkedAt < maxAge ? entry.value : null;
}

export function batchPrice(id, now = Date.now()) {
  if (!batch || now - batch.checkedAt >= maxAge) return null;
  const value = batch.prices[id];
  return Number.isFinite(value) && value > 0 ? value : null;
}

export function batchIsCurrent(now = Date.now()) {
  return Boolean(batch && now - batch.checkedAt < batchRefreshMs);
}

export function verifiedPrice(id, now = Date.now()) {
  const bulk = batchPrice(id, now);
  if (bulk !== null && batch.checkedAt >= (records[id]?.checkedAt ?? 0)) return bulk;
  return savedPrice(id, now) ?? bulk;
}

export function refreshPriceBatch() {
  if (pendingBatch) return pendingBatch;
  const now = Date.now();
  if (now < nextBatchCheck) return Promise.resolve();
  nextBatchCheck = now + batchRefreshMs;
  pendingBatch = (async () => {
    try {
      const response = await fetch('/api/main-prices', { signal: AbortSignal.timeout(8500) });
      const retryAfter = Number(response.headers.get('Retry-After'));
      if (retryAfter > 0) nextBatchCheck = Math.max(nextBatchCheck, Date.now() + retryAfter * 1000);
      if (response.status === 204) {
        nextBatchCheck = Date.now() + 5 * batchRefreshMs;
        return;
      }
      if (!response.ok) return;
      const next = await response.json();
      if (!Number.isFinite(next.checkedAt) || !Number.isFinite(next.generatedAt) || next.checkedAt > Date.now() + clockTolerance ||
          !next.prices || typeof next.prices !== 'object' || Array.isArray(next.prices) ||
          next.generatedAt < (batch?.generatedAt ?? 0) || next.checkedAt <= (batch?.checkedAt ?? 0)) return;
      const previousGeneration = batch?.generatedAt;
      batch = next;
      if (previousGeneration !== next.generatedAt) document.dispatchEvent(new Event('bbdbuy-price-batch-updated'));
    } catch {
      // Existing quotes remain available while the batch source reconnects.
    }
  })().finally(() => { pendingBatch = null; });
  return pendingBatch;
}

export function rememberVerifiedPrice(id, value, checkedAt) {
  const now = Date.now();
  if (!/^\d{8,15}$/.test(id) || !Number.isFinite(value) || value <= 0 ||
      !Number.isFinite(checkedAt) || checkedAt > now + clockTolerance || now - checkedAt >= maxAge ||
      (records[id]?.checkedAt || 0) > checkedAt) return;
  records[id] = { value, checkedAt };
  records = Object.fromEntries(Object.entries(records)
    .filter(([storedId]) => savedPrice(storedId, now) !== null)
    .sort((a, b) => b[1].checkedAt - a[1].checkedAt).slice(0, maxRecords));
  try {
    sessionStorage.setItem(key, JSON.stringify(records));
  } catch {
    // Catalog cards can still reuse the verified value until navigation.
  }
}
