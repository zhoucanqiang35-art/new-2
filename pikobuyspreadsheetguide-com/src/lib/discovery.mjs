export const budgets = [10,20,30,50];

const groups = [
  ['tees','T-shirts',/\b(?:tees?|t[ -]?shirts?)\b/i],
  ['hoodies','Hoodies',/\bhoodies?\b/i],
  ['jeans','Jeans',/\b(?:jeans|denim pants)\b/i],
  ['football-jerseys','Football jerseys',/\b(?:jerseys?|football shirts?)\b/i],
  ['puffer-jackets','Puffer jackets',/\b(?:puffers?|down jackets?)\b/i],
  ['sweaters','Sweaters & knitwear',/\b(?:sweaters?|knitwear)\b/i],
  ['shorts','Shorts',/\bshorts\b/i],
  ['sneakers','Sneakers',/\b(?:sneakers?|trainers?)\b/i],
  ['bags','Bags & backpacks',/\b(?:bags?|backpacks?)\b/i],
  ['watches','Watches',/\bwatches?\b|\bwatch\b/i],
];

const knownBrands = [
  'Nike','Adidas','New Balance','Asics','Vans','Converse','Birkenstock','Timberland',
  'Jordan','Ralph Lauren','Stussy','Supreme','Amiri','Essentials','Lululemon',
  'Carhartt','Moncler','The North Face','Patagonia','Balenciaga','Burberry','Gucci',
  'Yeezy','Lego','Rolex','Coach','Prada','Zara','Stone Island','Chrome Hearts',
  'Arcteryx','Louis Vuitton','Bape','Casio','Hugo Boss','Diesel','Oakley',
];

const slugify = text => text.toLowerCase().replaceAll(' ','-');
const normalizedTitle = title => ' '+ title.normalize('NFKD').toLowerCase()
  .replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim() +' ';

export const brands = knownBrands.map(label=>[slugify(label),label]);
export const collections = groups.map(([slug,label])=>[slug,label]);

export function inCollection(item,slug) {
  return groups.find(group=>group[0]===slug)?.[2].test(item.title) ?? false;
}
export function inBrand(item,slug) {
  const brand = brands.find(group=>group[0]===slug);
  return Boolean(brand && normalizedTitle(item.title).includes(normalizedTitle(brand[1])));
}
export function inBudget(item,limit) {
  return item.price != null && item.price !== '' && Math.round(Number(item.price) / 7.26 * 100) < limit * 100;
}
export function catalogLink(params={}) {
  const query = new URLSearchParams(params).toString();
  return '/spreadsheet/' + (query ? '?'+query : '');
}
