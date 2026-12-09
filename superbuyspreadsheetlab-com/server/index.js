const origin = 'https://findspreadsheet.com';
const idPattern = /^\d{8,15}$/;
const categoryRoutes = {
  '': 'AllProducts', shoes: 'shoes', 'hoodies-sweaters': 'hoodies-sweaters', 't-shirts': 't-shirts',
  jackets: 'jackets', 'pants-shorts': 'pants-shorts', headwear: 'headwear', accessories: 'accessories',
  jersey: 'jersey', ShortSets: 'ShortSets', electronics: 'electronics', 'other-stuff': 'other-stuff',
};
const listingPath = /^\/[a-z0-9-]+\/[a-z0-9-]+-\d+-*\.html$/i;
let listingRetryAt = 0;

function httpsUrl(value) {
  if (typeof value !== 'string' || !value) return null;
  try {
    const url = new URL(value, origin);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

function sourcePath(value) {
  if (!value) return null;
  const url = new URL(value, origin);
  return url.origin === origin ? url.pathname : null;
}

async function source(url, accept) {
  const response = await fetch(new URL(url, origin), {
    signal: AbortSignal.timeout(7800), redirect: 'follow', headers: { Accept: accept },
  });
  if (response.status === 429 && listingPath.test(url)) {
    const retry = response.headers.get('Retry-After');
    const now = Date.now();
    const delay = retry && /^\d+$/.test(retry) ? Number(retry) * 1000 : Date.parse(retry) - now;
    listingRetryAt = now + (delay > 0 && Number.isFinite(delay) ? delay : 120_000);
  }
  if (!response.ok || new URL(response.url).origin !== origin) throw new Error('Findspreadsheet response ' + response.status);
  return response;
}

const parsedPrice = (value, currency) => {
  const cleaned = value.trim().replaceAll(',', '');
  const match = /^([$¥￥])?\s*(\d+(?:\.\d+)?)$/.exec(cleaned);
  const amount = Number(match?.[2]);
  if (!Number.isFinite(amount) || amount <= 0) return {};
  return match[1] === '$' || currency === 'USD' ? { usd: amount } : { price: amount };
};

function textInto(callback) {
  let value = '';
  return { text(chunk) {
    value += chunk.text;
    if (!chunk.lastInTextNode) return;
    callback(value);
    value = '';
  } };
}

function followNext(callback) {
  let href;
  let label = '';
  return {
    element(element) {
      href = element.getAttribute('href');
      label = '';
      element.onEndTag(() => {
        if (label.trim().toLowerCase() === 'next' && href) callback(href);
      });
    },
    text(chunk) { label += chunk.text; },
  };
}

async function parseCatalog(response) {
  let item;
  let hasNext = false;
  let paginationSeen = false;
  let sawGrid = false;
  let discarded = 0;
  const items = [];
  const rewriter = new HTMLRewriter()
    .on('.product-grid', { element() { sawGrid = true; } })
    .on('.product-grid .product-card', { element(element) {
      item = { date: Number(element.getAttribute('data-date') || 0), name: '', views: 0, shownPrice: '' };
      const row = item;
      element.onEndTag(() => {
        if (row.path && row.name.trim() && row.image) {
          const { shownPrice, ...output } = row;
          items.push({ ...output, ...parsedPrice(shownPrice) });
        } else discarded += 1;
        item = undefined;
      });
    } })
    .on('.product-grid .product-card .product-image', { element(el) { if (item) item.path = sourcePath(el.getAttribute('href')); } })
    .on('.product-grid .product-card .product-image img', { element(el) {
      if (item) item.image = httpsUrl(el.getAttribute('data-src') || el.getAttribute('src'));
    } })
    .on('.product-grid .product-card .product-name', textInto((value) => { if (item) item.name += value; }))
    .on('.product-grid .product-card .product-price', textInto((value) => { if (item) item.shownPrice += value; }))
    .on('.product-grid .product-card .product-views span', textInto((value) => { if (item) item.views = Number(value.trim()) || 0; }))
    .on('.pagination', { element() { paginationSeen = true; } })
    .on('.pagination a[href]', followNext(() => { hasNext = true; }));
  await rewriter.transform(response).arrayBuffer();
  if (!sawGrid && !paginationSeen) throw new Error('Findspreadsheet listing markers unavailable');
  return { items, hasNext, discarded };
}

async function catalogResponse(params) {
  const q = (params.get('q') || '').trim().slice(0, 200);
  const cat = params.get('cat') || '';
  const page = Math.max(1, Math.min(10000, Number.parseInt(params.get('page'), 10) || 1));
  if (!Object.hasOwn(categoryRoutes, cat)) return json({ error: 'Unknown category' }, 400);
  let path = '/' + categoryRoutes[cat] + '/';
  if (q) {
    const options = new URLSearchParams({ channelid: '2', keywords: q });
    if (page > 1) options.set('page', String(page));
    path = '/search.html?' + options;
  } else if (page > 1) {
    const first = await source(path, 'text/html');
    let next;
    await new HTMLRewriter().on('.pagination a[href]', followNext((href) => { next = sourcePath(href); })).transform(first).arrayBuffer();
    if (!next) return json({ items: [], hasNext: false, discarded: 0 });
    if (!/\/list_\d+_2\/?$/.test(next)) throw new Error('Unexpected Findspreadsheet page route');
    path = next.replace(/_2(\/?$)/, '_' + page + '$1');
  }
  return json(await parseCatalog(await source(path, 'text/html')), 200, q ? 'no-store' : 'public, max-age=60, s-maxage=120');
}

async function qcResponse(id) {
  const data = await (await source('/qcradar-qc.php?item=' + id, 'application/json')).json();
  if (String(data.itemId) !== id || data.platform !== 'weidian' || data.degraded) throw new Error('Invalid QC result');
  if (['pending', 'none'].includes(data.status)) return json({ status: data.status, images: [] });
  if (data.status !== 'ready' || !Array.isArray(data.images)) throw new Error('Unknown QC result');
  const images = data.images.slice(0, 48).flatMap((item) => {
    const url = httpsUrl(item.display);
    return url ? [{ display: url, video: Boolean(item.isVideo || item.mimeType?.startsWith('video/')) }] : [];
  });
  if (!images.length) throw new Error('Missing QC image links');
  return json({ status: 'ready', images }, 200, 'public, max-age=60');
}

async function readListing(id, path) {
  const response = await source(path, 'text/html');
  let identity = '';
  let visiblePrice = '';
  let priceCurrency;
  const images = new Set();
  const image = { element(el) {
    const url = httpsUrl(el.getAttribute('data-src') || el.getAttribute('src'));
    if (url) images.add(url);
  } };
  const priceSelector = '.product-detail .product-info .product-price';
  await new HTMLRewriter()
    .on('.product-detail .product-info .product-id', textInto((value) => { identity += value; }))
    .on(priceSelector, {
      element(element) { priceCurrency = element.getAttribute('data-currency'); },
      text(chunk) { visiblePrice += chunk.text; },
    })
    .on(priceSelector + ' .original-price', { element(el) { el.remove(); } })
    .on('.product-detail .product-gallery img', image)
    .transform(response).arrayBuffer();
  if (identity.match(/\d+/)?.[0] !== id) throw new Error('Findspreadsheet product identity did not match');
  return { ...parsedPrice(visiblePrice, priceCurrency), images: [...images].slice(0, 24) };
}

const recentListings = new Map();
const listingTtl = 60_000;
async function listingResponse(id, path) {
  const key = id + ':' + path;
  const existing = recentListings.get(key);
  if (existing?.until > Date.now()) {
    return json(await existing.result, 200, 'no-store');
  }
  if (listingRetryAt > Date.now()) return rateLimitedListing();
  const entry = { until: Infinity, result: null };
  entry.result = readListing(id, path).then((listing) => {
    entry.until = Date.now() + (listing.usd || listing.price ? listingTtl : 0);
    return listing;
  }).catch((error) => {
    if (recentListings.get(key) === entry) recentListings.delete(key);
    throw error;
  });
  recentListings.set(key, entry);
  if (recentListings.size > 512) recentListings.delete(recentListings.keys().next().value);
  return json(await entry.result, 200, 'no-store');
}

async function skuResponse(id) {
  const data = await (await source('/api/Goods/getSkuData?weidian_id=' + id, 'application/json')).json();
  if (String(data.weidian_id) !== id) throw new Error('Findspreadsheet SKU identity did not match');
  const images = Array.isArray(data.images)
    ? [...new Set(data.images.map(httpsUrl).filter(Boolean))].slice(0, 60)
    : [];
  const groups = Array.isArray(data.specifications?.attrs) ? data.specifications.attrs : [];
  const options = groups.slice(0, 8).flatMap((group) => {
    if (!Array.isArray(group.attr_values)) return [];
    return [{ label: String(group.attr_title || 'Options').slice(0, 100), values: group.attr_values.slice(0, 80).map((item) => ({
      label: String(item.attr_value || '').slice(0, 180), image: httpsUrl(item.img),
    })).filter((item) => item.label) }];
  });
  return json({ images, options: options.filter((group) => group.values.length) }, 200, 'public, max-age=300');
}

function json(data, status = 200, cache = 'no-store') {
  return Response.json(data, { status, headers: { 'Cache-Control': cache, 'X-Robots-Tag': 'noindex, nofollow' } });
}

function rateLimitedListing() {
  const response = json({ error: 'Findspreadsheet temporarily unavailable' }, 503);
  response.headers.set('Retry-After', String(Math.ceil((listingRetryAt - Date.now()) / 1000)));
  return response;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) {
      if (url.hostname !== 'superbuyspreadsheetlab.com' && url.pathname === '/robots.txt') {
        return new Response('User-agent: *\nDisallow: /\n', {
          headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' },
        });
      }
      const response = await env.ASSETS.fetch(request);
      const output = new Response(response.body, response);
      if (url.hostname !== 'superbuyspreadsheetlab.com') output.headers.set('X-Robots-Tag', 'noindex, nofollow');
      return output;
    }
    if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405);
    const action = url.pathname.slice(5).replace(/\/$/, '');
    const parameters = url.searchParams;
    const id = parameters.get('id') || '';
    const path = parameters.get('path') || '';
    try {
      if (action === 'catalog') return await catalogResponse(parameters);
      if (!['qc', 'listing', 'sku'].includes(action)) return json({ error: 'Unknown service' }, 404);
      if (!idPattern.test(id) || (action === 'listing' && !listingPath.test(path))) return json({ error: 'Invalid product' }, 400);
      if (action === 'qc') return await qcResponse(id);
      if (action === 'sku') return await skuResponse(id);
      return await listingResponse(id, path);
    } catch (error) {
      console.warn('Findspreadsheet upstream unavailable', action, error.message);
      if (action === 'listing' && listingRetryAt > Date.now()) return rateLimitedListing();
      return json({ error: 'Findspreadsheet temporarily unavailable' }, 502);
    }
  },
};
