export async function read(path) {
 const response = await fetch(path);
 if (!response.ok) throw new Error('Content could not be loaded. Please try again.');
 return response.json();
}

const categories = {'shoes':'Shoes & sneakers','hoodies-sweaters':'Hoodies','t-shirts':'T-shirts','jackets':'Jackets','pants-shorts':'Pants & shorts','accessories':'Accessories','jersey':'Jerseys','headwear':'Headwear','ShortSets':'Short sets','electronics':'Electronics','other-stuff':'Other finds'};
export const detailHref = id => '/products/' + encodeURIComponent(id) + '/';
export const translate = text => window.siteI18n?.translate(text) ?? text;

export function escapeHTML(value) {
 return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
}

export function card(product) {
 const id = escapeHTML(product.id);
 const name = escapeHTML(product.name);
 const price = product.price == null || product.price === '' ? '' : 'CN¥' + escapeHTML(product.price);
 return '<article class="product-card"><a class="card-image" href="' + detailHref(product.id) + '"><img src="' + escapeHTML(product.image) + '" loading="lazy" decoding="async" alt="' + name + '"></a><div class="card-body"><span class="card-category">' + escapeHTML(categories[product.category] ?? 'Other finds') + '</span><a class="product-name" href="' + detailHref(product.id) + '" data-product-title data-product-id="' + id + '" dir="auto">' + name + '</a><span class="price" data-cny="' + escapeHTML(product.price) + '">' + (price || 'Price unavailable') + '</span></div></article>';
}

export function refresh(root) {
 window.siteI18n?.apply();
 window.labApplyPrices?.(root);
}
