const product = document.querySelector('[data-product]');
const itemId = product.dataset.product;
const preview = document.getElementById('main-photo');
const previewLink = document.getElementById('photo-link');
const strip = document.getElementById('product-thumbnails');
const previous = product.querySelector('.photo-prev');
const next = product.querySelector('.photo-next');
const options = document.getElementById('variant-groups');
const status = document.getElementById('variant-status');
const originalLink = product.querySelector('.variant-source');

const fallback = Array.from(strip.querySelectorAll('[data-photo]'), button => button.dataset.photo);
let gallery = fallback;
let position = 0;

function safePhoto(value) {
 if (typeof value !== 'string' || !value.trim()) return null;
 try {
  const url = new URL(value, 'https://findspreadsheet.com');
  return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
 } catch {
  return null;
 }
}

function validPhotos(values) {
 return Array.isArray(values) ? Array.from(new Set(values.map(safePhoto).filter(Boolean))) : [];
}

function thumb(url, label, name, eager = false) {
 const button = document.createElement('button');
 button.type = 'button';
 button.dataset[name] = url;
 button.setAttribute('aria-pressed', 'false');
 button.setAttribute('aria-label', label);
 button.title = label;
 const image = document.createElement('img');
 image.src = url;
 image.alt = '';
 image.loading = eager ? 'eager' : 'lazy';
 image.referrerPolicy = 'no-referrer';
 button.append(image);
 return button;
}

function display(url) {
 preview.src = url;
 previewLink.href = url;
}

function markActive(container, selected) {
 for (const button of container.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button === selected));
}

function selectGallery(index, bringIntoView = false) {
 position = (index + gallery.length) % gallery.length;
 const active = strip.children[position];
 markActive(strip, active);
 markActive(options, null);
 display(gallery[position]);
 if (bringIntoView && active) {
  const bounds = strip.getBoundingClientRect();
  const button = active.getBoundingClientRect();
  if (button.left < bounds.left) strip.scrollBy({left:button.left-bounds.left});
  if (button.right > bounds.right) strip.scrollBy({left:button.right-bounds.right});
 }
}

function setGallery(images) {
 gallery = images;
 strip.replaceChildren(...images.map((url, index) => thumb(url, 'Photo ' + (index + 1), 'photo', index < 6)));
 previous.disabled = next.disabled = images.length < 2;
 selectGallery(0);
}

const optionLabels = new Map(Object.entries({
 '尺码': 'Size', '尺寸': 'Size', '大小': 'Size', '鞋码': 'Shoe size',
 '颜色': 'Color', '颜色分类': 'Color options', '色号': 'Color options', '款式': 'Style',
 '规格': 'Specification', '黑': 'Black', '黑色': 'Black', '白': 'White', '白色': 'White',
 '灰色': 'Gray', '浅灰色': 'Light gray', '深灰色': 'Dark gray', '红色': 'Red',
 '蓝色': 'Blue', '浅蓝色': 'Light blue', '深蓝色': 'Dark blue', '藏青色': 'Navy',
 '绿色': 'Green', '黄色': 'Yellow', '棕色': 'Brown', '咖啡色': 'Brown',
 '粉色': 'Pink', '粉红色': 'Pink', '紫色': 'Purple', '米色': 'Beige',
 '橙色': 'Orange', '银色': 'Silver', '金色': 'Gold',
 'colour': 'Color', 'colours': 'Color options', 'colors': 'Color options', 'grey': 'Gray',
 'light grey': 'Light gray', 'dark grey': 'Dark gray'
}));
const standardLabels = [
 'Size', 'Shoe size', 'Size and fit', 'Style', 'Color', 'Color options', 'Specification',
 'Black', 'White', 'Gray', 'Red', 'Blue', 'Green', 'Yellow', 'Brown', 'Pink', 'Purple',
 'Beige', 'Navy', 'Orange', 'Silver', 'Gold', 'Light blue', 'Dark blue', 'Light gray', 'Dark gray'
];
for (const label of standardLabels) optionLabels.set(label.toLowerCase(), label);

function optionLabel(raw) {
 const value = typeof raw === 'string' ? raw.trim() : '';
 return optionLabels.get(value.toLowerCase()) ?? value;
}

function imageGroups(attrs) {
 if (!Array.isArray(attrs)) return [];
 return attrs.map(group => ({
  groupName: optionLabel(group?.attr_title),
  values: (Array.isArray(group?.attr_values) ? group.attr_values : []).map(value => ({
   image: safePhoto(value?.img),
   name: optionLabel(value?.attr_value)
  })).filter(value => value.image)
 })).filter(group => group.values.length);
}

function showOptions(groups, fallbackPhotos, unavailable = false) {
 options.replaceChildren();
 for (const {groupName, values} of groups) {
  const section = document.createElement('div');
  if (groupName && !/^colou?r$/i.test(groupName)) {
   const title = document.createElement('h3');
   title.textContent = groupName;
   section.append(title);
  }
  const grid = document.createElement('div');
  grid.className = 'variant-thumbnails';
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-label', groupName || 'Colors & styles');
  grid.append(...values.map((value, index) => thumb(value.image, value.name || 'Photo ' + (index + 1), 'variantPhoto', index < 12)));
  section.append(grid);
  options.append(section);
 }
 if (!options.childElementCount) {
  status.textContent = unavailable
   ? 'Listing options could not be loaded. Product photos are shown below.'
   : 'This listing provides no separate color or style photos. Product photos are shown below.';
  const grid = document.createElement('div');
  grid.className = 'variant-thumbnails';
  grid.append(...fallbackPhotos.map((url, index) => thumb(url, 'Photo ' + (index + 1), 'variantPhoto')));
  options.append(grid);
  originalLink.hidden = false;
 } else {
  status.textContent = '';
 }
}

strip.addEventListener('click', event => {
 const button = event.target.closest('button[data-photo]');
 if (button) selectGallery(Array.from(strip.children).indexOf(button));
});
previous.addEventListener('click', () => selectGallery(position - 1, true));
next.addEventListener('click', () => selectGallery(position + 1, true));
options.addEventListener('click', event => {
 const button = event.target.closest('button[data-variant-photo]');
 if (!button) return;
 markActive(options, button);
 markActive(strip, null);
 display(button.dataset.variantPhoto);
});

let recovering = false;
preview.addEventListener('error', () => {
 if (recovering || !fallback[0] || preview.src === new URL(fallback[0], location).href) return;
 recovering = true;
 display(fallback[0]);
});
preview.addEventListener('load', () => { recovering = false; });

async function loadListing() {
 const url = new URL('https://findspreadsheet.com/api/Goods/getSkuData');
 url.searchParams.set('weidian_id', itemId);
 try {
  const response = await fetch(url, {headers:{Accept:'application/json'}, signal:AbortSignal.timeout(10000)});
  if (!response.ok) throw new Error('Listing photos unavailable');
  const data = await response.json();
  if (String(data?.weidian_id) !== itemId) throw new Error('Listing ID mismatch');
  const photos = validPhotos(data.images);
  const groups = imageGroups(data.specifications?.attrs);
  const optionPhotos = groups.flatMap(group => group.values.map(value => value.image));
  // LoongBuy leads with the listing cover, followed by the first pictured options.
  const carousel = Array.from(new Set([photos[0] || fallback[0], ...optionPhotos, ...photos])).filter(Boolean).slice(0, 5);
  if (carousel.length > 1 || photos.length) setGallery(carousel);
  showOptions(groups, gallery);
 } catch {
  showOptions([], fallback, true);
 } finally {
  options.removeAttribute('aria-busy');
 }
}

if (/^\d{6,20}$/.test(itemId)) void loadListing();
