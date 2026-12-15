const source = 'https://findspreadsheet.com';

export function catalogPriceFromHtml(html, path, sellerId) {
  const recordId = path.match(/-(\d+)\.html$/)?.[1];
  if (!recordId) return null;
  for (const [button] of html.matchAll(/<button\b[^>]*\bdata-cart-add\b[^>]*>/g)) {
    if (!button.includes('data-cart-id="' + recordId + '"')) continue;
    if (sellerId && !button.includes('data-cart-weidian="' + sellerId + '"')) continue;
    const price = Number(button.match(/\bdata-cart-price="(\d+(?:\.\d+)?)"/)?.[1]);
    return Number.isFinite(price) && price > 0 ? price : null;
  }
  return null;
}

export async function mainCatalogPriceResponse(request) {
  const unavailable = (status) => Response.json({price:null}, {
    status, headers: {'Cache-Control':'no-store', 'X-Robots-Tag':'noindex'},
  });
  if (request.method !== 'GET') return unavailable(405);
  const params = new URL(request.url).searchParams;
  const path = params.get('path') ?? '';
  const id = params.get('id') ?? '';
  if (!/^\/[\w-]{1,40}\/[\w-]{1,200}-\d+\.html$/.test(path) || (id && !/^\d{5,18}$/.test(id))) {
    return unavailable(400);
  }
  try {
    const upstream = await fetch(source + path, {
      headers:{Accept:'text/html'}, redirect:'error', signal:AbortSignal.timeout(4500),
      cf:{cacheEverything:true,cacheTtlByStatus:{'200-299':120,'400-599':0}},
    });
    if (!upstream.ok) return unavailable(upstream.status === 429 ? 429 : 503);
    const price = catalogPriceFromHtml(await upstream.text(), path, id);
    if (price === null) return unavailable(404);
    return Response.json({id,path,price}, {
      headers:{'Cache-Control':'public, max-age=120','X-Robots-Tag':'noindex'},
    });
  } catch {
    return unavailable(503);
  }
}
