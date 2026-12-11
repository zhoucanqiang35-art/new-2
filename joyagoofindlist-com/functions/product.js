import catalog from '../public/catalog.json';

const origin = 'https://joyagoofindlist.com';
const products = new Map(catalog.products.map(product => [String(product.id), product]));

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

export async function onRequest({ request, env, next }) {
  if (!['GET', 'HEAD'].includes(request.method)) return next();
  const url = new URL(request.url);
  if (url.hostname === 'www.joyagoofindlist.com') {
    url.hostname = 'joyagoofindlist.com';
    return Response.redirect(url, 301);
  }
  if (url.origin !== origin) return next();

  const id = url.searchParams.get('id');
  const product = products.get(id);
  if (!product) {
    return new Response(request.method === 'HEAD' ? null : 'Product not found.', {
      status: 404,
      headers: { 'X-Robots-Tag': 'noindex' },
    });
  }

  const asset = await env.ASSETS.fetch(new URL('/product/', origin));
  if (!asset.ok) return new Response('Product page temporarily unavailable.', { status: 503 });

  const canonical = new URL('/product/', origin);
  canonical.searchParams.set('id', id);
  const headers = new Headers(asset.headers);
  for (const header of ['content-length', 'etag', 'x-robots-tag']) headers.delete(header);
  if (request.method === 'HEAD') return new Response(null, { headers });

  const title = `${product.name} | Joyagoo Findlist`;
  const intro = `See the source listing, seller photo and available warehouse QC for ${product.name}.`;
  const image = product.featuredPhoto || product.image;
  const summary = `<div class="page-heading"><a href="/catalog/" data-i="catalog">Browse</a>
    <h1>${escapeHtml(product.name)}</h1><p>${escapeHtml(intro)}</p></div>
    ${image ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(product.name)}" width="600" height="600" decoding="async">` : ''}`;

  return new HTMLRewriter()
    .on('title', { element(node) { node.setInnerContent(title); } })
    .on('meta[name="robots"], link[rel="canonical"]', { element(node) { node.remove(); } })
    .on('meta[name="description"]', { element(node) { node.setAttribute('content', intro); } })
    .on('head', { element(node) { node.append(`<link rel="canonical" href="${escapeHtml(canonical.href)}">`, { html: true }); } })
    .on('#detail', { element(node) { node.setInnerContent(summary, { html: true }); } })
    .transform(new Response(asset.body, { headers }));
}
