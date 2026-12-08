const url = '/api/main-prices';
export const feedRefreshMs = 60_000;
let snapshot;
let pending;
let nextCheck = 0;

export function feedPrice(id) {
  if (!snapshot || !Object.hasOwn(snapshot.prices, id)) return null;
  const live = snapshot.source === 'live' && Date.now() - snapshot.checkedAt < feedRefreshMs;
  return { yuan: snapshot.prices[id], source: live ? 'live' : 'saved', checkedAt: snapshot.checkedAt };
}

async function refresh() {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(9_000) });
    if (response.status === 204) {
      nextCheck = Date.now() + 5 * feedRefreshMs;
      return;
    }
    if (!response.ok) return;
    const data = await response.json();
    if (!data.prices || typeof data.prices !== 'object' || Array.isArray(data.prices)) return;
    const changed = !snapshot || snapshot.generatedAt !== data.generatedAt;
    snapshot = data;
    if (changed) document.dispatchEvent(new Event('main-price-feed-changed'));
  } catch {
    // Keep the last known price while reconnecting.
  }
}

export async function loadMainPriceFeed() {
  if (!pending && Date.now() >= nextCheck) {
    nextCheck = Date.now() + feedRefreshMs;
    pending = refresh().finally(() => { pending = null; });
  }
  if (pending) await pending;
}
