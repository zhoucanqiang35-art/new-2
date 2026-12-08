const maxBytes = 2_000_000;

export function priceFeedUrl(value) {
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  const official = url.hostname === 'findspreadsheet.com' || url.hostname.endsWith('.findspreadsheet.com');
  return official && url.protocol === 'https:' && !url.username && !url.password && !url.port && !url.hash ? url : null;
}

export function parsePriceFeed(data, catalog, now = Date.now()) {
  const generatedAt = typeof data?.generatedAt === 'string' ? Date.parse(data.generatedAt) : NaN;
  if (data?.currency !== 'CNY' || !Number.isFinite(generatedAt) || generatedAt > now + 60_000 ||
      !data.prices || typeof data.prices !== 'object' || Array.isArray(data.prices)) return null;

  const prices = Object.create(null);
  for (const id of catalog.keys()) {
    if (!Object.hasOwn(data.prices, id) || !Number.isFinite(data.prices[id]) || data.prices[id] <= 0) return null;
    prices[id] = data.prices[id];
  }
  return { generatedAt, prices };
}

export async function fetchPriceFeed(url, token) {
  const headers = new Headers({ Accept: 'application/json', 'Cache-Control': 'no-cache' });
  if (token) headers.set('Authorization', 'Bearer ' + token);
  const response = await fetch(url, { headers, redirect: 'manual', signal: AbortSignal.timeout(6500) });
  if (!response.ok) return { status: response.status, retryAfter: response.headers.get('Retry-After') };
  if (!response.body || Number(response.headers.get('Content-Length')) > maxBytes) return {};
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxBytes) {
      await reader.cancel();
      return {};
    }
    text += decoder.decode(value, { stream: true });
  }
  return { data: JSON.parse(text + decoder.decode()) };
}
