const fold=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function searchEntry(p){const category=p.source.split('/')[1];return fold([p.title,p.id,p.productId,category,p.image].join(' '));}
function findProducts(query){let q=String(query||'').trim().slice(0,200);const urlId=q.match(/(?:itemID=|\/product\/\d+\/)(\d{6,})/i)?.[1];if(urlId)q=urlId;const tokens=fold(q).split(/\s+/).filter(Boolean).slice(0,12);if(!tokens.length)return [];return Object.values(getProductIndex()).filter(p=>tokens.every(t=>searchEntry(p).includes(t))).sort((a,b)=>{const av=fold(a.title).startsWith(fold(q))?1:0,bv=fold(b.title).startsWith(fold(q))?1:0;return bv-av||Number(b.id)-Number(a.id)});}
export function renderSearch(query,page){const q=String(query||'').trim().slice(0,200);if(!q)return '<div class="search-empty"><h2>Search the full USFans spreadsheet</h2><p>Use the search bar above to find a name, category, product ID or original image filename across all 8,911 products. For a reference photo, use Image search.</p><div class="preview-tools"><a class="button" href="/image-search/">Search with a photo →</a><a class="register" href="/spreadsheet/">Browse all categories →</a></div></div>';
const results=findProducts(q);const pageCount=Math.max(1,Math.ceil(results.length/24));page=Math.min(Math.max(1,page),pageCount);const slice=results.slice((page-1)*24,page*24);return '<div class="search-toolbar"><div><h2>Results for “'+esc(q)+'”</h2><p>All 8,911 products · every category · names, product IDs and image filenames</p></div><span class="search-count">'+results.length+' results · Page '+page+' of '+pageCount+'</span></div>'+(slice.length?productCards(slice):'<div class="search-empty"><h2>No matching products yet</h2><p>Try a shorter product name, a category such as shoes or jackets, or the product ID. A visual reference may work better with image search.</p><a class="register" href="/image-search/">Try image search →</a></div>')+'<nav class="catalog-pages" aria-label="Search result pages">'+(page>1?'<a class="register" href="/search/?q='+encodeURIComponent(q)+'&page='+(page-1)+'">Previous</a>':'')+(page<pageCount?'<a class="register" href="/search/?q='+encodeURIComponent(q)+'&page='+(page+1)+'">Next →</a>':'')+'</nav>';}
export function searchApi(url) {
 const ids=url.searchParams.get('ids');
 const products=ids
   ?ids.split(',').slice(0,36).filter(id=>/^\d+$/.test(id)).map(id=>getProductIndex()[id]).filter(Boolean)
   :findProducts(url.searchParams.get('q')).slice(0,36);
 return {products:products.map(p=>{
   const usd=mainCatalogUsd(p.sourcePrice);
   return {id:p.id,title:p.title,category:p.source.split('/')[1],productId:p.productId,
     image:new URL(p.image,'https://findspreadsheet.com').href,href:'/product/?source='+encodeURIComponent(p.source),
     price:dollarLabel(usd),priceUsd:usd,priceFrom:false,priceCny:usd===null?null:Number(p.sourcePrice)};
 }),totalProducts:Object.keys(getProductIndex()).length};
}
