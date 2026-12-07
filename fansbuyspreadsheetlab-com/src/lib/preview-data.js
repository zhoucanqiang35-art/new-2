import { weidianId } from './fansbuy.js';

// A verified absence may be shown briefly when the live feed is down.
const checkedWithoutQc = new Map([['7869644040', '2026-12-07T06:18:00Z']]);

async function readQc(id) {
  const { savedQc } = await import('./catalog-qc.js');
  const stored = savedQc(id);
  if (stored) return stored;
  if (!weidianId.test(id ?? '')) throw new Error('Invalid Weidian item ID.');
  let retryAfter = 0;
  try {
    const response = await fetch('/api/qc?' + new URLSearchParams({ id }), { signal: AbortSignal.timeout(11500) });
    if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
      return await response.json();
    }
    retryAfter = Number(response.headers.get('Retry-After')) || 0;
  } catch {
    // The latest verified state can still be used for a short period.
  }
  const checked = checkedWithoutQc.get(id);
  if (checked && Date.now() - Date.parse(checked) < 24 * 60 * 60 * 1000) {
    return { status: 'none', images: [], snapshotChecked: checked.slice(0, 10) };
  }
  const error = new Error('Live QC is unavailable. Please try again or check the source listing.');
  if (Number.isFinite(retryAfter) && retryAfter > 0) error.retryAfter = retryAfter;
  throw error;
}

export async function previewData(path, params) {
  const request = new URLSearchParams(params);
  switch (path) {
    case '/api/catalog': {
      const { browseCatalog } = await import('./catalog-browse.js');
      return browseCatalog(request);
    }
    case '/api/product': {
      const { catalogDetail } = await import('./catalog-product.js');
      const product = catalogDetail(request.get('path'));
      if (!product) throw new Error('This product is unavailable in the preview catalog.');
      return product;
    }
    case '/api/image-products': {
      const { imageProductCatalog } = await import('./catalog-product.js');
      return { products: imageProductCatalog((request.get('ids') ?? '').split(',').slice(0, 48)) };
    }
    case '/api/qc':
      return readQc(request.get('id'));
    default:
      throw new Error('The requested results were unavailable.');
  }
}
