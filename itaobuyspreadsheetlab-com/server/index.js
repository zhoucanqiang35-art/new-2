const mainOrigin = 'https://findspreadsheet.com';
const idPattern = /^\d{8,15}$/;

function json(body, status = 200, cache = 'no-store') {
  return Response.json(body, { status, headers: { 'Cache-Control': cache, 'X-Robots-Tag': 'noindex, nofollow' } });
}

async function getJson(path, key, id) {
  const url = new URL(path, mainOrigin);
  url.searchParams.set(key, id);
  const response = await fetch(url, {
    signal: AbortSignal.timeout(7800),
    headers: { Accept: 'application/json' },
  });
  if (!response.ok || new URL(response.url).origin !== mainOrigin) throw new Error('Findspreadsheet unavailable');
  return response.json();
}

async function sku(id) {
  const result = await getJson('/api/Goods/getSkuData', 'weidian_id', id);
  if (String(result.weidian_id) !== id) throw new Error('SKU identity mismatch');
  return json({
    weidian_id: id,
    images: result.images,
    specifications: result.specifications,
  }, 200, 'public, max-age=300');
}

async function qc(id) {
  const result = await getJson('/qcradar-qc.php', 'item', id);
  if (String(result.itemId) !== id || result.platform !== 'weidian' || result.degraded) throw new Error('QC unavailable');
  if (['pending', 'none'].includes(result.status)) return json({ status: result.status, images: [] });
  if (result.status !== 'ready' || !Array.isArray(result.images)) throw new Error('Invalid QC response');
  const images = result.images.slice(0, 48).filter((entry) =>
    typeof entry?.display === 'string' && entry.display.startsWith('https://') && !entry.isVideo &&
    !entry.mimeType?.startsWith('video/')).map((entry) => entry.display);
  if (!images.length) throw new Error('No displayable QC photos');
  return json({ status: 'ready', images }, 200, 'public, max-age=90');
}

async function savedQc(request, assets, id) {
  const snapshot = await assets.fetch(new Request(new URL('/data/qc.json', request.url)));
  if (!snapshot.ok) return null;
  const entry = (await snapshot.json())[id];
  if (entry?.items?.length) {
    return json({
      status: 'ready',
      images: entry.items.map(({ image }) => image),
      snapshot: true,
    }, 200, 'public, max-age=60');
  }
  if (entry?.status === 'none') return json({ status: 'none', images: [], snapshot: true });
  return null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) {
      return env.ASSETS.fetch(request);
    }
    if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405);
    const action = url.pathname.replace(/\/$/, '');
    if (!['/api/qc', '/api/sku'].includes(action)) return json({ error: 'Unknown service' }, 404);
    const id = url.searchParams.get('id') ?? '';
    if (!idPattern.test(id)) return json({ error: 'Invalid product ID' }, 400);
    try {
      return await (action === '/api/qc' ? qc(id) : sku(id));
    } catch {
      if (action === '/api/qc') {
        const saved = await savedQc(request, env.ASSETS, id).catch(() => null);
        if (saved) return saved;
      }
      return json({ error: 'Findspreadsheet temporarily unavailable' }, 502);
    }
  },
};
