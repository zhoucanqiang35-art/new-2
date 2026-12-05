import { load } from 'cheerio/slim';
import { brand } from './platform.mjs';
import { allowIndexing, productCanonical } from './seo.mjs';
import { catalogFilters, catalogUrl, snapshotPage } from './paging.mjs';
import { formatPrice } from './preferences.mjs';
import { purchaseOptions } from './purchase-options.mjs';
import { origin, safeImage, sourcePath } from './source.mjs';

const measurementId = 'G-3BVSDTYR9G';
const bingVerification = 'E34A6C20A8A058592D1DC4B20523F6CB';

function addProductionTags($, url, pageLocation = brand.origin + url.pathname) {
  if (url.origin !== brand.origin) return;

  const head = $('head');
  if (url.pathname === '/') {
    head.append($('<meta>').attr({ name: 'msvalidate.01', content: bingVerification }));
  }
  const location = JSON.stringify(pageLocation).replace(/</g, '\\u003c');
  head.append(
    $('<script async></script>').attr('src', 'https://www.googletagmanager.com/gtag/js?id=' + measurementId),
    $('<script></script>').text(`
      window.dataLayer = window.dataLayer || [];
      function gtag() { window.dataLayer.push(arguments); }
      const analyticsReferrer = document.referrer ? new URL(document.referrer) : null;
      gtag('js', new Date());
      gtag('config', '${measurementId}', {
        page_location: ${location},
        page_referrer: analyticsReferrer ? analyticsReferrer.origin + analyticsReferrer.pathname : '',
        allow_google_signals: false,
        allow_ad_personalization_signals: false
      });
    `),
  );
}

function htmlResponse($, template, status = template.status) {
  const headers = new Headers(template.headers);
  headers.delete('content-length');
  headers.delete('content-encoding');
  headers.delete('etag');
  if (!$('meta[name="robots"]').length) headers.delete('x-robots-tag');
  headers.set('content-type', 'text/html; charset=utf-8');
  headers.set('cache-control', 'no-cache');
  return new Response($.html(), { status, headers });
}

export async function renderLandingPage(template, url) {
  const $ = load(await template.text());
  allowIndexing($, url, brand.origin + url.pathname);
  addProductionTags($, url);
  return htmlResponse($, template);
}

function addProductCard($, item, index) {
  const image = $('<img>').attr({
    src: safeImage(item.image), alt: '', width: '300', height: '264', decoding: 'async',
    loading: index < 6 ? 'eager' : 'lazy',
  });
  const copy = $('<div class="card-copy">').append($('<strong>').text(item.title));
  if (item.price) copy.append($('<span>').attr('data-price-cny', item.price).text(formatPrice(item.price)));
  return $('<a class="product-card">')
    .attr('href', '/product/?source=' + encodeURIComponent(item.path))
    .append(image, copy);
}

export async function renderCatalogPage(template, url, catalog) {
  const $ = load(await template.text());
  addProductionTags($, url);
  const filters = catalogFilters(url.searchParams);
  if (!filters.q && filters.category === 'all' && filters.sort === 'latest' && filters.page === 1) {
    allowIndexing($, url, brand.origin + '/catalog/');
  }
  const { products, hasPrev, hasNext } = snapshotPage(catalog.values(), filters);
  $('#catalog-query').attr('value', filters.q);
  $('#sort option').filter((_, option) => $(option).val() === filters.sort).attr('selected', 'selected');
  $('[data-category]').each((_, node) => {
    const link = $(node);
    const category = link.attr('data-category');
    link.attr('href', catalogUrl({ ...filters, category, page: 1 }));
    if (category === filters.category) link.attr('aria-current', 'true');
  });
  $('#catalog-results').attr('data-initial', '').empty().append(products.map((item, index) => addProductCard($, item, index)));
  $('#catalog-status').text('Page ' + filters.page + ' · ' +
    (products.length ? products.length + (products.length === 1 ? ' product' : ' products') : 'No matching products'));
  if (hasPrev) $('#previous').removeAttr('aria-disabled').attr('href', catalogUrl({ ...filters, page: filters.page - 1 }));
  if (hasNext) $('#next').removeAttr('aria-disabled').attr('href', catalogUrl({ ...filters, page: filters.page + 1 }));
  return htmlResponse($, template);
}

async function loadJson(env, url, path) {
  try {
    const response = await env.ASSETS.fetch(new Request(new URL(path, url)));
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

function showVariantPreview($, options, photos) {
  const groups = [...(options?.groups ?? [])].filter(group => group.values?.length);
  groups.sort((a, b) => Number(b.values.some(value => value.image)) - Number(a.values.some(value => value.image)));
  if (!groups.some(group => group.values.some(value => value.image))) {
    groups.unshift({ name: 'Detail photos', values: photos.map((image, index) => ({ image, label: 'Detail photo ' + (index + 1) })) });
  }
  $('#variants').append(groups.map(group => {
    const name = group.name.replace(/[.。]+$/, '');
    const tiles = $('<div class="tile-grid variant-values" role="group">').attr('aria-label', name);
    if (group.values.some(value => value.image)) tiles.addClass('variant-images');
    for (const value of group.values) {
      const thumbnail = $('<button type="button">').attr('aria-label', value.label);
      const image = safeImage(value.image);
      if (image) thumbnail.append($('<img alt="" loading="lazy">').attr('src', image));
      else thumbnail.text(value.label);
      tiles.append(thumbnail);
    }
    return $('<section class="variant-group">').append($('<h2>').text(name), tiles);
  }));
}

export async function renderProductPage(template, url, catalog, env) {
  const $ = load(await template.text());
  const path = sourcePath(url.searchParams.get('source'));
  const item = catalog.get(path);
  if (!item) {
    $('#product-status').text(path
      ? 'This product is unavailable in the USFans spreadsheet.'
      : 'Select a product from the spreadsheet.');
    return htmlResponse($, template, url.searchParams.has('source') ? 404 : 200);
  }

  const canonical = productCanonical(path);
  $('link[rel="canonical"]').attr('href', canonical);
  allowIndexing($, url, canonical);
  addProductionTags($, url, canonical);

  const [galleries, purchaseGalleries, specs, qc] = await Promise.all([
    loadJson(env, url, '/data/gallery/' + (Number(item.id) % 32) + '.json'),
    loadJson(env, url, '/data/purchase-gallery/' + (Number(item.productId.slice(-2)) % 16) + '.json'),
    loadJson(env, url, '/data/specs.json'),
    loadJson(env, url, '/data/qc.json'),
  ]);
  const options = specs?.[item.productId];
  const official = purchaseGalleries?.[item.productId];
  const photos = [...new Set([
    ...(official?.length ? official : options?.photos ?? []),
    ...(galleries?.[item.id] ?? []),
    item.image,
  ].map(safeImage).filter(Boolean))];
  const offers = purchaseOptions(item);
  const source = origin + path;
  $('title').text(item.title + ' | USFans Sheet Lab');
  $('#product-status').empty();
  $('#product-detail').removeAttr('hidden');
  $('#product-name').text(item.title);
  if (photos[0]) $('head').append($('<link rel="preconnect">').attr('href', new URL(photos[0]).origin));
  $('#detail-photo').attr({ src: photos[0], alt: item.title, fetchpriority: 'high' });
  $('#detail-id').text('Weidian ID ' + item.productId);
  $('#detail-price').text(formatPrice(item.price) || 'Price unavailable');
  if (item.price) {
    $('#detail-price').attr('data-price-cny', item.price);
    $('#source-price').removeAttr('hidden').attr('data-source-price-cny', item.price)
      .find('span').text(formatPrice(item.price, 'CNY'));
  }
  $('#buy').attr('href', offers.href).text(offers.direct ? 'Buy on USFans' : 'Search on USFans');
  $('#source').attr('href', source);
  if (!offers.agentProducts) $('#purchase-note').removeAttr('hidden');
  $('#platform-tiles').append(offers.links.map(agent =>
    $('<a target="_blank" rel="nofollow sponsored noopener">').attr('href', agent.href).append(
      $('<img width="24" height="24" alt="">').attr('src', agent.logo),
      $('<span class="agent-name">').text(agent.name),
    )));
  $('#thumbs').append(photos.map((photo, index) =>
    $('<button type="button">').attr({ 'aria-pressed': String(index === 0), 'aria-label': 'Show product photo ' + (index + 1) })
      .append($('<img alt="" loading="lazy">').attr('src', photo))));
  showVariantPreview($, options, photos);
  $('#detail-photos').removeAttr('hidden');
  $('#detail-photo-grid').append(photos.map((photo, index) =>
    $('<a target="_blank" rel="noopener">').attr('href', photo)
      .append($('<img loading="lazy">').attr({ src: photo, alt: 'Detail photo ' + (index + 1) }))));
  const savedQC = qc?.items?.[item.productId];
  $('#qc').removeAttr('hidden');
  $('#qc-source').removeAttr('hidden').attr('href', source + '#qcPhotosStatus');
  if (savedQC?.images?.length) {
    $('#qc-status').text('Public inspection images supplied by FindSpreadsheet.');
    $('#qc-images').append(savedQC.images.map((image, index) => {
      const media = image.video
        ? $('<video controls preload="none" playsinline>')
        : $('<img loading="lazy">').attr('alt', image.label || 'QC photo ' + (index + 1));
      const figure = $('<div>').append(media.attr('src', image.url));
      if (image.label) figure.append($('<small>').text(image.label));
      return figure;
    }));
  } else if (savedQC?.status === 'none') {
    $('#qc-status').text('FindSpreadsheet reported no public inspection photos for this item.');
  }

  const seeded = JSON.stringify({ ...item, images: photos, options, savedQC, qcDate: qc?.checked })
    .replace(/</g, '\\u003c');
  $('.product-page > noscript').remove();
  $('body').append('<script id="product-initial" type="application/json">' + seeded + '</script>');
  return htmlResponse($, template);
}
