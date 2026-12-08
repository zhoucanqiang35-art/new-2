const origin = 'https://findspreadsheet.com';
const listingPath = /^\/[a-z0-9-]+\/[a-z0-9-]+-\d+-*\.html$/i;
const itemId = /^\d{8,15}$/;
let retryAt = 0;

function rateLimitUntil(value, now) {
  const seconds = Number(value);
  if (value && Number.isFinite(seconds) && seconds > 0) return now + seconds * 1000;
  const date = Date.parse(value);
  return date > now ? date : now + 120_000;
}

function remainingCooldown() {
  return Math.max(0, Math.ceil((retryAt - Date.now()) / 1000));
}

async function upstream(path, type) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7500);
  try {
    const response = await fetch(new URL(path, origin).href, {
      redirect: 'manual',
      signal: controller.signal,
      headers: { Accept: type },
    });
    if (response.status === 429) retryAt = Math.max(retryAt, rateLimitUntil(response.headers.get('Retry-After'), Date.now()));
    if (!response.ok) throw new Error('Findspreadsheet HTTP ' + response.status);
    return type === 'application/json' ? await response.json() : await response.text();
  } finally {
    clearTimeout(timeout);
  }
}

export function listingPrice(html, id) {
  const identity = html.match(/class="product-id"[^>]*>\s*ID:\s*(\d+)/);
  const price = html.match(/<div\s+class="product-price"([^>]*)>([\s\S]*?)<\/div>/);
  const cart = html.match(/<button\b[^>]*\bdata-cart-price="([\d.]+)"[^>]*\bdata-cart-weidian="(\d+)"/i);
  if (identity?.[1] !== id || cart?.[2] !== id || !price || /data-currency="USD"/i.test(price[1])) return null;
  const amount = price[2].replace(/<span\b[^>]*class="original-price"[^>]*>[\s\S]*?<\/span>/gi, '')
    .replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
  if (!/^(?:[¥￥]\s*)?\d[\d,]*(?:\.\d+)?$/.test(amount)) return null;
  const yuan = Number(amount.replace(/[¥￥,\s]/g, ''));
  return Number.isFinite(yuan) && yuan > 0 && yuan === Number(cart[1]) ? yuan : null;
}

function photoUrl(input) {
  try {
    const url = new URL(input, origin);
    return input && url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export function warehousePhotos(data, id) {
  if (String(data?.itemId) !== id || data.platform !== 'weidian' || data.degraded) return null;
  if (data.status === 'none' || data.status === 'pending') return { status: data.status, images: [] };
  if (data.status !== 'ready' || !Array.isArray(data.images)) return null;
  const images = data.images.slice(0, 24).flatMap((record) => {
    const url = photoUrl(record?.display);
    return url ? [{ display: url, video: Boolean(record.isVideo || record.mimeType?.startsWith('video/')) }] : [];
  });
  return images.length ? { status: 'ready', images } : null;
}

export async function mainProduct(request) {
  const url = new URL(request.url);
  const id = url.searchParams.get('id') ?? '';
  const path = url.searchParams.get('path') ?? '';
  const includePrice = url.searchParams.get('price') !== '0';
  if (!itemId.test(id) || !listingPath.test(path)) return Response.json({ error: 'Invalid product' }, { status: 400 });

  const cooldown = remainingCooldown();
  if (cooldown) return Response.json({ id, price: null, qc: null }, {
    status: 503,
    headers: { 'Cache-Control': 'no-store', 'X-Source-State': 'cooldown', 'Retry-After': String(cooldown) },
  });

  const issues = [];
  function unavailable(feed, error) {
    const upstreamStatus = /^Findspreadsheet HTTP (\d{3})$/.exec(error.message)?.[1];
    const reason = upstreamStatus ?? (error.name === 'AbortError' ? 'timeout' : 'unavailable');
    issues.push(feed + '-' + reason);
    console.warn('Findspreadsheet feed unavailable', feed, reason);
    return null;
  }
  const [price, qc] = await Promise.all([
    includePrice ? upstream(path, 'text/html').then((html) => listingPrice(html, id)).catch((error) => unavailable('price', error)) : null,
    upstream('/qcradar-qc.php?item=' + id, 'application/json').then((data) => warehousePhotos(data, id)).catch((error) => unavailable('qc', error)),
  ]);
  const retryAfter = remainingCooldown();
  return Response.json({ id, price, qc }, {
    status: price || qc ? 200 : 502,
    headers: {
      'Cache-Control': price && qc ? 'public, max-age=120, s-maxage=300' : 'no-store',
      'X-Source-State': issues.join(', ') || (price && qc ? 'current' : 'partial'),
      ...(retryAfter ? { 'Retry-After': String(retryAfter) } : {}),
    },
  });
}

export default {
  fetch(request, env) {
    if (new URL(request.url).pathname === '/api/main-product') {
      if (request.method !== 'GET') return new Response('Method not allowed', { status: 405 });
      return mainProduct(request);
    }
    return env.ASSETS.fetch(request);
  },
};
