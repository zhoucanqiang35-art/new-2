import { locales } from './locales.js';
import exchange from './rates.json';

const one = (selector, scope = document) => scope.querySelector(selector);
const all = (selector, scope = document) => [...scope.querySelectorAll(selector)];
function readPreference(key) {
  try { return localStorage.getItem('piko-lab-' + key); } catch { return null; }
}
function savePreference(key, value) {
  try { localStorage.setItem('piko-lab-' + key, value); } catch { /* Storage can be disabled. */ }
}

let language = readPreference('language');
let currency = readPreference('currency');
if (!Object.hasOwn(locales, language)) language = 'en';
if (!Object.hasOwn(exchange.rates, currency)) currency = 'USD';

const textNodes = all('[data-i]').map(node => [node, node.textContent]);
const chineseText = all('[data-zh]').map(node => [node, node.textContent]);
const placeholders = all('[data-placeholder]').map(node => [node, node.placeholder]);
const variantOptions = all('[data-variant-label]').map(node => [node, node.textContent]);
const ariaLabels = all('[data-i-aria]').map(node => [node, node.getAttribute('aria-label')]);
const localeRequests = new Map();
let productCopy;
const strings = (key, fallback) => productCopy?.labels[key] ?? locales[language].strings[key] ?? fallback;
const localizedTitle = (id, title) => productCopy?.titles[id] ?? title;

function setProductTitle(node, id, title) {
  node.dataset.productTitle = id;
  node.dataset.sourceTitle = title;
  node.textContent = localizedTitle(id, title);
}

function localizeProductTitles(scope = document) {
  for (const node of all('[data-product-title]', scope)) {
    const title = localizedTitle(node.dataset.productTitle, node.dataset.sourceTitle);
    node.textContent = title;
    const photo = node.closest('[data-product], .photo-story, [data-record]')?.querySelector('img');
    if (photo) photo.alt = title;
    if (node.tagName === 'H1') document.title = title + ' | Pikobuy Spreadsheet Lab';
  }
}

async function loadProductCopy(selected) {
  if (selected === 'en') return;
  if (!localeRequests.has(selected)) {
    localeRequests.set(selected, fetch('/product-locales/' + selected + '.json').then(response => {
      if (!response.ok) throw new Error('Product locale request failed');
      return response.json();
    }).catch(() => {
      localeRequests.delete(selected);
    }));
  }
  const copy = await localeRequests.get(selected);
  if (selected !== language || !copy) return;
  productCopy = copy;
  syncPreferences();
  updateCatalogPreferences();
}
let updateCatalogPreferences = () => {};
function updatePrices(scope = document) {
  const formatter = new Intl.NumberFormat(language, { style: 'currency', currency });
  for (const node of all('[data-money]', scope)) {
    if (!node.dataset.money) continue;
    node.textContent = formatter.format(Number(node.dataset.money) * exchange.rates[currency]);
    if (currency !== 'USD') node.title = 'Reference exchange rate · ' + exchange.date;
    else node.removeAttribute('title');
  }
}
function syncPreferences() {
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  one('[data-language-current]').textContent = language.split('-')[0].toUpperCase();
  one('[data-currency-current]').textContent = currency;
  for (const [node, fallback] of textNodes) node.textContent = strings(node.dataset.i, fallback);
  for (const [node, fallback] of chineseText) node.textContent = language === 'zh-CN' ? node.dataset.zh : fallback;
  for (const [node, original] of variantOptions) {
    node.textContent = (language === 'zh-CN' && node.dataset.variantOriginal)
      || productCopy?.options?.[original] || original;
  }
  for (const [node, fallback] of placeholders) node.placeholder = strings(node.dataset.placeholder, fallback);
  for (const [node, fallback] of ariaLabels) {
    const label = productCopy?.labels[node.dataset.iAria];
    node.setAttribute('aria-label', label && node.dataset.ariaNumber
      ? label + ' ' + node.dataset.ariaNumber
      : label ?? fallback);
  }
  localizeProductTitles();
  updatePrices();
  for (const item of all('[data-language-options] button')) item.setAttribute('aria-pressed', String(item.value === language));
  for (const item of all('[data-currency-options] button')) item.setAttribute('aria-pressed', String(item.value === currency));
}

function setupPicker(kind, choices) {
  const chooser = one('[data-picker="' + kind + '"]');
  const options = one('[data-' + kind + '-options]');
  for (const [value, label] of choices) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tile';
    button.value = value;
    button.textContent = label;
    options.append(button);
  }
  chooser.addEventListener('toggle', () => {
    if (chooser.open) for (const other of all('.picker[open]')) if (other !== chooser) other.open = false;
  });
  options.addEventListener('click', event => {
    const option = event.target.closest('button');
    if (!option) return;
    if (kind === 'language' && language !== option.value) {
      language = option.value;
      productCopy = undefined;
      void loadProductCopy(language);
    }
    if (kind === 'currency') currency = option.value;
    savePreference(kind, option.value);
    syncPreferences();
    updateCatalogPreferences();
    chooser.open = false;
    one('summary', chooser).focus();
  });
}
setupPicker('language', Object.entries(locales).map(([code, entry]) => [code, entry.label]));
setupPicker('currency', Object.keys(exchange.rates).map(code => [code, code]));
syncPreferences();
void loadProductCopy(language);
document.addEventListener('pointerdown', event => {
  for (const open of all('.picker[open]')) if (!open.contains(event.target)) open.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  for (const open of all('.picker[open]')) {
    open.open = false;
    one('summary', open).focus();
  }
});

function normalized(input) {
  const trimmed = input.trim();
  try {
    const address = /^(?:www\.)?weidian\.com\//i.test(trimmed) ? 'https://' + trimmed : trimmed;
    const original = new URL(address);
    const source = original.searchParams.get('productUrl');
    if (source) {
      const itemId = new URL(source).searchParams.get('itemID');
      if (itemId) return itemId;
    }
    return original.searchParams.get('itemID') ?? trimmed.toLowerCase();
  } catch {
    return trimmed.toLowerCase();
  }
}
let catalogRequest;
function loadMainCatalog() {
  catalogRequest ??= fetch('/main-catalog.json').then(response => {
    if (!response.ok) throw new Error('Catalog request failed');
    return response.json();
  }).catch(error => {
    catalogRequest = undefined;
    throw error;
  });
  return catalogRequest;
}

function buildCatalogCard(template, [id, item, title, price, image, , kind]) {
  const card = template.content.firstElementChild.cloneNode(true);
  Object.assign(card.dataset, { id, item, title, category: kind, price: price ?? '' });
  one('a', card).href = '/spreadsheet/item/?id=' + encodeURIComponent(id);
  const picture = one('img', card);
  if (image) picture.src = image;
  else picture.hidden = true;
  setProductTitle(one('h3', card), id, title);
  one('.product-category', card).textContent = strings(kind, strings('catalogOther', 'Other finds'));
  const cost = one('[data-money]', card);
  cost.hidden = price === null;
  cost.dataset.money = price ?? '';
  return card;
}

function catalogPrice(value) {
  return value ? Number(value) : null;
}

const catalog = one('[data-catalog]');
if (catalog) {
  const params = new URLSearchParams(location.search);
  const query = one('input[name="q"]', catalog);
  const list = one('[data-results]', catalog);
  const original = new Map(all('[data-product]', list).map(card => [card.dataset.id, card]));
  const sort = one('[data-sort]', catalog);
  const filters = all('[data-filter]', catalog);
  const template = one('[data-catalog-card-template]', catalog);
  const indexStatus = one('[data-index-status]', catalog);
  const pagination = one('[data-catalog-pagination]', catalog);
  const categoryNames = new Map(filters.map(button => {
    const key = button.dataset.filter;
    const names = Object.values(locales).map(({ strings }) => strings[key]).filter(Boolean);
    return [key, [...new Set(names.map(name => name.normalize('NFKC').toLowerCase()))]];
  }));
  categoryNames.set('other', ['other', '其他商品']);
  const pageSize = 48;
  let page = Math.max(1, Math.floor(Number(params.get('page')) || 1));
  let category = filters.some(item => item.dataset.filter === params.get('category')) ? params.get('category') : 'all';
  let records = [...original.values()].map(({ dataset: { id, item, title, price, category } }) =>
    [id, item, title, catalogPrice(price), '', '', category]);
  let indexState = 'loading';
  query.value = params.get('q') ?? '';
  sort.value = ['low', 'high', 'name'].includes(params.get('sort')) ? params.get('sort') : 'default';

  function cardFor(row) {
    return original.get(row[0]) ?? buildCatalogCard(template, row);
  }

  function filter() {
    const q = normalized(query.value.normalize('NFKC'));
    const terms = q.split(/\s+/).filter(Boolean);
    const sourceLink = /^https?:\/\/(?:www\.)?findspreadsheet\.com\//i.test(query.value.trim())
      ? query.value.trim().split(/[?#]/, 1)[0].replace('://www.', '://') : '';
    const matches = records.filter(([id, item, title, , , source, kind]) => {
      if (category !== 'all' && category !== kind) return false;
      const name = title.normalize('NFKC').toLowerCase();
      const translated = localizedTitle(id, title).normalize('NFKC').toLowerCase();
      const labels = categoryNames.get(kind) ?? [];
      return terms.every(term => name.includes(term) || translated.includes(term) || labels.some(label => label.includes(term)))
        || item.includes(q) || id === q || (sourceLink && source === sourceLink);
    });
    const compare = {
      low: (a, b) => (a[3] ?? Infinity) - (b[3] ?? Infinity),
      high: (a, b) => (b[3] ?? -Infinity) - (a[3] ?? -Infinity),
      name: (a, b) => localizedTitle(a[0], a[2]).localeCompare(localizedTitle(b[0], b[2]), language),
    }[sort.value];
    if (compare) matches.sort(compare);
    const pages = Math.max(1, Math.ceil(matches.length / pageSize));
    const visiblePage = Math.min(page, pages);
    if (indexState !== 'loading') page = visiblePage;
    list.replaceChildren(...matches.slice((visiblePage - 1) * pageSize, visiblePage * pageSize).map(cardFor));
    localizeProductTitles(list);
    updatePrices(list);
    for (const item of filters) {
      const active = item.dataset.filter === category;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    }
    one('[data-count]', catalog).textContent = matches.length;
    one('[data-count-status]', catalog).textContent = matches.length + ' ' + strings('results', 'products');
    one('[data-empty]', catalog).hidden = Boolean(matches.length) || indexState === 'loading';
    one('[data-page-indicator]', pagination).textContent = visiblePage + ' / ' + pages;
    for (const button of all('[data-page-step]', pagination)) {
      button.disabled = Number(button.dataset.pageStep) < 0 ? visiblePage <= 1 : visiblePage >= pages;
    }
    pagination.hidden = pages <= 1;
    indexStatus.hidden = indexState === 'ready';
    indexStatus.textContent = indexState === 'loading'
      ? strings('indexLoading', 'Loading the full catalog…')
      : strings('indexError', 'The complete catalog could not load. Showing the products available now.');
    const next = new URL(location.href);
    for (const [key, value] of [
      ['q', query.value.trim()], ['category', category === 'all' ? '' : category],
      ['sort', sort.value === 'default' ? '' : sort.value], ['page', page === 1 ? '' : String(page)],
    ]) {
      if (value) next.searchParams.set(key, value);
      else next.searchParams.delete(key);
    }
    history.replaceState(null, '', next);
  }

  function applyFilters() {
    page = 1;
    filter();
  }

  one('form', catalog).addEventListener('submit', event => {
    event.preventDefault();
    if (query.value.trim()) category = 'all';
    applyFilters();
  });
  query.addEventListener('input', applyFilters);
  sort.addEventListener('change', applyFilters);
  for (const item of filters) item.addEventListener('click', () => {
    category = item.dataset.filter;
    applyFilters();
  });
  for (const button of all('[data-page-step]', pagination)) button.addEventListener('click', () => {
    page += Number(button.dataset.pageStep);
    filter();
    list.scrollIntoView({ block: 'start' });
  });
  updateCatalogPreferences = filter;
  filter();
  loadMainCatalog().then(source => {
    const seen = new Set(source.map(([id]) => id));
    records = source.map(row => {
      const local = original.get(row[0]);
      if (!local) return row;
      const { item, title, price, category } = local.dataset;
      return [row[0], item, title, catalogPrice(price), row[4], row[5], category];
    }).concat(records.filter(([id]) => !seen.has(id)));
    indexState = 'ready';
    filter();
  }).catch(() => {
    indexState = 'error';
    filter();
  });
}

const catalogItem = one('[data-catalog-item]');
if (catalogItem) {
  const itemId = new URLSearchParams(location.search).get('id');
  const itemStatus = one('[data-item-status]', catalogItem);
  loadMainCatalog().then(rows => {
    const row = rows.find(([id]) => id === itemId);
    if (!row) throw new Error('Item unavailable');
    const [, item, title, price, image, source] = row;
    const record = one('[data-record]', catalogItem);
    setProductTitle(one('h1', record), itemId, title);
    const picture = one('img', record);
    picture.alt = title;
    if (image) picture.src = image;
    else picture.hidden = true;
    const cost = one('[data-money]', record);
    cost.hidden = price === null;
    cost.dataset.money = price ?? '';
    const itemNumber = one('[data-item-number]', record);
    itemNumber.textContent = item ? strings('weidianItem', 'Weidian item') + ' ' + item : '';
    one('[data-item-source]', record).href = source;
    if (/^\d+$/.test(item)) {
      const buy = new URL('https://www.pikobuy.com/product/detail');
      buy.searchParams.set('productUrl', 'https://weidian.com/item.html?itemID=' + item);
      const link = one('[data-item-buy]', record);
      link.href = buy.href;
      link.hidden = false;
    }
    localizeProductTitles(record);
    record.hidden = false;
    itemStatus.hidden = true;
    updatePrices(record);
    updateCatalogPreferences = () => {
      itemNumber.textContent = item ? strings('weidianItem', 'Weidian item') + ' ' + item : '';
    };
  }).catch(() => {
    itemStatus.textContent = strings('itemUnavailable', 'This product could not be found in the catalog.');
    updateCatalogPreferences = () => {
      itemStatus.textContent = strings('itemUnavailable', 'This product could not be found in the catalog.');
    };
  });
}

const photo = one('[data-main-photo]');
if (photo) {
  const photoLink = one('[data-main-photo-link]');
  const thumbnails = all('[data-gallery-photo]');
  const count = one('[data-gallery-count]');
  let active = 0;
  function selectPhoto(index) {
    active = index;
    const thumbnail = thumbnails[index];
    photo.src = thumbnail.dataset.galleryPhoto;
    photoLink.href = thumbnail.dataset.galleryPhoto;
    for (const item of thumbnails) item.setAttribute('aria-pressed', String(item === thumbnail));
    count.textContent = (active + 1) + ' / ' + thumbnails.length;
    thumbnail.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  thumbnails.forEach((thumbnail, index) => thumbnail.addEventListener('click', () => selectPhoto(index)));
  for (const arrow of all('[data-gallery-step]')) {
    arrow.addEventListener('click', () => {
      const next = active + Number(arrow.dataset.galleryStep);
      selectPhoto((next + thumbnails.length) % thumbnails.length);
    });
  }
}

const copyProduct = one('[data-copy-product]');
if (copyProduct) {
  const status = one('[data-copy-status]');
  copyProduct.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      status.textContent = strings('productCopied', 'Product link copied.');
    } catch {
      status.textContent = strings('copyUnavailable', 'Copy the product link from your browser address bar.');
    }
  });
}

const photoSearch = one('[data-photo-search]');
if (photoSearch) {
  const cards = new Map(all('[data-product]', photoSearch).map(card => [card.dataset.id, card]));
  const template = one('[data-catalog-card-template]', photoSearch);
  const input = one('input[type=file]', photoSearch);
  const preview = one('[data-image-preview]', photoSearch);
  const results = one('[data-photo-results]', photoSearch);
  const status = one('[data-photo-status]', photoSearch);
  const drop = one('[data-drop]', photoSearch);
  const qcForm = one('[data-qc-form]', photoSearch);
  const gallery = one('[data-qc-gallery]', photoSearch);
  const imageSize = 12;
  let indexPromise;
  let photoRecords;
  let previewUrl;
  let attempt = 0;

  function loadIndex() {
    indexPromise ??= fetch('/image-index.json').then(response => {
      if (!response.ok) throw new Error('Photo index request failed');
      return response.json();
    }).catch(error => {
      indexPromise = undefined;
      throw error;
    });
    return indexPromise;
  }

  async function loadPhotoRecords() {
    if (!photoRecords) photoRecords = new Map((await loadMainCatalog()).map(row => [row[0], row]));
    return photoRecords;
  }

  function beginSearch() {
    results.hidden = true;
    preview.hidden = true;
    if (gallery) gallery.replaceChildren();
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = undefined;
    }
    return ++attempt;
  }

  const photoLabels = {
    qc: ['qc', 'QC photos'],
    product: ['productPhotos', 'Product photos'],
    variant: ['matchedVariant', 'Variant photo'],
  };

  function localizeMatches() {
    for (const card of all('[data-product]:not([hidden])', results)) {
      one('.product-category', card).textContent = strings(card.dataset.category,
        strings('catalogOther', 'Other finds'));
      for (const label of all('[data-photo-kind]', card)) {
        label.textContent = strings(...photoLabels[label.dataset.photoKind]);
      }
    }
    for (const heading of gallery ? all('[data-photo-heading]', gallery) : []) {
      heading.textContent = strings(heading.dataset.photoHeading, heading.dataset.fallback);
    }
  }

  function showMatches(matches, records) {
    for (const card of cards.values()) card.hidden = true;
    const visible = [];
    for (const { id, src, kind } of matches) {
      const row = records.get(id);
      const card = cards.get(id) ?? (row && buildCatalogCard(template, row));
      if (!card) continue;
      const picture = one('.product-media img', card);
      picture.src = src;
      picture.hidden = false;
      for (const label of all('[data-photo-kind]', card)) label.hidden = label.dataset.photoKind !== kind;
      one('.product-link', card).hash = kind === 'qc' ? 'qc' : '';
      card.hidden = false;
      visible.push(card);
    }
    results.replaceChildren(...visible);
    results.hidden = visible.length === 0;
    localizeProductTitles(results);
    localizeMatches();
    updatePrices(results);
    return visible.length;
  }
  updateCatalogPreferences = localizeMatches;

  async function vector(src) {
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = imageSize;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.fillStyle = '#fff';
    context.fillRect(0, 0, imageSize, imageSize);
    context.imageSmoothingQuality = 'high';
    context.drawImage(img, 0, 0, imageSize, imageSize);
    const rgba = context.getImageData(0, 0, imageSize, imageSize).data;
    const rgb = new Uint8Array(imageSize * imageSize * 3);
    for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {
      rgb.set(rgba.subarray(i, i + 3), j);
    }
    return rgb;
  }

  function histogram(rgb) {
    const result = new Uint16Array(64);
    for (let i = 0; i < rgb.length; i += 3) {
      result[(rgb[i] >> 6) * 16 + (rgb[i + 1] >> 6) * 4 + (rgb[i + 2] >> 6)]++;
    }
    return result;
  }

  function distance(query, queryHistogram, rgb) {
    const color = histogram(rgb).reduce((sum, value, i) => sum + Math.abs(value - queryHistogram[i]), 0);
    let spatial = 0;
    for (let i = 0; i < query.length; i++) spatial += Math.abs(query[i] - rgb[i]);
    return color * .4 / (imageSize * imageSize) + spatial * .6 / (query.length * 255);
  }

  async function searchFile(file) {
    if (!file) return;
    const request = beginSearch();
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      status.textContent = strings('imageInvalid', 'Choose a JPG, PNG, or WebP image under 10 MB.');
      return;
    }
    previewUrl = URL.createObjectURL(file);
    one('img', preview).src = previewUrl;
    preview.hidden = false;
    status.textContent = strings('imageBusy', 'Comparing photos…');
    let query;
    try {
      query = await vector(previewUrl);
    } catch {
      if (request === attempt) status.textContent = strings('imageError', 'This photo could not be read. Try another image.');
      return;
    }
    try {
      const [index, records] = await Promise.all([loadIndex(), loadPhotoRecords()]);
      if (request !== attempt) return;
      const queryHistogram = histogram(query);
      const best = new Map();
      for (const [src, encoded, owners] of index) {
        const rgb = Uint8Array.from(atob(encoded), byte => byte.charCodeAt(0));
        const score = distance(query, queryHistogram, rgb);
        for (const [id, kind] of owners) {
          if (!best.has(id) || score < best.get(id).score) best.set(id, { id, kind, src, score });
        }
      }
      const ranked = [...best.values()].sort((a, b) => a.score - b.score).slice(0, 12);
      const count = showMatches(ranked, records);
      status.textContent = strings('imageMatches', 'Similar finds') + ' · ' + count;
    } catch {
      if (request === attempt) status.textContent = strings('imageIndexError', 'The photo index could not be loaded. Please try again.');
    }
  }

  function renderLookupPhotos(photos, records) {
    const groups = [
      ['qc', 'qc', 'QC photos'],
      ['product', 'productPhotos', 'Product photos'],
      ['variant', 'matchedVariants', 'Variant photos'],
    ];
    for (const [kind, key, fallback] of groups) {
      const matches = photos.filter(photo => photo.kind === kind);
      if (!matches.length) continue;
      const section = document.createElement('section');
      section.className = 'lookup-photos';
      const heading = document.createElement('h2');
      heading.dataset.photoHeading = key;
      heading.dataset.fallback = fallback;
      heading.textContent = strings(key, fallback);
      const grid = document.createElement('div');
      grid.className = 'product-grid photo-grid';
      for (const { src, id } of matches) {
        const link = document.createElement('a');
        link.href = src;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        const img = document.createElement('img');
        img.src = src;
        img.alt = localizedTitle(id, cards.get(id)?.dataset.title ?? records.get(id)?.[2] ?? '');
        img.loading = 'lazy';
        img.width = img.height = 240;
        link.append(img);
        grid.append(link);
      }
      section.append(heading, grid);
      gallery.append(section);
    }
  }

  if (qcForm) {
    qcForm.addEventListener('submit', async event => {
      event.preventDefault();
      const query = normalized(new FormData(qcForm).get('q'));
      const request = beginSearch();
      status.textContent = strings('imageLookupBusy', 'Looking up photos…');
      try {
        const [index, records] = await Promise.all([loadIndex(), loadPhotoRecords()]);
        if (request !== attempt) return;
        const id = records.has(query) ? query : [...records.values()].find(([, item]) => item && item === query)?.[0];
        if (!id) {
          status.textContent = strings('qcMissing', 'No product matches this ID.');
          return;
        }
        const photos = index.flatMap(([src, , owners]) => owners.filter(([owner]) => owner === id)
          .map(([, kind]) => ({ src, id, kind })));
        const catalogPhoto = records.get(id)?.[4];
        if (catalogPhoto && !photos.some(({ src }) => src === catalogPhoto)) {
          photos.push({ id, src: catalogPhoto, kind: 'product' });
        }
        if (!photos.length) {
          status.textContent = strings('qcNoPhotos', 'No photos are available for this product.');
          return;
        }
        const qc = photos.find(photo => photo.kind === 'qc');
        showMatches([qc ?? photos[0]].filter(Boolean), records);
        renderLookupPhotos(photos, records);
        status.textContent = qc
          ? strings('qcMatch', 'Warehouse QC and listing photos are shown below.')
          : strings('qcProductFallback', 'No warehouse QC is available for this item. Its product and variant photos are shown below.');
      } catch {
        if (request === attempt) status.textContent = strings('imageIndexError', 'The photo index could not be loaded. Please try again.');
      }
    });
  }

  input.addEventListener('change', () => {
    searchFile(input.files[0]);
    input.value = '';
  });
  drop.addEventListener('dragover', event => { event.preventDefault(); drop.classList.add('dragging'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('dragging'));
  drop.addEventListener('drop', event => {
    event.preventDefault();
    drop.classList.remove('dragging');
    searchFile(event.dataTransfer.files[0]);
  });
}
