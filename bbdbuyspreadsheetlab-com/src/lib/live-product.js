import { batchIsCurrent, batchRefreshMs, refreshPriceBatch, rememberVerifiedPrice, verifiedPrice } from './verified-prices.js';

const product = document.querySelector('[data-product]');
const id = product.dataset.product;
const detailPrice = product.querySelector('[data-detail-price]');
const mainListing = product.querySelector('[data-main-listing]');
const priceSource = product.querySelector('[data-price-source]');
const priceOffline = product.querySelector('[data-price-offline]');
const qcStatus = product.querySelector('[data-qc-status]');
const qcGrid = product.querySelector('[data-qc-results]');
const qcRecovery = product.querySelector('[data-qc-recovery]');
const photoHeading = product.querySelector('[data-photo-heading]');
const sellerHeading = product.querySelector('[data-seller-heading]');
const archived = [...qcGrid.children];
const unavailablePhotos = new Set();
let usingArchive = true;

function syncPhotoSection() {
  const hasQc = qcGrid.children.length > 0;
  photoHeading.textContent = hasQc ? 'QC photos' : 'Product photos';
  qcGrid.hidden = !hasQc;
  sellerHeading.hidden = !hasQc;
  return hasQc;
}

function describeQc() {
  qcStatus.textContent = qcGrid.children.length + (usingArchive
    ? ' warehouse QC records from Findspreadsheet. Showing archived photos.'
    : ' warehouse QC records from Findspreadsheet.');
}

function recoverPhotos() {
  usingArchive = true;
  const available = archived.filter((link) => !unavailablePhotos.has(link));
  qcGrid.replaceChildren(...available);
  if (available.length) describeQc();
  else qcStatus.textContent = 'Warehouse media could not load. See product photos below.';
  qcRecovery.hidden = syncPhotoSection();
}

qcGrid.addEventListener('error', (event) => {
  if (!(event.target instanceof HTMLImageElement)) return;
  const link = event.target.closest('a');
  if (!link || !qcGrid.contains(link)) return;
  unavailablePhotos.add(link);
  link.remove();
  if (qcGrid.children.length) describeQc();
  else recoverPhotos();
}, true);
for (const image of qcGrid.querySelectorAll('img')) {
  if (image.complete && !image.naturalWidth) image.dispatchEvent(new Event('error'));
}

function renderQc({ status, images }, cached) {
  if (status !== 'ready' && qcGrid.children.length) return;
  if (status !== 'ready') {
    qcStatus.textContent = status === 'pending'
      ? 'Warehouse QC is pending. See product photos below.'
      : 'Findspreadsheet has no warehouse QC for this item. See product photos below.';
    return;
  }

  const links = images.map(({ display, video }, index) => {
    const link = document.createElement('a');
    link.href = display;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    if (video) link.textContent = 'Open warehouse video ' + (index + 1);
    else {
      const image = document.createElement('img');
      image.alt = 'Warehouse inspection photo ' + (index + 1);
      image.loading = 'lazy';
      image.decoding = 'async';
      image.width = 220;
      image.height = 200;
      image.src = display;
      link.append(image);
    }
    return link;
  });
  if (!links.length) return;
  usingArchive = cached;
  qcGrid.replaceChildren(...links);
  qcRecovery.hidden = true;
  syncPhotoSection();
  describeQc();
}

function showUnavailable() {
  priceOffline.hidden = false;
  qcRecovery.hidden = syncPhotoSection();
}

function applyPrice(value, current) {
  detailPrice.dataset.priceCny = value;
  detailPrice.hidden = false;
  mainListing.textContent = 'Original Findspreadsheet listing';
  priceSource.textContent = current
    ? 'Current Findspreadsheet product-page price.'
    : 'Saved Findspreadsheet product-page price.';
  priceOffline.hidden = current;
}

async function refreshProduct() {
  const savedPrice = verifiedPrice(id);
  if (savedPrice !== null) applyPrice(savedPrice, false);
  try {
    const query = new URLSearchParams({ id, path: product.dataset.mainPath });
    const response = await fetch('/api/main-product?' + query, { signal: AbortSignal.timeout(9500) });
    if (!response.ok) {
      showUnavailable();
      return;
    }
    const result = await response.json();
    if (result?.id !== id) {
      showUnavailable();
      return;
    }
    if (Number.isFinite(result.price) && result.price > 0) {
      rememberVerifiedPrice(id, result.price, result.priceCheckedAt);
      applyPrice(verifiedPrice(id) ?? result.price, result.priceState === 'verified');
    } else {
      priceOffline.hidden = false;
    }
    if (result.qc) renderQc(result.qc, result.qcState === 'stale');
    else qcRecovery.hidden = syncPhotoSection();
  } catch {
    showUnavailable();
  }
}

void refreshProduct();

async function refreshVisiblePrice() {
  if (document.hidden) return;
  await refreshPriceBatch();
  const value = verifiedPrice(id);
  if (value !== null && batchIsCurrent()) applyPrice(value, true);
}

window.setInterval(refreshVisiblePrice, batchRefreshMs);
document.addEventListener('visibilitychange', refreshVisiblePrice);
