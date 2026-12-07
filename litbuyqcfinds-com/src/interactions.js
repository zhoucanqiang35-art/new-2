import { getWeidianOptions } from './weidian-options.js';
import { formatCatalogPrice } from './price.js';
import englishCopy from './copy.en.json';
import translations from './copy.translations.json';
import { editorialCopy } from './content.js';
const localeRows = [
 ['en','English','Home|Spreadsheet|Image Search|How to Buy|FAQ|Language|Currency|Join LitBuy|Search|Browse all finds|Featured finds|Details|Sort by|Buy on LitBuy|Other shopping agents|QC photos'],
 ['zh-CN','简体中文','首页|商品表格|图片搜索|购物指南|常见问题|语言|币种|注册 LitBuy|搜索|浏览全部商品|精选商品|详情|排序|去 LitBuy 购买|其他代购平台|仓库验货图'],
 ['es','Español','Inicio|Catálogo|Buscar por imagen|Cómo comprar|Preguntas frecuentes|Idioma|Moneda|Únete a LitBuy|Buscar|Ver todos|Selección destacada|Detalles|Ordenar|Comprar en LitBuy|Otros agentes|Fotos de control'],
 ['fr','Français','Accueil|Catalogue|Recherche par image|Guide d’achat|FAQ|Langue|Devise|Rejoindre LitBuy|Rechercher|Tout voir|Sélection|Détails|Trier|Acheter sur LitBuy|Autres agents|Photos de contrôle'],
 ['de','Deutsch','Startseite|Katalog|Bildersuche|Kaufanleitung|FAQ|Sprache|Währung|Bei LitBuy anmelden|Suchen|Alles ansehen|Empfehlungen|Details|Sortieren|Bei LitBuy kaufen|Weitere Einkaufsagenten|Kontrollfotos'],
 ['it','Italiano','Home|Catalogo|Ricerca per immagine|Come acquistare|FAQ|Lingua|Valuta|Iscriviti a LitBuy|Cerca|Tutti i prodotti|In evidenza|Dettagli|Ordina|Acquista su LitBuy|Altri agenti|Foto di controllo'],
 ['pt','Português','Início|Catálogo|Busca por imagem|Como comprar|Perguntas frequentes|Idioma|Moeda|Cadastre-se no LitBuy|Buscar|Ver todos|Destaques|Detalhes|Ordenar|Comprar no LitBuy|Outros agentes|Fotos de inspeção'],
 ['nl','Nederlands','Home|Catalogus|Zoeken op afbeelding|Hoe te kopen|FAQ|Taal|Valuta|Lid worden van LitBuy|Zoeken|Alles bekijken|Uitgelicht|Details|Sorteren|Kopen bij LitBuy|Andere agenten|Controlefoto’s'],
 ['pl','Polski','Start|Katalog|Szukaj obrazem|Jak kupować|FAQ|Język|Waluta|Dołącz do LitBuy|Szukaj|Pokaż wszystko|Polecane|Szczegóły|Sortuj|Kup w LitBuy|Inni agenci|Zdjęcia kontroli'],
 ['sv','Svenska','Hem|Katalog|Bildsökning|Köpguide|Vanliga frågor|Språk|Valuta|Gå med i LitBuy|Sök|Visa alla|Utvalda fynd|Detaljer|Sortera|Köp via LitBuy|Andra ombud|Kontrollbilder'],
 ['da','Dansk','Forside|Katalog|Billedsøgning|Købsguide|Ofte stillede spørgsmål|Sprog|Valuta|Tilmeld LitBuy|Søg|Se alle|Udvalgte fund|Detaljer|Sortér|Køb via LitBuy|Andre agenter|Kontrolfotos'],
 ['nb','Norsk','Hjem|Katalog|Bildesøk|Kjøpsguide|Vanlige spørsmål|Språk|Valuta|Bli med i LitBuy|Søk|Se alle|Utvalgte funn|Detaljer|Sorter|Kjøp via LitBuy|Andre agenter|Kontrollbilder'],
 ['fi','Suomi','Etusivu|Luettelo|Kuvahaku|Osto-opas|UKK|Kieli|Valuutta|Liity LitBuyhin|Haku|Katso kaikki|Valikoidut löydöt|Tiedot|Lajittele|Osta LitBuyssa|Muut ostovälittäjät|Tarkastuskuvat'],
 ['cs','Čeština','Domů|Katalog|Hledání podle obrázku|Jak nakupovat|FAQ|Jazyk|Měna|Připojit se k LitBuy|Hledat|Zobrazit vše|Vybrané zboží|Podrobnosti|Řadit|Koupit na LitBuy|Další agenti|Kontrolní fotky'],
 ['ro','Română','Acasă|Catalog|Căutare după imagine|Cum să cumperi|Întrebări frecvente|Limbă|Monedă|Înscrie-te pe LitBuy|Caută|Vezi toate|Selecție|Detalii|Sortează|Cumpără pe LitBuy|Alți agenți|Poze de control'],
 ['hu','Magyar','Főoldal|Katalógus|Képkeresés|Vásárlási útmutató|GYIK|Nyelv|Pénznem|Regisztráció a LitBuyon|Keresés|Összes találat|Kiemelt termékek|Részletek|Rendezés|Vásárlás a LitBuyon|Más ügynökök|Ellenőrző fotók'],
 ['tr','Türkçe','Ana Sayfa|Katalog|Görselle Ara|Satın Alma Rehberi|SSS|Dil|Para Birimi|LitBuy’a Katıl|Ara|Tümünü Gör|Öne Çıkanlar|Ayrıntılar|Sırala|LitBuy’da Satın Al|Diğer aracılar|Kontrol fotoğrafları'],
 ['ja','日本語','ホーム|商品一覧|画像検索|購入ガイド|よくある質問|言語|通貨|LitBuyに登録|検索|すべて表示|おすすめ商品|詳細|並べ替え|LitBuyで購入|その他の購入代行|検品写真'],
 ['ko','한국어','홈|상품 목록|이미지 검색|구매 가이드|자주 묻는 질문|언어|통화|LitBuy 가입|검색|전체 보기|추천 상품|상세|정렬|LitBuy에서 구매|다른 구매대행|검수 사진'],
 ['id','Bahasa Indonesia','Beranda|Katalog|Cari dengan gambar|Cara membeli|FAQ|Bahasa|Mata uang|Daftar LitBuy|Cari|Lihat semua|Pilihan utama|Detail|Urutkan|Beli di LitBuy|Agen lain|Foto inspeksi'],
 ['vi','Tiếng Việt','Trang chủ|Danh mục|Tìm bằng hình ảnh|Hướng dẫn mua|Câu hỏi thường gặp|Ngôn ngữ|Tiền tệ|Đăng ký LitBuy|Tìm kiếm|Xem tất cả|Sản phẩm nổi bật|Chi tiết|Sắp xếp|Mua trên LitBuy|Đại lý khác|Ảnh kiểm hàng'],
 ['th','ไทย','หน้าแรก|แคตตาล็อก|ค้นหาจากรูปภาพ|วิธีสั่งซื้อ|คำถามที่พบบ่อย|ภาษา|สกุลเงิน|สมัคร LitBuy|ค้นหา|ดูทั้งหมด|สินค้าแนะนำ|รายละเอียด|เรียงตาม|ซื้อผ่าน LitBuy|ตัวแทนอื่นๆ|ภาพตรวจสอบสินค้า']
];
const keys = 'home browse image guide faq language currency join search all featured details sort buy agents qc'.split(' ');
const languages = Object.fromEntries(localeRows.map(([code,name,row])=>[code,{name,copy:Object.fromEntries(row.split('|').map((label,i)=>[keys[i],label]))}]));
const read = (key)=>{try{return localStorage.getItem(key);}catch{return null;}};
const save = (key,value)=>{try{localStorage.setItem(key,value);}catch{}};
let locale = Object.hasOwn(languages,read('litbuy-language')) ? read('litbuy-language') : 'en';
const localized = import.meta.glob('./locales/*.json', { eager: true, import: 'default' });

function message(key) {
  return languages[locale].copy[key] || editorialCopy[locale]?.[key] || translations[locale]?.[key]
    || localized[`./locales/${locale}.json`]?.[key] || editorialCopy.en[key] || englishCopy[key];
}

const productNames = new Map();
const productNameSelector = '[data-product-name], [data-product-alt], [data-product-aria]';
function productName(id, original) {
  return productNames.get(locale)?.[id] || original;
}

function translateProduct(node) {
  const { productName: nameId, productAlt: altId, productAria: ariaId, productOriginal } = node.dataset;
  if (nameId) {
    const title = productName(nameId, productOriginal);
    node.textContent = title;
    if (node.tagName === 'H1') document.title = `${title} | LitBuy QC Finds`;
  }
  if (altId) node.alt = productName(altId, productOriginal);
  if (ariaId) node.setAttribute('aria-label', `${message('details')} · ${productName(ariaId, productOriginal)}`);
}

function loadProductNames(code) {
  document.querySelectorAll(productNameSelector).forEach(translateProduct);
  if (code === 'en' || productNames.has(code)) {
    document.dispatchEvent(new Event('litbuy-product-language'));
    return;
  }
  if (!document.querySelector(`${productNameSelector}, #image-results, #qc-form`)) return;
  fetch(`/product-names/${code}.json`).then(response => {
    if (!response.ok) throw new Error('Product translations unavailable');
    return response.json();
  }).then(names => {
    productNames.set(code, names);
    if (code !== locale) return;
    document.querySelectorAll(productNameSelector).forEach(translateProduct);
    document.dispatchEvent(new Event('litbuy-product-language'));
  }).catch(() => {
    // Keep the source title available if the translation file cannot be loaded.
  });
}

function translateNode(node) {
  const key = node.dataset.ui || node.dataset.categoryLabel;
  const copy = key && message(key);
  if (copy) node.textContent = node.dataset.messageCount ? `${node.dataset.messageCount} ${copy}` : copy;
  if (node.dataset.placeholder) node.placeholder = message(node.dataset.placeholder);
  if (node.dataset.uiAria) {
    const label = message(node.dataset.uiAria);
    node.setAttribute('aria-label', node.dataset.photoNumber ? `${label} ${node.dataset.photoNumber}` : label);
  }
  if (node.dataset.uiTitle) node.title = message(node.dataset.uiTitle);
  if (node.dataset.uiAlt) node.alt = message(node.dataset.uiAlt);
}

function refresh() {
  document.documentElement.lang = locale;
  document.querySelectorAll('[data-ui],[data-category-label],[data-placeholder],[data-ui-aria],[data-ui-title],[data-ui-alt]').forEach(translateNode);
  loadProductNames(locale);
  document.getElementById('lang-current').textContent = locale === 'zh-CN' ? '简中' : locale.toUpperCase();
  document.querySelectorAll('[data-choice]').forEach(node => node.setAttribute('aria-pressed', String(locale === node.dataset.choice)));
}

function setMessage(node, key, count = '') {
  node.dataset.ui = key;
  node.dataset.messageCount = count;
  translateNode(node);
}

document.addEventListener('litbuy-translate', event => translateNode(event.target));
function options(id, entries, onSelect){
  const list=document.getElementById(id);
  for(const [code,name] of entries){
    const button=document.createElement('button');
    button.type='button';
    button.className='tile';
    button.textContent=name;
    button.dataset.choice=code;
    button.addEventListener('click',()=>{
      onSelect(code);
      refresh();
      const picker=list.closest('details');
      picker.open=false;
      picker.querySelector('summary').focus();
    });
    list.append(button);
  }
}
options('languages',localeRows.map(([code,name])=>[code,name]),code=>{locale=code;save('litbuy-language',code);});
refresh();
const pickers=[...document.querySelectorAll('.picker')];
for(const picker of pickers){
  picker.addEventListener('toggle',()=>{if(picker.open) pickers.filter(other=>other!==picker).forEach(other=>{other.open=false;});});
  picker.addEventListener('keydown',event=>{
    if(event.key==='Escape'){picker.open=false;picker.querySelector('summary').focus();}
  });
}
document.addEventListener('click',event=>{if(!event.target.closest('.picker')) pickers.forEach(picker=>{picker.open=false;});});

const catalog = document.getElementById('catalog');
const cardPrototype = document.getElementById('image-result-card')?.content.firstElementChild
  ?? catalog?.firstElementChild?.cloneNode(true);
let catalogRequest;
function loadCatalog() {
  catalogRequest ??= fetch('/catalog.json').then(response => {
    if (!response.ok) throw new Error('Catalog unavailable');
    return response.json();
  }).catch(error => {
    catalogRequest = undefined;
    throw error;
  });
  return catalogRequest;
}

function createCatalogCard(item, match) {
  const card = cardPrototype.cloneNode(true);
  const href = `/product/weidian/${item.id}/`;
  Object.assign(card.dataset, {
    itemId: item.id,
    title: item.title.toLowerCase(),
    category: item.category,
    value: item.price ?? '',
    date: item.date,
    qc: String(item.hasQc),
  });
  card.querySelectorAll('a').forEach(link => { link.href = href; });
  const title = card.querySelector('.product-name');
  title.dataset.productName = item.id;
  title.dataset.productOriginal = item.title;
  const detailButton = card.querySelector('.card-link');
  detailButton.dataset.productAria = item.id;
  detailButton.dataset.productOriginal = item.title;
  const category = card.querySelector('.category');
  category.dataset.categoryLabel = item.category;
  category.textContent = item.category;
  card.querySelector('.card-bottom strong').textContent = formatCatalogPrice(item.price);
  const photo = card.querySelector('.card-photo');
  photo.querySelector('.qc-sticker')?.remove();
  if (item.hasQc) {
    const badge = document.createElement('span');
    badge.className = 'qc-sticker';
    badge.textContent = 'QC';
    photo.append(badge);
  }
  const image = photo.querySelector('img');
  image.dataset.productAlt = item.id;
  image.dataset.productOriginal = item.title;
  image.loading = 'lazy';
  image.src = match || item.image;
  if (match && match !== item.image) image.addEventListener('error', () => { image.src = item.image; }, { once: true });
  card.querySelectorAll('[data-ui],[data-category-label]').forEach(translateNode);
  card.querySelectorAll(productNameSelector).forEach(translateProduct);
  return card;
}

if (catalog) {
  const filters = [...document.querySelectorAll('[data-filter]')];
  const query = document.getElementById('catalog-query');
  const sort = document.getElementById('catalog-sort');
  const more = document.getElementById('catalog-more');
  const status = document.getElementById('catalog-count');
  const params = new URLSearchParams(location.search);
  const pageSize = 40;
  let items = [];
  let limit = pageSize;
  let category = filters.find(button => button.dataset.filter === params.get('category'))?.dataset.filter || '';
  query.value = params.get('q') || '';

  function update() {
    const typed = query.value.trim();
    const id = /^\d{7,15}$/.test(typed) ? typed : typed.match(/(?:[?&](?:itemID|id)=|\/weidian\/)(\d{7,15})(?=$|[&#/?])/i)?.[1];
    const normalize = value => value.normalize('NFKC').toLocaleLowerCase(locale);
    const terms = normalize(typed).split(/\s+/);
    const ordered = items.filter(item => {
      if (category && item.category !== category) return false;
      if (id) return item.weidianId === id;
      const haystack = normalize(`${item.title} ${productName(item.id, '')}`);
      return terms.every(term => haystack.includes(term));
    });
    ordered.sort((a, b) => {
      if (sort.value === 'low') return (a.price ?? Infinity) - (b.price ?? Infinity);
      if (sort.value === 'high') return (b.price ?? -Infinity) - (a.price ?? -Infinity);
      return b.date.localeCompare(a.date);
    });
    catalog.replaceChildren(...ordered.slice(0, limit).map(item => createCatalogCard(item)));
    more.hidden = ordered.length <= limit;
    for (const filter of filters) {
      filter.classList.toggle('active', filter.dataset.filter === category);
      filter.setAttribute('aria-pressed', String(filter.dataset.filter === category));
    }
    const count = ordered.length;
    setMessage(status, count ? (count === 1 ? 'match' : 'matches') : 'noMatch', count || '');
  }

  function reset() { limit = pageSize; update(); }
  for (const button of filters) button.addEventListener('click', () => { category = button.dataset.filter; reset(); });
  query.addEventListener('input', reset);
  document.addEventListener('litbuy-product-language', () => { if (items.length && query.value.trim()) update(); });
  sort.addEventListener('change', reset);
  more.addEventListener('click', () => { limit += pageSize; update(); });
  loadCatalog().then(data => { items = data; update(); }).catch(() => setMessage(status, 'catalogUnavailable'));
}
const detail = document.getElementById('detail-image');
if (document.querySelector('[data-detail-gallery]')) {
  const detailLink = document.getElementById('detail-image-link');
  const thumbnails = [...document.querySelectorAll('[data-gallery-image]')];
  const count = document.querySelector('[data-gallery-count]');
  const caption = document.querySelector('[data-gallery-caption]');
  const baseCaption = caption.dataset.ui;
  const optionsPanel = document.querySelector('[data-weidian-options]');
  const selectedStyle = optionsPanel?.querySelector('[data-selected-style]');
  let selection = 0;

  function show(index) {
    selection = (index + thumbnails.length) % thumbnails.length;
    const button = thumbnails[selection];
    detail.src = button.dataset.galleryImage;
    detailLink.href = button.dataset.galleryImage;
    thumbnails.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    count.textContent = `${selection + 1} / ${thumbnails.length}`;
    setMessage(caption, baseCaption);
    if (selectedStyle) selectedStyle.textContent = '';
    optionsPanel?.querySelectorAll('[data-variant="style"]').forEach(style => style.setAttribute('aria-pressed', 'false'));
  }

  thumbnails.forEach((button, index) => button.addEventListener('click', () => show(index)));
  document.querySelectorAll('[data-gallery-step]').forEach(button => {
    button.addEventListener('click', () => show(selection + Number(button.dataset.galleryStep)));
  });
  function selectOption(button) {
    const type = button.dataset.variant;
    for (const option of optionsPanel.querySelectorAll(`[data-variant="${type}"]`)) {
      option.setAttribute('aria-pressed', String(option === button));
    }
    if (type !== 'style') return;
    const name = button.getAttribute('aria-label') || button.textContent;
    selectedStyle.textContent = name;
    const image = button.dataset.variantImage;
    if (!image || !detail || !detailLink) return;
    detail.src = image;
    detailLink.href = image;
    thumbnails.forEach(thumbnail => thumbnail.setAttribute('aria-pressed', 'false'));
    setMessage(caption, 'style');
    if (count) count.textContent = name;
  }

  function renderOptions(type, options) {
    const group = optionsPanel.querySelector(`[data-weidian-group="${type}"]`);
    const list = group.querySelector('[data-option-list]');
    const currentOptions = [...list.children];
    if (currentOptions.length === options.length && currentOptions.every((button, index) =>
      (button.getAttribute('aria-label') || button.textContent) === options[index].name
      && (button.dataset.variantImage || '') === (options[index].image || ''))) return;
    const previouslySelected = list.querySelector('[aria-pressed="true"]');
    const active = previouslySelected?.getAttribute('aria-label') || previouslySelected?.textContent;

    list.replaceChildren(...options.map(({ name, image }) => {
      const button = document.createElement('button');
      button.className = image ? 'variant-tile has-image' : 'variant-tile';
      button.type = 'button';
      button.dataset.variant = type;
      button.setAttribute('aria-label', name);
      button.setAttribute('aria-pressed', String(name === active));
      button.title = name;
      if (image) {
        button.dataset.variantImage = image;
        const thumbnail = document.createElement('img');
        thumbnail.src = image;
        thumbnail.alt = '';
        thumbnail.width = thumbnail.height = 52;
        thumbnail.loading = 'lazy';
        button.append(thumbnail);
      } else button.textContent = name;
      return button;
    }));
    group.hidden = !options.length;
  }

  if (optionsPanel) {
    optionsPanel.addEventListener('click', event => {
      const button = event.target.closest('button[data-variant]');
      if (button) selectOption(button);
    });
    getWeidianOptions(optionsPanel.dataset.weidianOptions).then(options => {
      if (!options || !options.styles.length && !options.sizes.length) return;
      renderOptions('style', options.styles);
      renderOptions('size', options.sizes.map(name => ({ name })));
      optionsPanel.hidden = false;
    }).catch(() => {
      // Keep any saved source options if the public endpoint is unavailable.
    });
  }
  for (const copy of document.querySelectorAll('[data-copy-product]')) {
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(copy.dataset.copyProduct);
        setMessage(copy, 'copied');
      } catch {
        const input = document.createElement('input');
        input.value = copy.dataset.copyProduct;
        input.readOnly = true;
        input.className = 'copy-fallback';
        copy.parentElement.append(input);
        input.select();
        input.addEventListener('blur', () => input.remove(), { once: true });
      }
    });
  }
}
const qcForm=document.getElementById('qc-form');
if(qcForm){
  const input=document.getElementById('qc-item');
  const index=JSON.parse(document.getElementById('qc-data').textContent);
  const results=document.getElementById('qc-result');
  const show=()=>{
    const id=input.value.match(/\b\d{7,14}\b/)?.[0];
    results.replaceChildren();
    const item=id && Object.hasOwn(index,id)?index[id]:null;
    const title=document.createElement(item?'h2':'p');
    if (item) {
      title.dataset.productName = id;
      title.dataset.productOriginal = item.title;
      translateProduct(title);
    } else setMessage(title, 'noMatch');
    results.append(title);
    if(!item) return;
    const link=document.createElement('a');
    link.href=`/product/weidian/${id}/`;
    setMessage(link, 'openDetails');
    link.className='outlined';
    if(item.qc.length){
      const grid=document.createElement('div');
      grid.className='qc-grid';
      for(const url of item.qc){
        const photo=document.createElement('img');
        photo.src=url;
        photo.dataset.uiAlt='qc';
        translateNode(photo);
        photo.loading='lazy';
        grid.append(photo);
      }
      results.append(grid);
    }else{
      const message=document.createElement('p');
      setMessage(message, item.status === 'pending' ? 'qcPendingBody' : 'qcUnavailableBody');
      results.append(message);
    }
    results.append(link);
  };
  qcForm.addEventListener('submit',event=>{event.preventDefault();show();});
  input.value=new URLSearchParams(location.search).get('item')||'';
  if(input.value) show();
}

const fileInput = document.getElementById('image-file');
if (fileInput) {
  const status = document.getElementById('image-status');
  const results = document.getElementById('image-results');
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  let indexRequest;
  let archiveRequest;
  let request = 0;

  function loadIndex() {
    indexRequest ??= fetch('/image-index.json').then(async response => {
      if (!response.ok) throw new Error('Image index unavailable');
      const index = await response.json();
      if (index.version !== 1 || index.size !== 8) throw new Error('Unexpected image index format');
      return {
        size: index.size,
        products: index.products,
        images: index.images.map(([url, hash, pixels]) => ({
          url,
          hash,
          pixels: Uint8Array.from(atob(pixels), channel => channel.charCodeAt(0)),
        })),
      };
    }).catch(error => {
      indexRequest = undefined;
      throw error;
    });
    return indexRequest;
  }

  function loadArchive() {
    archiveRequest ??= Promise.all([
      fetch('/archive-image-index.bin').then(response => {
        if (!response.ok) throw new Error('Archive unavailable');
        return response.arrayBuffer();
      }),
      fetch('/archive-image-ids.json').then(response => {
        if (!response.ok) throw new Error('Archive map unavailable');
        return response.json();
      }),
    ]).then(([buffer, ids]) => {
      if (buffer.byteLength % 194) throw new Error('Invalid image archive');
      return { ids, bytes: new Uint8Array(buffer), rows: new DataView(buffer) };
    }).catch(error => {
      archiveRequest = undefined;
      throw error;
    });
    return archiveRequest;
  }

  function archiveMatches(target, archive, ranked) {
    if (!archive) return;
    const { ids, bytes, rows } = archive;
    for (let offset = 0; offset < bytes.length; offset += 194) {
      const id = ids[rows.getUint16(offset, true)];
      if (!id || ranked.get(id)?.score === -1) continue;
      let score = 0;
      for (let i = 0; i < target.length; i++) score += Math.abs(bytes[offset + 2 + i] - target[i]);
      if (score < (ranked.get(id)?.score ?? Infinity)) ranked.set(id, { score });
    }
  }

  function signature(image, size) {
    canvas.width = canvas.height = size;
    context.fillStyle = '#fff';
    context.fillRect(0, 0, size, size);
    context.drawImage(image, 0, 0, size, size);
    const rgba = context.getImageData(0, 0, size, size).data;
    return rgba.filter((_, index) => index % 4 !== 3);
  }

  async function exactHash(file) {
    if (!globalThis.crypto?.subtle) return '';
    const hash = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
    return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
  }

  fileInput.addEventListener('change', async () => {
    const current = ++request;
    const file = fileInput.files[0];
    results.hidden = true;
    if (!file) {
      delete status.dataset.ui;
      status.textContent = '';
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 12 * 1024 * 1024) {
      setMessage(status, 'imageLimit');
      return;
    }
    setMessage(status, 'imageComparing');
    const source = URL.createObjectURL(file);

    try {
      const reference = new Image();
      reference.src = source;
      const [index, archive, hash, items] = await Promise.all([
        loadIndex().catch(() => null), loadArchive().catch(() => null), exactHash(file), loadCatalog(), reference.decode(),
      ]);
      if (current !== request) return;
      if (!index && !archive) {
        setMessage(status, 'imageFailed');
        return;
      }
      const target = signature(reference, index?.size ?? 8);
      const ranked = new Map();
      if (index) {
        const scores = index.images.map(image => image.hash === hash ? -1
          : image.pixels.reduce((sum, channel, position) => sum + Math.abs(channel - target[position]), 0));
        for (const [id, photos] of Object.entries(index.products)) {
          if (!photos.length) continue;
          const match = photos.reduce((best, candidate) => scores[candidate] < scores[best] ? candidate : best);
          ranked.set(id, { score: scores[match], photo: index.images[match].url });
        }
      }
      archiveMatches(target, archive, ranked);
      const itemMap = new Map(items.map(item => [item.id, item]));
      const matches = [...ranked].filter(([id]) => itemMap.has(id))
        .sort((a, b) => a[1].score - b[1].score).slice(0, 12);
      results.replaceChildren(...matches.map(([id, { photo }]) => createCatalogCard(itemMap.get(id), photo)));
      results.hidden = !matches.length;
      setMessage(status, matches.length ? 'similar' : 'noSimilar', matches.length || '');
    } catch {
      if (current === request) setMessage(status, 'imageFailed');
    } finally {
      URL.revokeObjectURL(source);
    }
  });
}
