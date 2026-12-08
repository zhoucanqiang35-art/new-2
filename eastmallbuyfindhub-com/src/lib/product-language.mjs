import {languages} from './languages.mjs';

export const languageStorageKey = 'eastmallbuyfindhub-language';
const supported = new Set(languages.map(([code]) => code));
const requests = new Map();
const titles = new Map();

export function preferredLanguage() {
  try {
    const code = localStorage.getItem(languageStorageKey);
    if (supported.has(code)) return code;
  } catch {}
  return 'en';
}

export function loadProductTitles(code) {
  if (!supported.has(code) || code === 'en') return Promise.resolve({});
  if (!requests.has(code)) {
    const request = fetch('/data/product-titles/' + encodeURIComponent(code) + '.json')
      .then((response) => {
        if (!response.ok) throw new Error('Product titles unavailable');
        return response.json();
      })
      .then((data) => {
        titles.set(code, data);
        return data;
      })
      .catch((error) => {
        requests.delete(code);
        throw error;
      });
    requests.set(code, request);
  }
  return requests.get(code);
}

export function catalogTitle(product, code = document.documentElement.lang) {
  return titles.get(code)?.[product.weidianId] ?? product.name;
}
