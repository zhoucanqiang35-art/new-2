import { load } from 'cheerio/slim';
import { findspreadsheet, productPath } from './fansbuy.js';

const pending = new Map();
let retryAt = 0;
const pricePattern = /^(?:[¥￥]\s*)?(\d[\d,]*(?:\.\d+)?)$/;

export function readMainPrice(html, path) {
  const $ = load(html);
  const detail = $('.product-detail').first();
  const cart = detail.find('button[data-cart-url][data-cart-price]').first();
  const url = URL.canParse(cart.attr('data-cart-url') ?? '', findspreadsheet)
    ? new URL(cart.attr('data-cart-url'), findspreadsheet) : null;
  if (!detail.find('h1.product-title').length || url?.origin !== findspreadsheet || url.pathname !== path) return null;

  const price = detail.find('.product-price').first();
  if (price.attr('data-currency') === 'USD') return null;
  price.find('.original-price').remove();
  const amount = price.text().trim().match(pricePattern);
  if (!amount) return null;
  const cny = Number(amount[1].replaceAll(',', ''));
  const cartPrice = cart.attr('data-cart-price')?.trim();
  return Number.isFinite(cny) && cartPrice && cny === Number(cartPrice) ? cny : null;
}

async function requestPrice(path) {
  const response = await fetch(new URL(path, findspreadsheet), {
    signal: AbortSignal.timeout(6500),
    redirect: 'manual',
    headers: { Accept: 'text/html' },
  });
  if (response.status === 429) {
    const retry = response.headers.get('retry-after');
    const wait = Number(retry);
    const until = Date.parse(retry ?? '');
    retryAt = Number.isFinite(wait) && wait > 0 ? Date.now() + wait * 1000
      : until > Date.now() ? until : Date.now() + 120_000;
  }
  return response.ok ? readMainPrice(await response.text(), path) : null;
}

export async function mainPriceResponse(request) {
  const url = new URL(request.url);
  const path = url.searchParams.get('path') ?? '';
  if (!productPath.test(path)) return new Response(null, { status: 400 });

  const cache = globalThis.caches?.default;
  const key = new Request(new URL('/api/price?' + new URLSearchParams({ path }), url.origin));
  try {
    const cached = await cache?.match(key);
    if (cached) return cached;
  } catch {}

  if (retryAt > Date.now()) return new Response(null, { status: 503 });
  let lookup = pending.get(path);
  if (!lookup) {
    lookup = requestPrice(path).catch(() => null).finally(() => pending.delete(path));
    pending.set(path, lookup);
  }
  const cny = await lookup;
  if (cny === null) return new Response(null, { status: 503, headers: { 'Cache-Control': 'no-store' } });

  const result = Response.json({ cny }, { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=180' } });
  try { await cache?.put(key, result.clone()); } catch {}
  return result;
}
