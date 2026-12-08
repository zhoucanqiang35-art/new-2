import { needsPriceRefresh, recentPrice, rememberPrice } from './verified-prices.js';

const product = document.querySelector('[data-product]');
const id = product.dataset.product;
const detailPrice = product.querySelector('[data-detail-price]');
const mainListing = product.querySelector('[data-main-listing]');
const priceSource = product.querySelector('[data-price-source]');
const priceOffline = product.querySelector('[data-price-offline]');
const qcStatus = product.querySelector('[data-qc-status]');
const qcGrid = product.querySelector('[data-qc-results]');
const qcRecovery = product.querySelector('[data-qc-recovery]');

function renderQc({ status, images }) {
  if (status !== 'ready' && qcGrid.children.length) return;
  if (status !== 'ready') {
    qcStatus.textContent = status === 'pending'
      ? 'Warehouse QC is pending. See product photos below.'
      : 'Findspreadsheet has no warehouse QC for this item. See product photos below.';
    return;
  }

  const archived = [...qcGrid.children];
  const links = images.map(({ display, video }, index) => {
    const link = document.createElement('a');
    link.href = display;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    if (video) link.textContent = 'Open warehouse video ' + (index + 1);
    else {
      const image = document.createElement('img');
      image.src = display;
      image.alt = 'Warehouse inspection photo ' + (index + 1);
      image.loading = 'lazy';
      image.decoding = 'async';
      image.width = 220;
      image.height = 200;
      image.addEventListener('error', () => {
        link.remove();
        if (!qcGrid.children.length) {
          qcGrid.append(...archived);
          qcStatus.textContent = archived.length
            ? archived.length + ' warehouse QC records from Findspreadsheet. Showing archived photos.'
            : 'Warehouse media could not load. See product photos below.';
          qcRecovery.hidden = qcGrid.children.length > 0;
        }
      }, { once: true });
      link.append(image);
    }
    return link;
  });
  qcGrid.replaceChildren(...links);
  qcStatus.textContent = images.length + ' warehouse QC records from Findspreadsheet.';
}

function showPrice(yuan, current) {
  detailPrice.dataset.priceCny = yuan;
  detailPrice.hidden = false;
  mainListing.textContent = 'Original Findspreadsheet listing';
  priceSource.textContent = current
    ? 'Current Findspreadsheet product-page price.'
    : 'Saved Findspreadsheet product-page price.';
}
const saved = recentPrice(id);
if (saved !== undefined) showPrice(saved, false);

const retryKey = 'ootdbuy-main-product-retry-at';

function showUnavailable() {
  priceOffline.hidden = false;
  qcRecovery.hidden = qcGrid.children.length > 0;
}

async function refreshProduct() {
  try {
    if (Number(sessionStorage.getItem(retryKey)) > Date.now()) {
      showUnavailable();
      return;
    }
    const query = new URLSearchParams({ id, path: product.dataset.mainPath });
    const refreshPrice = needsPriceRefresh(id);
    if (!refreshPrice) query.set('price', '0');
    const response = await fetch('/api/main-product?' + query, { signal: AbortSignal.timeout(9500) });
    const retryIn = Number(response.headers.get('Retry-After'));
    if (retryIn > 0) sessionStorage.setItem(retryKey, String(Date.now() + retryIn * 1000));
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
      rememberPrice(id, result.price);
      showPrice(result.price, true);
    } else if (refreshPrice) {
      priceOffline.hidden = false;
    }
    if (result.qc) renderQc(result.qc);
    else qcRecovery.hidden = qcGrid.children.length > 0;
  } catch {
    showUnavailable();
  }
}

void refreshProduct();
