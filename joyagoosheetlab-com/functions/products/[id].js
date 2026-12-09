import listings from '../_lib/catalog-index.json';
const origin = 'https://joyagoosheetlab.com';
const rootSelector = '[data-catalog="detail"]';

function escape(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

export async function onRequest({request, params, env, next}) {
  if (request.method !== "GET" && request.method !== "HEAD") return next();
  const item = Object.hasOwn(listings, params.id) ? listings[params.id] : null;
  if (!item) return next();
  const asset = await env.ASSETS.fetch(new URL('/product/', request.url));
  if (!asset.ok) return new Response('Product page temporarily unavailable', {status: 503});
  const title = item.name + ' | Joyagoo Findsheet';
  const canonical = origin + '/products/' + params.id + '/';
  const fields = new Headers(asset.headers);
  for (const name of ['etag','content-length','x-robots-tag']) fields.delete(name);
  const fragment = `<a href="/spreadsheet/">Browse spreadsheet</a><h1>${escape(item.name)}</h1>
    <img src="${escape(item.image)}" alt="${escape(item.name)}" width="620" height="620">
    <p>Weidian item ${escape(params.id)}</p>
    <a class="btn" href="${escape(item.buy)}" rel="sponsored noopener" target="_blank">Buy on Joyagoo</a>`;
  return new HTMLRewriter()
    .on('title', {element(el) { el.setInnerContent(title); }})
    .on('meta[name="robots"], link[rel="canonical"]', {element(el) { el.remove(); }})
    .on('meta[name="description"]', {element(el) {
      el.setAttribute('content', 'Compare seller photos and available purchase options for ' + item.name + '.');
    }})
    .on('head', {element(el) { el.append('<link rel="canonical" href="' + canonical + '">', {html:true}); }})
    .on(rootSelector, {element(el) { el.setAttribute('data-catalog-item', item.record); el.setInnerContent(fragment, {html:true}); }})
    .transform(new Response(asset.body, {headers: fields}));
}
