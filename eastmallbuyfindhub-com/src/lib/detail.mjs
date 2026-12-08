import { mainProductData, refreshReferencePrice } from './main-reference-price.mjs';
import { listingMedia } from './weidian-media.mjs';
import {priceFor, shoppingOptions} from './shopping.mjs';
import {element, external, referencePrice} from './browser.mjs';
import {categoryLabel, originalUrl, parseId, productImage, productThumbnail, productUrl, purchaseUrl, sourceOrigin} from './catalog.mjs';
import {isShopItem} from './landing-paths.mjs';
import {savedItems, toggleSavedItem} from './shopping.mjs';

const target = document.querySelector('#product-detail');
const id = target.dataset.item || parseId(new URLSearchParams(location.search).get('id') ?? '');

function gallery(product, images, purchaseMedia) {
  const catalogCover = productImage(product);
  const detailPhotos = [...new Set(images)].filter((photo) => photo !== catalogCover);
  const sellerGallery = target.querySelector('.detail-gallery');
  const stage = sellerGallery.querySelector('.gallery-stage');
  const cover = stage.querySelector('img');
  const counter = stage.querySelector('.gallery-count');
  const previous = stage.querySelector('.gallery-previous');
  const next = stage.querySelector('.gallery-next');
  const sellerThumbs = sellerGallery.querySelector('.seller-photo-filmstrip');
  let photos = [...sellerThumbs.children].map((link) => link.getAttribute('href'));

  const options = target.querySelector('.detail-options');
  const status = options.querySelector('.variant-status');
  const thumbs = options.querySelector('.detail-photo-options');
  const selectedLabel = options.querySelector('.detail-photo-count');
  selectedLabel.setAttribute('aria-live', 'polite');
  let current = 0;
  let activeLabel = '';
  let selectedPhoto = photos[0];
  let interacted = false;

  function selectPhoto(url, label = '') {
    if (cover.getAttribute('src') !== url) cover.src = url;
    selectedPhoto = url;
    selectedLabel.textContent = label;
    activeLabel = label;
    const position = photos.indexOf(url);
    counter.textContent = position < 0 ? 'Product photo' : (position + 1) + ' / ' + photos.length;
    for (const button of sellerThumbs.children) button.setAttribute('aria-pressed', String(button.dataset.photo === url));
    highlightPhoto();
  }

  function highlightPhoto() {
    for (const button of thumbs.children) {
      button.setAttribute('aria-pressed', String(button.dataset.photo === selectedPhoto &&
        (!activeLabel || button.title === activeLabel)));
    }
  }

  function showPhoto(index) {
    current = (index + photos.length) % photos.length;
    selectPhoto(photos[current]);
    const selected = sellerThumbs.children[current];
    if (selected) {
      const strip = sellerThumbs.getBoundingClientRect();
      const tile = selected.getBoundingClientRect();
      if (tile.left < strip.left || tile.right > strip.right) {
        sellerThumbs.scrollLeft += tile.left < strip.left ? tile.left - strip.left : tile.right - strip.right;
      }
    }
  }

  function thumbnail(photo, label, description, select, existingImage) {
    const image = existingImage ?? element('img', {loading: 'lazy', fetchPriority: 'low', decoding: 'async',
      src: productThumbnail(photo), alt: '', width: 74, height: 74, draggable: false});
    const button = element('button', {type: 'button', title: label}, [image]);
    button.setAttribute('aria-label', description);
    button.setAttribute('aria-pressed', 'false');
    button.dataset.photo = photo;
    button.addEventListener('click', () => {
      interacted = true;
      select();
    });
    return button;
  }

  function setPurchaseGallery(list, label) {
    const existingImages = new Map([...sellerThumbs.children].map((item) =>
      [item.dataset.photo || item.getAttribute('href'), item.querySelector('img')]
    ));
    const focusedIndex = [...sellerThumbs.children].indexOf(document.activeElement);
    photos = list;
    sellerThumbs.setAttribute('aria-label', label + ' photos');
    sellerThumbs.replaceChildren(...photos.map((photo, index) =>
      thumbnail(photo, '', 'View ' + label.toLowerCase() + ' photo ' + (index + 1),
        () => showPhoto(index), existingImages.get(photo))
    ));
    previous.hidden = next.hidden = photos.length < 2;
    current = photos.indexOf(selectedPhoto);
    selectPhoto(selectedPhoto, activeLabel);
    if (focusedIndex >= 0) sellerThumbs.children[Math.min(focusedIndex, photos.length - 1)]?.focus({preventScroll: true});
    if (current < 0 && !interacted) {
      // Keep the existing photo visible while the first purchase photo loads.
      const first = new Image();
      first.src = photos[0];
      first.decode().then(() => {
        if (!interacted) showPhoto(0);
      }).catch(() => {});
    }
  }

  function movePhoto(step) {
    interacted = true;
    showPhoto(current < 0 ? (step < 0 ? photos.length - 1 : 0) : current + step);
  }

  previous.addEventListener('click', () => movePhoto(-1));
  next.addEventListener('click', () => movePhoto(1));
  stage.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || photos.length < 2) return;
    event.preventDefault();
    movePhoto(event.key === 'ArrowLeft' ? -1 : 1);
  });
  cover.addEventListener('error', () => {
    if (cover.getAttribute('src') !== catalogCover) cover.src = catalogCover;
  });
  let swipeStart;
  stage.addEventListener('touchstart', (event) => {
    const touch = event.changedTouches[0];
    swipeStart = {x: touch.clientX, y: touch.clientY};
  }, {passive: true});
  stage.addEventListener('touchend', (event) => {
    if (!swipeStart || photos.length < 2) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - swipeStart.x;
    const dy = touch.clientY - swipeStart.y;
    swipeStart = undefined;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) movePhoto(dx < 0 ? 1 : -1);
  }, {passive: true});

  function showPhotoOptions(styles) {
    const available = [...new Map(styles.map((item) => [item.label + '\n' + item.photo, item])).values()];
    thumbs.hidden = available.length === 0;
    status.hidden = available.length > 0;
    const existing = [...thumbs.children].map((node) => [node.title, node.dataset.photo]);
    if (JSON.stringify(existing) === JSON.stringify(available.map(({label, photo}) => [label, photo]))) return;
    const focused = thumbs.contains(document.activeElement) ? document.activeElement.title : null;
    thumbs.replaceChildren(...available.map(({photo, label}) => {
      const button = thumbnail(photo, label, label, () => selectPhoto(photo, label));
      button.translate = false;
      return button;
    }));
    highlightPhoto();
    if (focused) [...thumbs.children].find((button) => button.title === focused)?.focus({preventScroll: true});
  }

  setPurchaseGallery(photos, purchaseMedia?.photos?.length ? 'Purchase listing' : 'Catalog');
  const savedStyles = purchaseMedia?.styles ?? [];
  showPhotoOptions(savedStyles);
  void mainProductData(product.weidianId).then((item) => {
    if (!item) return;
    const media = listingMedia(item.specifications?.attrs, item.images, item.specifications?.skus);
    if (media.photos.length && !interacted && !purchaseMedia?.photos?.length) {
      setPurchaseGallery([...new Set(media.photos)], 'Purchase listing');
    }
    if (!media.styles.length) return;
    const rank = new Map(savedStyles.map(({label}, index) => [label, index]));
    const ordered = [...media.styles].sort((a, b) => (rank.get(a.label) ?? Infinity) - (rank.get(b.label) ?? Infinity));
    showPhotoOptions(ordered);
  }).catch(() => {});
  return {options, detailPhotos};
}

async function copyLink(url, status) {
  try {
    await navigator.clipboard.writeText(url);
    status.textContent = 'Link copied.';
  } catch {
    status.replaceChildren(element('label', {textContent: 'Copy this link'}, [
      element('input', {readOnly: true, value: url}),
    ]));
    const field = status.querySelector('input');
    field.focus();
    field.select();
  }
}

function savedControl() {
  const button = element('button', {type: 'button', className: 'button outline detail-save', textContent: 'Save find'});
  const status = element('span', {className: 'visually-hidden'});
  status.setAttribute('role', 'status');
  function refresh() {
    button.setAttribute('aria-pressed', String(savedItems().includes(id)));
  }
  button.addEventListener('click', () => {
    try {
      toggleSavedItem(id);
      refresh();
      status.className = 'visually-hidden';
      status.textContent = button.getAttribute('aria-pressed') === 'true' ? 'Added to saved finds.' : 'Removed from saved finds.';
    } catch {
      status.className = '';
      status.textContent = 'Could not update saved finds on this device.';
    }
  });
  refresh();
  window.addEventListener('pageshow', refresh);
  window.addEventListener('storage', refresh);
  return [button, status];
}

function render(product, photos, purchaseMedia) {
  const buy = external('Buy on EastMallBuy', purchaseUrl(id), 'button dark');
  buy.rel = 'sponsored noopener';
  const otherAgents = target.querySelector('.agent-picker');
  const estimate = referencePrice(product.price);
  void refreshReferencePrice(estimate, product.weidianId, (node, yuan) => {
    node.dataset.referencePrice = String(yuan);
    node.textContent = priceFor(yuan, shoppingOptions().currency);
  });
  const {options, detailPhotos} = gallery(product, photos, purchaseMedia);
  const copy = element('button', {type: 'button', className: 'button outline', textContent: 'Copy Weidian link'});
  const copyStatus = element('div', {className: 'copy-link-status'});
  copyStatus.setAttribute('role', 'status');
  copy.addEventListener('click', () => copyLink(originalUrl(id), copyStatus));
  const info = element('div', {className: 'detail-copy'}, [
    element('p', {className: 'eyebrow', textContent: categoryLabel(product.category).toUpperCase()}),
    element('p', {className: 'detail-item-id', textContent: 'Weidian item ' + id}),
    ...(estimate ? [element('p', {className: 'detail-estimate'}, [estimate, ' estimated item price'])] : []),
    element('div', {className: 'detail-buy'}, [buy]),
    element('div', {className: 'detail-secondary-actions'}, [otherAgents, copy]),
    copyStatus,
    options,
    element('div', {className: 'detail-listing-links'}, [
      external('View on Findspreadsheet', new URL(product.sourcePath, sourceOrigin).href),
      ...savedControl(),
      element('a', {href: '/saved/', textContent: 'Saved Finds'}),
    ]),
    element('p', {className: 'detail-purchase-note', textContent: 'Confirm available options on Weidian. Agent links may contain a referral code.'}),
  ]);
  const sellerDetails = element('section', {className: 'subsection detail-seller-photos'}, [
    element('div', {className: 'media-heading'}, [
      element('h2', {textContent: 'Product detail photos'}),
      element('span', {className: 'detail-photo-count', textContent: detailPhotos.length + (detailPhotos.length === 1 ? ' photo' : ' photos')}),
    ]),
    element('div', {className: 'detail-seller-photo-grid'}, detailPhotos.map((url, index) => {
      const label = 'Seller detail photo ' + (index + 1);
      const link = external('', url);
      link.append(element('img', {src: productThumbnail(url, 480), alt: label, loading: 'lazy', fetchPriority: 'low', decoding: 'async', width: 232, height: 177}));
      return link;
    })),
  ]);
  target.querySelector('.detail-copy').replaceWith(info);
  if (detailPhotos.length) target.append(sellerDetails);
}

async function init() {
  if (!isShopItem(id)) {
    target.textContent = 'This item is unavailable in our Weidian store catalog.';
    return;
  }
  try {
    if (target.dataset.listing) {
      const {product, photos, purchaseMedia} = JSON.parse(target.dataset.listing);
      render(product, photos, purchaseMedia);
      return;
    }
    location.replace(productUrl(id));
  } catch {
    target.textContent = 'The listing could not load. Reload the page to try again.';
  }
}

init();
