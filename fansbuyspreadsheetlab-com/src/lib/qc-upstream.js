import { findspreadsheet } from './fansbuy.js';

export async function fetchWarehouseQc(id) {
  const endpoint = new URL('/qcradar-qc.php', findspreadsheet);
  endpoint.searchParams.set('item', id);
  const response = await fetch(endpoint, {
    signal: AbortSignal.timeout(9500),
    redirect: 'manual',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    const error = new Error('FindSpreadsheet QC HTTP ' + response.status);
    if (response.status === 429) {
      const retry = response.headers.get('retry-after');
      const seconds = Number(retry);
      const retryAt = Date.parse(retry ?? '');
      error.retryAfter = retry && Number.isFinite(seconds) && seconds > 0
        ? Math.ceil(seconds)
        : retryAt > Date.now() ? Math.ceil((retryAt - Date.now()) / 1000) : 120;
    }
    throw error;
  }
  const data = await response.json();
  if (String(data?.itemId) !== id || data.degraded || !['ready', 'pending', 'none'].includes(data.status)) {
    throw new Error('FindSpreadsheet QC response unavailable.');
  }
  if (data.status !== 'ready') return { status: data.status, images: [] };

  const images = (Array.isArray(data.images) ? data.images : []).slice(0, 24).flatMap(photo => {
    if (typeof photo?.display !== 'string' || !photo.display.trim()) return [];
    if (!URL.canParse(photo.display, findspreadsheet)) return [];
    const url = new URL(photo.display, findspreadsheet);
    if (url.protocol !== 'https:' || url.username || url.password) return [];
    return [{
      url: url.href,
      label: typeof photo.skuLabel === 'string' ? photo.skuLabel : '',
      video: Boolean(photo.isVideo || String(photo.mimeType ?? '').startsWith('video/')),
    }];
  });
  if (!images.length) throw new Error('FindSpreadsheet QC media was unavailable.');
  return { status: 'ready', images };
}
