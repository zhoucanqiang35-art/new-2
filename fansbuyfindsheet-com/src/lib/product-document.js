import { catalogDetail, catalogProducts } from './catalog-product.js';
import { savedSellerOptions } from './catalog-options.js';
import { savedQc } from './catalog-qc.js';
import { money } from './locale.js';

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

const featuredByCategory = new Map();
for (const item of catalogProducts) {
  const category = item.path.split('/')[1];
  const current = featuredByCategory.get(category) ?? [];
  if (current.length < 5) {
    current.push(item);
    featuredByCategory.set(category, current);
  }
}

export function productDocument(html, path, indexable = false) {
  const product = catalogDetail(path);
  if (!product) return html;
  const seed = { ...product, options: savedSellerOptions(product.id), qc: savedQc(product.id) };
  const json = JSON.stringify(seed).replaceAll('<', '\\u003c');
  const photo = escapeHtml(product.images[0]);
  const name = escapeHtml(product.name);
  const canonical = new URL('/product/', 'https://fansbuyfindsheet.com');
  canonical.searchParams.set('path', path);
  const breadcrumb = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      {'@type': 'ListItem', position: 1, name: 'Spreadsheet', item: new URL('/spreadsheet/', canonical).href},
      {'@type': 'ListItem', position: 2, name: product.name, item: canonical.href},
    ],
  };
  const schema = indexable ? `<script type="application/ld+json">${JSON.stringify(breadcrumb).replaceAll('<', '\\u003c')}</script>` : '';
  const metadata = `<link rel="canonical" href="${escapeHtml(canonical.href)}"><meta name="robots" content="${indexable ? 'index,follow' : 'noindex,follow'}">${schema}`;
  const category = path.split('/')[1];
  const related = (featuredByCategory.get(category) ?? []).filter(item => item.path !== path).slice(0, 4);
  const relatedLinks = related.map(item =>
    `<li><a href="/product/?path=${encodeURIComponent(item.path)}" translate="no">${escapeHtml(item.name)}</a></li>`
  ).join('');
  const links = relatedLinks
    ? `<aside class="shell"><h2>More listings in this category</h2><ul>${relatedLinks}</ul></aside>` : '';
  return html
    .replace(/(<h1 id="name">)[^<]*(<\/h1>)/, (_, start, end) => start + name + end)
    .replace('<div class="product-layout" id="product" hidden>', '<div class="product-layout" id="product">')
    .replace('<div class="primary-frame" id="frame" hidden>', '<div class="primary-frame" id="frame">')
    .replace('<p class="note" id="item-id"></p>', () => product.id ? `<p class="note" id="item-id">Weidian item ${escapeHtml(product.id)}</p>` : '<p class="note" id="item-id"></p>')
    .replace('<p id="price"></p>', () => Number(product.price) > 0
      ? `<p id="price" data-cny="${Number(product.price)}" data-main-catalog-path="${escapeHtml(path)}" data-main-catalog-id="${escapeHtml(product.id)}" title="Reference price">${money(product.price)}</p>`
      : '<p id="price">Check the original listing for price.</p>')
    .replace('<a id="buy" class="button purchase-button" hidden rel="nofollow"', () => product.buy ? `<a id="buy" class="button purchase-button" href="${escapeHtml(product.buy)}" rel="sponsored noopener"` : '<a id="buy" class="button purchase-button" hidden rel="nofollow"')
    .replace('<a id="source" href="https://findspreadsheet.com/"', () => `<a id="source" href="${escapeHtml(product.source)}"`)
    .replace('<script id="product-seed"', () => links + '<script id="product-seed"')
    .replace(/<title>[^<]*<\/title>/, () => `<title>${name} | Fansbuy Findsheet</title>`)
    .replace('<meta name="robots" content="noindex,follow">', () => metadata)
    .replace(/(name="description" content=")[^"]*"/, (_, start) => `${start}View listing photos, price, available warehouse QC and the Fansbuy purchase link for ${name}."`)
    .replace('id="product-seed" type="application/json">null</script>', () => `id="product-seed" type="application/json">${json}</script>`)
    .replace('<a data-copy-attrs id="open-image"', () => `<a href="${photo}" data-copy-attrs id="open-image"`)
    .replace('<img id="primary-image" alt=""', () => `<img src="${photo}" id="primary-image" alt="${name}"`);
}
