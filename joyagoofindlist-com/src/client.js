import { categories, currencies } from './lib/site.mjs';
import { copy } from './lib/locale.mjs';
import { readSkuOptions } from './lib/sku.mjs';
import { pageSize, productBucket } from './lib/catalog.mjs';
import { messages } from './lib/messages.mjs';
import { imageVector, rankRows } from './lib/image-search.mjs';
import agents from './lib/agents.json';
import fallbackRates from '../public/rates.json';

const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const categoryLabels = Object.fromEntries(categories.map(([, label, key]) => [key, label]));
const categoryLinks = Object.fromEntries(categories.map(([slug,,key]) => [key, '/categories/' + slug + '/']));
const query = new URLSearchParams(location.search);
const imageUrl = (value) => {
  if (typeof value !== 'string') return '';
  if (value.startsWith('/featured/') && !value.includes('..')) return value;
  try { const url = new URL(value); return url.protocol === 'https:' ? url.href : ''; } catch { return ''; }
};
const html = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[char]));
const detailUrl = p => '/product/?id=' + encodeURIComponent(p.id);
const getSaved = key => { try { return localStorage.getItem('joy-findlist-' + key); } catch { return null; } };
const save = (key, value) => { try { localStorage.setItem('joy-findlist-' + key, value); } catch {} };
const savedLanguage = getSaved('language');
let language = 'en';
const locales = new Map();
let currency = currencies.includes(getSaved('currency')) ? getSaved('currency') : 'USD';
let rates = {...fallbackRates};
let rateDate = '2026-11-25';
let locale = {};
let localeRequest = 0;
let coverage;
const text = key => locale[key] ?? copy[language][key] ?? messages[key] ?? key;
const number = value => new Intl.NumberFormat(language).format(value);
const label = (key, value) => value == null ? text(key) : number(value) + ' ' + text(key);
let productTitle;
const setMessage = (node, key, value) => {
  node.dataset.i = key;
  if (value == null) delete node.dataset.count;
  else node.dataset.count = String(value);
  node.textContent = label(key, value);
};

async function loadLanguage(code) {
  const request = ++localeRequest;
  try {
    if (code !== 'en' && !locales.has(code)) {
      locales.set(code,fetchData('/locales/' + code + '.json').catch(error => {
        locales.delete(code);
        throw error;
      }));
    }
    const translated = code === 'en' ? {} : await locales.get(code);
    if (request !== localeRequest) return;
    language = code;
    locale = translated;
    save('language', code);
    applyPreferences();
  } catch {
    // Keep the displayed language selected if its replacement could not load.
  }
}

function applyPreferences(root = document) {
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  one('#language-label').textContent = language.toUpperCase();
  one('#currency-label').textContent = currency;
  one('#fx-note').textContent = text('fx') + ' · ' + rateDate;
  const titleKey = document.body.dataset.titleKey;
  if (productTitle || titleKey) document.title = (productTitle || text(titleKey)) + ' | Joyagoo Findlist';
  for (const button of all('[data-lang], [data-currency]')) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === language || button.dataset.currency === currency));
  }
  for (const node of all('[data-i], [data-placeholder], [data-aria], [data-alt]', root)) {
    if (node.dataset.i) {
      const translated = label(node.dataset.i, node.dataset.count);
      if (node.textContent !== translated) node.textContent = translated;
    }
    if (node.dataset.placeholder) node.placeholder = text(node.dataset.placeholder);
    if (node.dataset.aria) {
      const message = text(node.dataset.aria);
      node.setAttribute('aria-label', node.dataset.photoNumber ? message + ' ' + number(node.dataset.photoNumber) : message);
    }
    if (node.dataset.alt) node.alt = text(node.dataset.alt);
  }
  const coverageNode = one('#image-coverage');
  if (coverage && coverageNode) {
    coverageNode.textContent = [label('indexedImages',coverage.indexedImages), label('indexedProducts',coverage.coveredProducts), label('indexedQC',coverage.qcImages)].join(' · ');
    coverageNode.hidden = false;
  }
  for (const node of all('[data-yuan]', root)) {
    const amount = Number(node.dataset.yuan);
    node.textContent = amount > 0
      ? new Intl.NumberFormat(language, {style:'currency',currency,currencyDisplay:'narrowSymbol'}).format(amount * rates[currency])
      : text('checkPrice');
  }
}
document.addEventListener('click', event => {
  const button = event.target.closest('button[data-lang], button[data-currency]');
  if (button?.dataset.lang) void loadLanguage(button.dataset.lang);
  if (button?.dataset.currency) { currency = button.dataset.currency; save('currency', currency); }
  if (button) { applyPreferences(); button.closest('details').open = false; }
  for (const picker of all('.picker[open]')) if (!picker.contains(event.target)) picker.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  for (const picker of all('.picker[open]')) { picker.open = false; one('summary',picker).focus(); }
});
applyPreferences();
if (savedLanguage !== 'en' && Object.hasOwn(copy, savedLanguage)) void loadLanguage(savedLanguage);
const fxQuery = new URLSearchParams({base:'CNY', quotes:currencies.filter(code => code !== 'CNY').join(',')});
fetch('https://api.frankfurter.dev/v2/rates?' + fxQuery, {signal:AbortSignal.timeout?.(5500)})
  .then(response => response.ok ? response.json() : [])
  .then(rows => {
    const good = rows.filter(row => currencies.includes(row.quote) && row.base === 'CNY' && row.rate > 0 && row.date >= rateDate);
    if (good.length < currencies.length - 1) return;
    for (const row of good) rates[row.quote] = row.rate;
    rateDate = good.map(row => row.date).sort()[0];
    applyPreferences();
  }).catch(() => {});

async function fetchData(url) {
  const response = await fetch(url,{signal:AbortSignal.timeout?.(12000)});
  if (!response.ok) throw Error('Data unavailable');
  return response.json();
}
let catalogRequest;
function catalog() {
  catalogRequest ??= fetchData('/catalog.json').then(data => data.products).catch(error => {
    catalogRequest = undefined;
    throw error;
  });
  return catalogRequest;
}

function card(p, matchedPhoto) {
  const photo = imageUrl(matchedPhoto || p.featuredPhoto || p.image);
  return '<a class="product" href="'+detailUrl(p)+'" data-product="'+html(p.weidianId)+'"><div class="product-img"><img loading="lazy" decoding="async" src="'+html(photo)+'" alt="'+html(p.name)+'"></div><div class="product-copy"><span class="product-category" data-i="category-'+html(p.category)+'">'+html(categoryLabels[p.category] ?? p.category)+'</span><strong>'+html(p.name)+'</strong><span class="amount" data-yuan="'+html(p.price)+'"></span></div></a>';
}

const live = new Map();
function sku(id) {
  if (!/^\d{5,18}$/.test(id)) return Promise.resolve(null);
  if (!live.has(id)) live.set(id, fetch('https://findspreadsheet.com/api/Goods/getSkuData?weidian_id='+id, {signal:AbortSignal.timeout?.(6000)})
    .then(response => response.ok ? response.json() : null)
    .then(data => data && String(data.weidian_id) === String(id) ? data : null).catch(() => null));
  return live.get(id);
}
const liveObserver = new IntersectionObserver(entries => {
  for (const {target,isIntersecting} of entries) {
    if (!isIntersecting) continue;
    liveObserver.unobserve(target);
    sku(target.dataset.product).then(data => {
      const node = one('[data-yuan]', target);
      if (!data || !(Number(data.price) > 0) || !node || !target.isConnected) return;
      node.dataset.yuan = data.price;
      applyPreferences(target);
    });
  }
},{rootMargin:'50px'});
function trackCards(root = document) {
  for (const card of all('[data-product]', root)) liveObserver.observe(card);
}

async function showCatalog() {
  const field = one('input[name=q]');
  const sort = one('#sort');
  const results = one('#results');
  const count = one('#count');
  const pagination = one('#pagination');
  const search = query.get('q')?.trim().slice(0,120) ?? '';
  field.value = search;
  let page = 0;
  trackCards(results);
  if (search) {
    results.hidden = true;
    setMessage(count,'catalogLoading');
  }
  try {
    const section = document.body.dataset.section;
    const selectedCategory = categories.find(([slug]) => slug === section)?.[2];
    const entries = await fetchData('/catalog-data/' + section + '.json').then(data=>data.products).catch(async () => {
      const allProducts = await catalog();
      return selectedCategory ? allProducts.filter(product => product.category === selectedCategory) : allProducts;
    });
    const products = entries.filter(p => {
      const haystack = (p.name + ' ' + p.weidianId + ' ' + (categoryLabels[p.category] ?? '')).toLowerCase();
      return search.toLowerCase().split(/\s+/).every(term => haystack.includes(term));
    });
    const price = p => Number(p.price) > 0 ? Number(p.price) : Infinity;
    const cmpPrice = (a,b,descending) => {
      if (price(a) === price(b)) return 0;
      if (!Number.isFinite(price(a))) return 1;
      if (!Number.isFinite(price(b))) return -1;
      return descending ? price(b) - price(a) : price(a) - price(b);
    };
    function render(preserveFirstPage = false) {
      const ordered = products.slice();
      if (sort.value === 'low' || sort.value === 'high') ordered.sort((a,b) => cmpPrice(a,b,sort.value === 'high'));
      if (sort.value === 'name') ordered.sort((a,b) => a.name.localeCompare(b.name));
      const total = Math.ceil(ordered.length / pageSize);
      setMessage(count, search ? 'matches' : 'listings', ordered.length);
      if (!preserveFirstPage) {
        results.innerHTML = ordered.slice(page*pageSize,(page+1)*pageSize).map(product=>card(product)).join('');
        applyPreferences(results);
        trackCards(results);
      }
      results.hidden = false;
      pagination.hidden = total < 2;
      one('#page-number').textContent = (page + 1) + ' / ' + total;
      one('#previous').disabled = page === 0;
      one('#next').disabled = page + 1 >= total;
    }
    sort.addEventListener('change', () => { page = 0; render(); });
    one('#previous').addEventListener('click', () => { page--; render(); count.scrollIntoView({block:'center'}); });
    one('#next').addEventListener('click', () => { page++; render(); count.scrollIntoView({block:'center'}); });
    render(!search && sort.value === 'recent');
  } catch {
    setMessage(count,'catalogError');
  }
}

function photoTile(url, index, variant) {
  const label = variant
    ? ' title="' + html(variant) + '" aria-label="' + html(variant) + '"'
    : ' data-aria="showPhoto" data-photo-number="' + (index + 1) + '"';
  return '<button type="button" data-photo="' + html(url) + '"' + label + ' aria-pressed="false">'
    + '<img src="' + html(url) + '" alt="" loading="lazy" decoding="async"></button>';
}

function showGallery(product, media) {
  const main = one('.main-photo');
  const thumbs = one('.thumbs');
  const options = one('#product-options');
  const controls = one('.gallery-controls');
  const basePhotos = [
    product.featuredPhoto, product.image, ...(product.sourceImages ?? []), ...(product.weidianImages ?? []),
    ...(media?.galleries?.[product.id] ?? []),
  ];
  let photos = [];
  let current = 0;

  function select(index) {
    if (!photos.length || index < 0) return;
    current = index % photos.length;
    const url = photos[current];
    main.src = url;
    for (const button of all('.thumbs button, #product-options button[data-photo]')) {
      button.setAttribute('aria-pressed', String(button.dataset.photo === url));
    }
    const tile = one('[aria-pressed=true]',thumbs);
    const bounds = thumbs.getBoundingClientRect();
    const item = tile?.getBoundingClientRect();
    if (item?.left < bounds.left) thumbs.scrollBy({left:item.left-bounds.left});
    else if (item?.right > bounds.right) thumbs.scrollBy({left:item.right-bounds.right});
  }

  function update(details, loading = false) {
    const selected = photos[current];
    const groups = details?.groups ?? [];
    const detail = [...new Set([...basePhotos,...(details?.photos ?? [])].map(imageUrl).filter(Boolean))];
    photos = [...new Set([...detail,...groups.flatMap(group=>group.values.map(value=>imageUrl(value.image))).filter(Boolean)])];
    controls.hidden = photos.length < 2;
    thumbs.innerHTML = photos.map((url,index)=>photoTile(url,index)).join('');
    if (groups.length) {
      options.innerHTML = groups.map(group => {
        const key = {color:'color',colour:'color',style:'style',size:'size'}[group.name.trim().toLowerCase()];
        const values = group.values.map((value,index) => {
          const url = imageUrl(value.image);
          return url ? photoTile(url,index,value.label) : '<span class="variant-text">' + html(value.label) + '</span>';
        }).join('');
        const imageGrid = group.values.some(value => imageUrl(value.image));
        return '<section class="option-group"><h2' + (key ? ' data-i="' + key + '"' : '') + '>' + html(group.name)
          + '</h2><div class="option-values' + (imageGrid ? ' option-images' : '') + '">' + values + '</div></section>';
      }).join('');
      for (const img of all('img',options)) img.addEventListener('error', () => {
        const button = img.closest('button');
        const label = document.createElement('span');
        label.className = 'variant-text';
        label.textContent = button.title;
        button.replaceWith(label);
      }, {once:true});
    } else {
      options.innerHTML = '<p class="option-status" data-i="' + (loading ? 'variantsLoading' : 'variantsUnavailable') + '"></p>';
    }
    one('#detail-photos').innerHTML = detail.map(url => '<a href="' + html(url) + '" target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="' + html(url) + '" alt="' + html(product.name) + '"></a>').join('');
    select(Math.max(0,photos.indexOf(selected)));
  }

  main.alt = product.name;
  for (const container of [thumbs,options]) container.addEventListener('click',event => {
    const button = event.target.closest('button[data-photo]');
    if (button) select(photos.indexOf(button.dataset.photo));
  });
  one('#photo-next').addEventListener('click', () => select(current+1));
  one('#photo-previous').addEventListener('click', () => select((current+photos.length-1)%photos.length));
  return update;
}

async function showQC(p) {
  const container = one('#qc-images');
  const status = one('#qc-status');
  let photos = Array.isArray(p.qcImages) ? p.qcImages.map(imageUrl).filter(Boolean) : [];
  try {
    const snapshot = await fetchData('/qc-snapshot.json');
    const cache = snapshot[p.weidianId] ?? [];
    photos.push(...cache.filter(file => /^[a-f0-9]{20}\.webp$/.test(file)).map(file => 'https://joyagoosheetlab.com/assets/qc-cache/' + file));
  } catch {}
  photos = [...new Set(photos)].slice(0,24);
  if (!photos.length) { setMessage(status,'qcNone'); return; }
  setMessage(status,'qcSource');
  container.innerHTML = photos.map((url, i) => '<a href="'+html(url)+'" target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="'+html(url)+'" data-alt="qcPhoto" alt="'+html(text('qcPhoto'))+' '+(i+1)+'"></a>').join('');
  for (const photo of all('img',container)) photo.addEventListener('error',() => {
    photo.parentElement.remove();
    if (!container.childElementCount) setMessage(status,'qcFailed');
  });
}

async function showDetail() {
  const root = one('#detail');
  try {
    const id = query.get('id');
    if (!id || !/^\d{1,16}$/.test(id)) throw Error('Product not found');
    const { products, media } = await fetchData('/product-data/' + productBucket(id) + '.json').catch(async () => {
      const [products, media] = await Promise.all([catalog(), fetchData('/product-media.json').catch(()=>null)]);
      return { products, media };
    });
    const product = products.find(p => p.id === id || p.weidianId === id);
    if (!product) throw Error('Product not found');
    productTitle = product.name;
    const name = html(product.name);
    const key = html(product.category);
    const categoryLabel = html(categoryLabels[product.category] ?? product.category);
    const idValue = encodeURIComponent(product.weidianId);
    const joyagoo = 'https://joyagoo.com/product?id=' + idValue + '&platform=WEIDIAN&productUrl=&productPwd=';
    const source = new URL(product.sourcePath || '/', 'https://findspreadsheet.com').href;
    root.innerHTML = '<div class="crumb"><a href="/" data-i="home"></a><span>/</span><a href="/catalog/" data-i="catalog"></a><span>/</span><a data-i="category-'+key+'" href="'+(categoryLinks[product.category] ?? '/catalog/')+'">'+categoryLabel+'</a></div>'
      + '<div class="detail-grid"><div class="detail-gallery"><h1>'+name+'</h1><div class="gallery-stage"><img class="main-photo" fetchpriority="high"><div class="gallery-controls" hidden><button type="button" id="photo-previous" data-aria="previousPhoto"><span aria-hidden="true">‹</span></button><button type="button" id="photo-next" data-aria="nextPhoto"><span aria-hidden="true">›</span></button></div></div><div class="thumbs" role="group" data-aria="productPhotos"></div></div>'
      + '<div class="detail-info"><p class="product-category" data-i="category-'+key+'">'+categoryLabel+'</p><p>Weidian ID <bdi>'+idValue+'</bdi></p><div class="amount detail-price" data-yuan="'+html(product.price)+'"></div><p class="source-price"><span data-i="refPrice"></span> · <bdi id="source-price"></bdi></p><p data-i="priceNote"></p>'
      + '<a class="button button-primary purchase-button" href="'+html(joyagoo)+'" rel="noopener" target="_blank" data-i="buy"></a>'
      + '<div class="detail-actions"><details class="picker agent-wrap"><summary data-i="agents"></summary><div class="picker-panel"><div class="tile-grid">'
      + agents.map(agent => '<a href="'+html(agent.template.replace('{productId}',idValue))+'" target="_blank" rel="noopener sponsored"><img src="'+html(agent.logo)+'" alt="">'+html(agent.name)+'</a>').join('')
      + '</div></div></details><button type="button" class="button" id="copy-link" data-i="copyLink"></button></div><p id="copy-status" role="status"></p>'
      + '<div id="product-options"></div><a class="detail-source" href="'+html(source)+'" target="_blank" rel="noopener" data-i="sourceListing"></a></div></div>'
      + '<section class="detail-qc"><h2 data-i="detailPhotos"></h2><div class="detail-photos" id="detail-photos"></div></section>'
      + '<section class="detail-qc"><h2 data-i="qc"></h2><p id="qc-status" role="status" data-i="qcChecking"></p><div class="detail-photos" id="qc-images"></div></section>';
    const savedOptions = media?.specs?.[product.id];
    const updateGallery = showGallery(product,media);
    updateGallery(savedOptions,true);
    one('#source-price').textContent = 'CNY ' + product.price;
    one('#copy-link').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(joyagoo);
        setMessage(one('#copy-status'),'linkCopied');
      } catch {
        setMessage(one('#copy-status'),'linkCopyFailed');
      }
    });
    applyPreferences(root);
    void showQC(product);
    sku(product.weidianId).then(item => {
      const activeOptions = readSkuOptions(item) ?? savedOptions;
      updateGallery(activeOptions);
      if (Number(item?.price) > 0) {
        one('.detail-price').dataset.yuan = item.price;
        one('#source-price').textContent = 'CNY ' + item.price;
      }
      applyPreferences(root);
    });
  } catch {
    productTitle = undefined;
    document.body.dataset.titleKey = 'productUnavailable';
    root.innerHTML = '<div class="page-heading"><a href="/catalog/" data-i="catalog"></a><h1 data-i="productUnavailable"></h1><p data-i="productOpen"></p></div>';
    applyPreferences(root);
  }
}

function imageSearch() {
  const input = one('#query-photo');
  const dropzone = one('#dropzone');
  const preview = one('#query-preview');
  const status = one('#image-status');
  const results = one('#image-results');
  const cancel = one('#cancel-scan');
  let active;
  let objectUrl;
  let manifest;
  let shards;

  function readIndex() {
    manifest ??= fetchData('/image-index.json').then(data => {
      coverage = data;
      applyPreferences();
      return data;
    }).catch(error => { manifest = undefined; throw error; });
    return manifest;
  }
  readIndex().catch(() => {});

  async function run(file) {
    if (!file) return;
    active?.abort();
    const request = new AbortController();
    active = request;
    results.replaceChildren();
    cancel.hidden = true;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 15_000_000) {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      objectUrl = undefined;
      preview.removeAttribute('src');
      preview.hidden = true;
      setMessage(status,'invalidPhoto');
      return;
    }
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file);
    preview.src = objectUrl;
    preview.hidden = false;
    cancel.hidden = false;
    setMessage(status,'imagePreparing');
    try {
      await preview.decode();
      const target = imageVector(preview);
      const [index, products] = await Promise.all([readIndex(), catalog()]);
      if (request.signal.aborted) return;
      const ranked = new Map();
      setMessage(status,'imageComparing');
      for (let start=0; start<index.shards.length; start+=4) {
        shards ??= new Map();
        const rows = await Promise.all(index.shards.slice(start,start+4).map(async url => {
          if (shards.has(url)) return shards.get(url);
          const response = await fetch(url,{signal:request.signal});
          if (!response.ok) throw Error('Image index unavailable');
          const records = await response.json();
          shards.set(url,records);
          return records;
        }));
        if (request.signal.aborted) return;
        for (const part of rows) rankRows(part,target,ranked);
      }
      const byId = new Map(products.map(p => [p.id,p]));
      const matches = [...ranked].filter(([id])=>byId.has(id)).sort((a,b)=>a[1].score-b[1].score).slice(0,24);
      results.innerHTML = matches.map(([id,match])=>card(byId.get(id),match.url)).join('');
      applyPreferences(results);
      setMessage(status,matches.length ? 'imageMatches' : 'imageNoMatches');
    } catch {
      if (!request.signal.aborted) setMessage(status,'imageFailed');
    } finally {
      if (active === request) cancel.hidden = true;
    }
  }

  input.addEventListener('change',() => {
    const file = input.files[0];
    input.value = '';
    void run(file);
  });
  cancel.addEventListener('click',() => {
    active?.abort();
    setMessage(status,'stopped');
    cancel.hidden = true;
  });
  for (const event of ['dragover','dragleave','drop']) dropzone.addEventListener(event, e => {
    e.preventDefault();
    dropzone.classList.toggle('drag', event === 'dragover');
    if (event === 'drop') void run(e.dataTransfer.files[0]);
  });
}
const mode = document.body.dataset.mode;
if (mode === 'home') trackCards();
if (mode === 'catalog') void showCatalog();
if (mode === 'product') void showDetail();
if (mode === 'image-search') imageSearch();
