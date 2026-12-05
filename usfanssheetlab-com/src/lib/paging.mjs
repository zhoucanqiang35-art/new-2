export const catalogPageSize = 90;

export const categories = {
  all: 'All products', shoes: 'Shoes', 'hoodies-sweaters': 'Hoodies & sweaters', 't-shirts': 'T-shirts',
  jackets: 'Jackets', 'pants-shorts': 'Pants & shorts', headwear: 'Headwear', accessories: 'Accessories',
  jersey: 'Jerseys', ShortSets: 'Short sets', electronics: 'Electronics', 'other-stuff': 'Other finds',
};

export function catalogFilters(params) {
  const category = params.get('category');
  const sort = params.get('sort');
  const page = Number(params.get('page'));
  return {
    q: (params.get('q') ?? '').trim().slice(0, 120),
    category: Object.hasOwn(categories, category) ? category : 'all',
    sort: ['latest', 'popular', 'price-low', 'price-high'].includes(sort) ? sort : 'latest',
    page: Number.isInteger(page) && page > 0 ? Math.min(page, 1000) : 1,
  };
}

export function catalogUrl({ q, category, sort, page }) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (category !== 'all') params.set('category', category);
  if (sort !== 'latest') params.set('sort', sort);
  if (page > 1) params.set('page', String(page));
  return '/catalog/' + (params.size ? '?' + params : '');
}

export function snapshotPage(products, { category, q, sort, page }) {
  const term = q.toLowerCase();
  const matches = Array.from(products).filter(item =>
    (category === 'all' || item.path.split('/')[1] === category) &&
    (!term || item.productId === term || item.title.toLowerCase().includes(term)));
  if (sort.startsWith('price')) {
    const direction = sort === 'price-low' ? 1 : -1;
    const sortablePrice = value => /^\d+(?:\.\d+)?$/.test(value ?? '') ? Number(value) : null;
    matches.sort((a, b) => {
      const left = sortablePrice(a.price);
      const right = sortablePrice(b.price);
      if (left === null) return right === null ? 0 : 1;
      if (right === null) return -1;
      return (left - right) * direction;
    });
  }
  if (sort === 'popular') matches.sort((a, b) => (b.views ?? -1) - (a.views ?? -1));
  const offset = (page - 1) * catalogPageSize;
  return {
    products: matches.slice(offset, offset + catalogPageSize),
    hasPrev: page > 1,
    hasNext: offset + catalogPageSize < matches.length,
  };
}
