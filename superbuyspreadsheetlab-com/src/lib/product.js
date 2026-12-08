import { makeElement } from './cards.js';
import { renderQc } from './qc.js';
import { applyListingPrice } from './live-prices.js';

const product = document.querySelector('[data-product]');
const { id, source: path, copyUrl, catalogPhoto } = product.dataset;
const currentPhoto = product.querySelector('[data-product-photo]');
const title = currentPhoto.alt;
const thumbnails = product.querySelector('[data-thumbnails]');
const previews = product.querySelector('[data-photo-previews]');
const livePrice = product.querySelector('[data-live-price]');
const gallery = product.querySelector('[data-listing-photos]');
const prev = product.querySelector('[data-photo-prev]');
const next = product.querySelector('[data-photo-next]');
const counter = product.querySelector('[data-photo-count]');
const specStatus = product.querySelector('[data-spec-status]');
const specList = product.querySelector('[data-spec-list]');
const photos = [...thumbnails.querySelectorAll('img')].map((image) => image.getAttribute('src'));
const albumMirrors = JSON.parse(product.querySelector('[data-gallery-mirrors]')?.textContent || '{}');
let selected = 0;
let variantPreview = null;
const snapshot = JSON.parse(product.querySelector('[data-sku-snapshot]')?.textContent || '[]');
const selectedOptions = new Map();

function showPhoto(index, scroll = false) {
  selected = index;
  variantPreview = null;
  currentPhoto.src = photos[index];
  counter.textContent = (index + 1) + ' / ' + photos.length;
  for (const [position, button] of Array.from(thumbnails.children).entries()) {
    button.setAttribute('aria-pressed', String(index === position));
  }
  for (const button of previews.querySelectorAll('[data-preview-index]')) {
    button.setAttribute('aria-pressed', String(index === Number(button.dataset.previewIndex)));
  }
  if (scroll) thumbnails.children[index]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function thumbnail(url, index) {
  const button = makeElement('button');
  button.type = 'button';
  button.dataset.photoIndex = index;
  button.setAttribute('aria-label', 'View product photo ' + (index + 1));
  const image = new Image(60, 60);
  image.alt = '';
  image.src = url;
  image.loading = 'lazy';
  button.append(image);
  return button;
}

function appendListing(images) {
  const existing = new Set(photos);
  const normalized = images.map((url) => albumMirrors[url] ?? url)
    .filter((url) => url && (url !== catalogPhoto || photos.includes(catalogPhoto)));
  const additional = [...new Set(normalized)].filter((url) => !existing.has(url));
  if (!additional.length) return;
  const start = photos.length;
  photos.push(...additional);
  thumbnails.append(...additional.map((url, index) => thumbnail(url, start + index)));
  const previewChoices = previews.querySelector('.photo-choices');
  for (let index = start; index < Math.min(5, photos.length); index += 1) {
    const button = thumbnail(photos[index], index);
    delete button.dataset.photoIndex;
    button.dataset.previewIndex = index;
    previewChoices.append(button);
  }
  gallery.append(...additional.map((url, index) => {
    const link = makeElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    const image = new Image(280, 280);
    image.src = url;
    image.dataset.itemName = title;
    image.alt = title + ' listing photo ' + (start + index + 1);
    image.loading = 'lazy';
    link.append(image);
    return link;
  }));
  prev.disabled = next.disabled = photos.length < 2;
  if (variantPreview) showVariant(variantPreview);
  else showPhoto(Math.min(selected, photos.length - 1));
}

function showVariant(image) {
  const index = photos.indexOf(image);
  if (index >= 0) {
    showPhoto(index, true);
    return;
  }
  variantPreview = image;
  currentPhoto.src = image;
  counter.textContent = 'Selected variant';
  for (const button of thumbnails.children) button.setAttribute('aria-pressed', 'false');
  for (const button of previews.querySelectorAll('[data-preview-index]')) button.setAttribute('aria-pressed', 'false');
}

function groupKind(group) {
  if (/size|尺寸|尺码/i.test(group.label)) return 'size';
  if (/colou?r|颜色/i.test(group.label)) return 'color';
  return group.values.some((value) => value.image) ? 'style' : 'other';
}

function renderOptions(options) {
  specList.replaceChildren();
  previews.hidden = false;
  specStatus.hidden = Boolean(options.length);
  if (!options.length) {
    specStatus.textContent = 'Check Superbuy for current styles and sizes.';
    return;
  }
  const savedImages = new Map(snapshot.flatMap((group) => group.values
    .filter((value) => value.localImage)
    .map((value) => [value.image, value.localImage])));
  const rank = { color: 0, style: 0, size: 1, other: 2 };
  const groups = options.slice().sort((a, b) => rank[groupKind(a)] - rank[groupKind(b)]);
  for (const group of groups) {
    const { label, values } = group;
    const kind = groupKind(group);
    const withPhotos = values.some((value) => value.image);
    const field = makeElement('fieldset', 'variant-group');
    const title = { color: 'Color', style: 'Style', size: 'Size' }[kind] ?? label;
    field.append(makeElement('legend', '', title));
    const activeLabel = selectedOptions.get(label);
    const current = makeElement('p', 'variant-selection');
    const caption = makeElement('span', '', activeLabel ? 'Selected:' : 'Choose ' + title);
    const choice = makeElement('span', '', activeLabel ? ' ' + activeLabel : '');
    current.append(caption, choice);
    const list = makeElement('div', withPhotos ? 'spec-values spec-photo-values' : 'spec-values');
    for (const value of values) {
      const button = makeElement('button');
      button.type = 'button';
      button.setAttribute('aria-pressed', String(value.label === activeLabel));
      const image = savedImages.get(value.image) ?? value.image;
      if (image) {
        const swatch = new Image(48, 48);
        swatch.alt = '';
        swatch.loading = 'lazy';
        swatch.addEventListener('load', () => {
          if (!swatch.isConnected) return;
          button.classList.add('has-photo');
          previews.hidden = true;
        }, { once: true });
        swatch.addEventListener('error', () => { swatch.hidden = true; }, { once: true });
        swatch.src = image;
        button.append(swatch);
      }
      button.title = value.label;
      button.append(makeElement('span', 'variant-label', value.label));
      button.addEventListener('click', () => {
        list.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-pressed', 'true');
        selectedOptions.set(label, value.label);
        caption.textContent = 'Selected:';
        choice.textContent = ' ' + value.label;
        if (button.classList.contains('has-photo')) showVariant(image);
      });
      list.append(button);
    }
    field.append(current, list);
    specList.append(field);
  }
}

async function load(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(9500) });
  if (!response.ok) throw new Error('Source unavailable');
  return response.json();
}

thumbnails.addEventListener('click', (event) => {
  const button = event.target.closest('[data-photo-index]');
  if (button) showPhoto(Number(button.dataset.photoIndex), true);
});
previews.addEventListener('click', (event) => {
  const button = event.target.closest('[data-preview-index]');
  if (button) showPhoto(Number(button.dataset.previewIndex));
});
prev.addEventListener('click', () => showPhoto((selected + photos.length - 1) % photos.length, true));
next.addEventListener('click', () => showPhoto((selected + 1) % photos.length, true));
product.addEventListener('click', async (event) => {
  if (!event.target.closest('[data-copy]')) return;
  const picker = product.querySelector('.agent-picker');
  if (picker.open) {
    picker.open = false;
    picker.querySelector('summary').focus();
  }
  const status = product.querySelector('[data-copy-status]');
  try {
    await navigator.clipboard.writeText(copyUrl);
    status.textContent = 'Weidian product link copied.';
  } catch {
    const field = product.querySelector('[data-copy-field]');
    field.hidden = false;
    field.select();
    status.textContent = 'Copy the selected Weidian product link.';
  }
});

load('/api/listing?' + new URLSearchParams({ id, path })).then((data) => {
  if (applyListingPrice(livePrice, data)) {
    product.querySelector('[data-product-price-note]').hidden = true;
    product.querySelector('[data-price-source]').hidden = false;
  }
  appendListing(data.images ?? []);
}).catch(() => {});

if (snapshot.length) renderOptions(snapshot);
load('/api/sku?id=' + id).then(({ options, images }) => {
  appendListing(images ?? []);
  renderOptions(options);
}).catch(() => {
  specStatus.hidden = false;
  specStatus.textContent = snapshot.length
    ? 'Saved variant reference. Confirm current options on Superbuy.'
    : 'Styles and sizes are temporarily unavailable. Open the Superbuy listing to check.';
});

renderQc(product, id);
