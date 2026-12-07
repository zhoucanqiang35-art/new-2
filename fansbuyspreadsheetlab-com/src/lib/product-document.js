import { catalogDetail } from './catalog-product.js';
import { savedSellerOptions } from './catalog-options.js';
import { savedQc } from './catalog-qc.js';

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function productDocument(html, path, indexable = false) {
  const product = catalogDetail(path);
  if (!product) return html;
  const seed = { ...product, options: savedSellerOptions(product.id), qc: savedQc(product.id) };
  const json = JSON.stringify(seed).replaceAll('<', '\\u003c');
  const photo = escapeHtml(product.images[0]);
  const name = escapeHtml(product.name);
  const canonical = new URL('/product/', 'https://fansbuyspreadsheetlab.com');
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
  return html
    .replace(/<title>[^<]*<\/title>/, () => `<title>${name} | FansBuy Spreadsheet Lab</title>`)
    .replace('<meta name="robots" content="noindex,follow">', () => metadata)
    .replace(/(name="description" content=")[^"]*"/, (_, start) => `${start}View listing photos, price, available warehouse QC and the Fansbuy purchase link for ${name}."`)
    .replace('id="product-seed" type="application/json">null</script>', () => `id="product-seed" type="application/json">${json}</script>`)
    .replace('<img id="primary-image"', () => `<img src="${photo}" id="primary-image"`);
}
