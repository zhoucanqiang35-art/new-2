export const origin = 'https://findspreadsheet.com';
export const joinUrl = 'https://www.superbuy.com/en/page/login?partnercode=8dcUtX&type=register';
export const sampleId = '7846299200';
export const qcSampleId = '7321418559';
export const categories = {
  shoes: 'Shoes', 'hoodies-sweaters': 'Hoodies & sweaters', 't-shirts': 'T-shirts',
  jackets: 'Jackets', 'pants-shorts': 'Pants & shorts', headwear: 'Headwear',
  accessories: 'Accessories', jersey: 'Jerseys', ShortSets: 'Short sets',
  electronics: 'Electronics', 'other-stuff': 'Other finds',
};
export const sorts = { latest: 'Latest', popular: 'Popular', low: 'Price: low to high', high: 'Price: high to low' };
export const featuredIds = [
  '7854144457', '7868738327', '7869064925', '7871337398', '7869205679', '7868744333',
  '7846299200', '7321418559', '7869664333', '7872124022', '7872202082', '7869686129',
];
export const productPath = (id) => '/products/' + id + '/';
export const categoryPath = (key) => '/spreadsheet/' + (key ? (key === 'ShortSets' ? 'short-sets' : key) + '/' : '');
export const toUsd = (yuan) => yuan > 0 ? Number((yuan / 7.26).toFixed(2)) : null;
export const productUsd = (item) => item.detailUsd ?? toUsd(item.detailPrice);
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const formatPrice = (price) => Number.isFinite(price) && price > 0 ? money.format(price) : 'Price unavailable';

export function buyLink(id) {
  if (!/^\d{8,15}$/.test(id)) throw new TypeError('Expected a Weidian product ID');
  const seller = new URL('https://weidian.com/item.html');
  seller.search = new URLSearchParams({ itemID: id, spider_token: '8725' }).toString();
  const buy = new URL('https://www.superbuy.com/en/page/buy/');
  buy.search = new URLSearchParams({
    nTag: 'Home-search', from: 'search-input', url: seller.href,
    trackPayload: 'pc_header_search_goods',
  }).toString();
  return buy.href;
}

export function lookupId(input) {
  const query = input.trim();
  if (/^\d{8,15}$/.test(query)) return query;
  try {
    const url = new URL(query.startsWith('www.') || query.startsWith('weidian.com/') ? 'https://' + query : query);
    if (/^(?:www\.)?weidian\.com$/i.test(url.hostname)) {
      const id = url.searchParams.get('itemID');
      return /^\d{8,15}$/.test(id ?? '') ? id : '';
    }
  } catch {
    return '';
  }
  return '';
}

export function selectProducts(items, { q = '', cat = '', sort = 'latest' }) {
  const id = lookupId(q);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const latest = (a, b) => (b.date || 0) - (a.date || 0);
  const price = (item, missing) => productUsd(item) ?? missing;
  const compare = {
    latest, popular: (a, b) => (b.views || 0) - (a.views || 0) || latest(a, b),
    low: (a, b) => price(a, Infinity) - price(b, Infinity) || latest(a, b),
    high: (a, b) => price(b, -Infinity) - price(a, -Infinity) || latest(a, b),
  }[sort] || latest;
  return items.filter((item) => (!cat || item.category === cat) && (
    id ? item.id === id : words.every((word) => (item.name + ' ' + item.path.replaceAll('-', ' ')).toLowerCase().includes(word))
  )).sort(compare);
}
