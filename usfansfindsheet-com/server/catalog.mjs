const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const decode=s=>s.replace(/&quot;/g,'"').replace(/&#039;|&#39;/g,"'").replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
export function parseCatalog(html){
 const products=[];
 for(const m of html.matchAll(/<button\b[^>]*data-cart-add[^>]*>/g)){
 const a={};for(const v of m[0].matchAll(/([\w-]+)="([^"]*)"/g))a[v[1]]=decode(v[2]);
 if(!a['data-cart-id']||!a['data-cart-url'])continue;
 products.push({id:a['data-cart-id'],title:a['data-cart-title'],image:a['data-cart-image'],source:a['data-cart-url'],sourcePrice:a['data-cart-price'],productId:a['data-cart-weidian']});
 }
 const pag=html.match(/<div class="pagination">([\s\S]*?)<\/div>/)?.[1]||'';
 return {products,pages:[...pag.matchAll(/href="([^"]+)"[^>]*>([^<]+)</g)].map(m=>({href:m[1],label:m[2]}))};
}
export function productCards(products, refreshPrices=true) {
 return '<div class="products-grid">'+products.map(p=>{
  const usd=mainCatalogUsd(p.sourcePrice??getProductIndex()[p.id]?.sourcePrice);
  const refresh=refreshPrices?' data-main-price-item="'+esc(p.id)+'"':'';
  return '<article class="listing-card"><a href="/product/?source='+encodeURIComponent(p.source)+'"><div class="listing-image"><img loading="lazy" src="'+esc(new URL(p.image,'https://findspreadsheet.com').href)+'" alt="'+esc(p.title)+'"></div><h3 data-product-title data-original-title="'+esc(p.title)+'" data-product-category="'+esc(p.source.split('/')[1])+'" data-product-id="'+esc(p.id)+'">'+esc(p.title)+'</h3><div class="card-price"><span data-price-usd="'+(usd??'')+'"'+refresh+'>'+dollarLabel(usd)+'</span></div><small class="card-price-note">FindSpreadsheet reference price</small><span class="listing-action">View product →</span></a></article>';
 }).join('')+'</div>';
}
export async function sourceFetch(path){const r=await fetch('https://findspreadsheet.com'+path,{headers:{Accept:'text/html'},cf:{cacheTtl:120,cacheEverything:true},signal:AbortSignal.timeout(5000)});if(!r.ok)throw new Error('Source catalog returned '+r.status);return r.text();}
export async function referencePrices(ids) {
 const catalog=getProductIndex();
 const uniqueIds=[...new Set(ids)].slice(0,4);
 const prices=await Promise.all(uniqueIds.map(async id=>{
  const item=catalog[id];
  if(!item)return null;
  try{
   const live=parseCatalog(await sourceFetch(new URL(item.source,'https://findspreadsheet.com').pathname))
     .products.find(product=>product.id===id);
   const usd=mainCatalogUsd(live?.sourcePrice);
   return usd===null?null:[id,usd];
  }catch{return null;}
 }));
 return Object.fromEntries(prices.filter(Boolean));
}
export async function renderCatalog(slug,page,categories){
 const c=slug==='AllProducts'?{id:42,slug:'AllProducts'}:categories.find(c=>c.slug===slug);if(!c)throw new Error('Unknown category');
 const path=page===1?'/'+c.slug+'/':'/'+c.slug+'/list_'+c.id+'_'+page+'/';
 let data;let cached=false;try{data=parseCatalog(await sourceFetch(path));if(!data.products.length)throw Error('Unreadable source');}catch(e){data=get_snapshot().pages[slug+':'+page];cached=true;if(!data)throw e;}
 if(!data.products.length)throw new Error('No readable products returned by the source catalog');
 const base=slug==='AllProducts'?'/spreadsheet/':'/categories/'+slug+'/';
 const pages=data.pages.map(p=>{const n=p.href.match(/list_\d+_(\d+)/)?.[1]||(p.href==='/'+c.slug+'/'?'1':null);return n?'<a class="register" href="'+base+'?page='+n+'">'+esc(p.label)+'</a>':''}).join('');
 const directPages=page===1&&slug!=='AllProducts'?cachedCategoryPages(slug,get_snapshot().pages):[];
 const pageLinks=directPages.length?'<details><summary>All pages</summary><ul>'+directPages.map(number=>'<li><a href="'+base+'?page='+number+'">Page '+number+'</a></li>').join('')+'</ul></details>':'';
 return '<div class="catalog-toolbar"><strong>'+data.products.length+' products on this page</strong><span>Page '+page+' · '+(cached?'Main-site snapshot · '+get_snapshot().updated.slice(0,10):'Live from the main catalog')+'</span></div>'+productCards(data.products,cached)+'<nav class="catalog-pages" aria-label="Product pages">'+(page>1?'<a class="register" href="'+base+'?page='+(page-1)+'">Previous</a>':'')+pages+'</nav>'+pageLinks+'<p class="source-note">Prices exclude shipping. Final payment is confirmed on USFans.</p>';
}
export async function renderProduct(source,categories){
 const path=new URL(source,'https://findspreadsheet.com');
 if(path.origin!=='https://findspreadsheet.com'||!/^\/[\w-]+\/[\w-]+-\d+\.html$/.test(path.pathname)||!categories.some(c=>path.pathname.startsWith('/'+c.slug+'/')))throw new Error('Invalid product listing');
 const item=getProductBySource(path.pathname);if(!item)throw new Error('Product not found');
 const category=categories.find(c=>path.pathname.startsWith('/'+c.slug+'/'));
 const detail=get_details()[item.id]||{};
 const knownId=/^\d+$/.test(item.productId||'')?item.productId:detail.usfans?.match(/\/product\/3\/(\d+)/)?.[1];
 const liveSource=sourceFetch(path.pathname).then(html=>({
  listing:parseCatalog(html).products.find(product=>product.id===item.id),
  images:!detail.images?.length&&!knownId&&detail.mainGallery?.status!=='source_no_images'
   ?[...new Set([...(html.split('<!-- Right side product info -->')[0].split('<div class="product-gallery">').pop()||'').matchAll(/data-src="(\/uploads\/[^"]+)"/g)].map(match=>match[1]))]
   :[],
 })).catch(()=>null);
 const initialMedia=knownId?Promise.all([purchaseImages('3',knownId),mainQcData(knownId)]).catch(()=>[null,null]):null;
 const sourceData=await liveSource;
 const listing=sourceData?.listing;
 const catalogImages=detail.images?.length?detail.images:sourceData?.images?.length?sourceData.images:[item.image];
 const fallbackImages=catalogImages.map(image=>new URL(image,'https://findspreadsheet.com').href);
 const productId=listing?/^\d+$/.test(listing.productId||'')?listing.productId:null:knownId||null;
 const weidian=productId?'https://weidian.com/item.html?itemID='+productId:null;
 const buy=productId?'https://usfans.com/product/3/'+productId:null;
 const [official,mainQc]=productId
  ?await (productId===knownId?initialMedia:Promise.all([purchaseImages('3',productId),mainQcData(productId)]))
  :[null,null];
 const sourceNoImages=detail.mainGallery?.status==='source_no_images'&&!official?.images.length;
 const images=sourceNoImages?[]:official?.images.length?official.images:fallbackImages;
 const galleryIsOfficial=!!official?.images.length;
 const descriptionImages=official?.descriptionImages.length?official.descriptionImages:images;
 const qcImages=official?.qcImages||[];
 const usd=mainCatalogUsd(listing?.sourcePrice??item.sourcePrice);
 const priceBlock=usd?'<div class="detail-price"><span data-price-usd="'+usd+'">$'+usd.toFixed(2)+' USD</span><small>FindSpreadsheet reference price · shipping excluded</small></div>':'<p class="detail-price-note">FindSpreadsheet reference price unavailable.</p>';
 const mainQcBlock='<section class="product-qc-section main-qc-section"><div class="qc-heading"><h2>FindSpreadsheet QC</h2><span>Main-site QC source · Weidian ID '+esc(productId||'unavailable')+'</span></div>'+(mainQc?.images.length?'<div class="main-qc-grid">'+mainQc.images.map((image,i)=>'<figure>'+(image.isVideo||String(image.mimeType||'').startsWith('video/')?'<video src="'+esc(image.display)+'" controls preload="none" playsinline></video>':'<img src="'+esc(image.display)+'" alt="'+esc(image.skuLabel||'Main-site QC photo '+(i+1))+'" loading="eager" decoding="async">')+'<figcaption>'+[image.skuLabel,image.agentPlatform,image.takenAt].filter(Boolean).map(esc).join(' · ')+'</figcaption></figure>').join('')+'</div>':'<p class="qc-state">'+(mainQc?.status==='none'?'No QC photos are currently available in the main-site source for this item.':mainQc?.status==='pending'?'Main-site QC images are being prepared.':'Main-site QC could not be checked at this time.')+'</p>')+'<p class="qc-caption">These images come from the main FindSpreadsheet QC service. The original platform and SKU labels are retained; they are not automatically USFans warehouse photos.</p></section>';
 const qcBlock='<section class="product-qc-section"><div class="qc-heading"><h2>USFans Product QC</h2><span>Matched by source &amp; product ID</span></div>'+(qcImages.length?'<div class="qc-thumbnails">'+qcImages.map((src,i)=>'<img loading="eager" decoding="async" src="'+esc(src)+'" alt="USFans public QC photo '+(i+1)+'">').join('')+'</div>':'<p class="qc-state">'+(official?.qcAvailable?'USFans currently has no public QC photos for this listing.':'Public QC photos could not be checked at this time.')+'</p>')+(buy?'<a class="text-link" href="'+esc(buy)+'" target="_blank" rel="noopener">View this product &amp; QC on USFans →</a>':'')+'<p class="qc-caption">Public purchase-page QC images are separate from seller photos. For your own order’s inspection photos, check your USFans Warehouse account.</p></section>';
 const other=buyingAgents.map(agent=>{
  const saved=(detail.agents||[]).find(a=>a.name.trim().toLowerCase()===agent.id);
  return {...agent,url:saved?.url?.includes(productId)?saved.url:agent.template.replaceAll('{productId}',productId||'')};
 });
 const properties=(official?.properties||[]).filter(p=>Array.isArray(p.valuesList)&&p.valuesList.length);
 const variants=properties.length?'<div class="product-options">'+properties.map(p=>'<fieldset class="variant-group" data-property="'+esc(p.propId)+'"><legend>'+esc(p.propNameEn||p.propName)+'</legend><div class="variant-values">'+p.valuesList.map(v=>'<button type="button" data-variant-value="'+esc(p.propId+':'+v.valueId)+'"'+(v.picUrl?' data-variant-image="'+esc(v.picUrl)+'"':'')+' aria-pressed="false" title="'+esc(v.valueNameEn||v.valueName)+'">'+(v.picUrl?'<img loading="lazy" src="'+esc(v.picUrl)+'" alt="'+esc(v.valueNameEn||v.valueName)+'">':'')+'<span>'+esc(v.valueNameEn||v.valueName)+'</span></button>').join('')+'</div></fieldset>').join('')+'<p class="variant-status" aria-live="polite">Select options to preview. Confirm your selection on USFans.</p></div><script type="application/json" id="product-skus">'+JSON.stringify(official.skuList||[]).replaceAll('<','\\u003c')+'</script>':buy?'<p class="variant-status">Choose the available style and size on the USFans purchase page.</p>':'';
 const imageGrid=descriptionImages.map((img,i)=>'<img loading="eager" decoding="async" src="'+esc(img)+'" alt="'+esc(item.title)+' — product photo '+(i+1)+'">').join('');
 const rendered='<div class="product-view"><a class="back-link" href="/categories/'+esc(category.slug)+'/">← Browse '+esc(category.name)+' products</a><div class="product-top"><div class="detail-gallery"><div class="detail-main"><button type="button" class="carousel-arrow carousel-prev" data-gallery-step="-1" aria-label="Previous product image">←</button><button type="button" class="carousel-arrow carousel-next" data-gallery-step="1" aria-label="Next product image">→</button><img id="product-main-image" loading="eager" fetchpriority="high" src="'+esc(images[0])+'" alt="'+esc(item.title)+'"></div><p class="gallery-origin">'+(galleryIsOfficial?'Product carousel from the matching USFans purchase page':'Purchase-page images unavailable · showing main-catalog reference photos')+'</p><div class="detail-thumbs">'+images.map((img,i)=>'<button type="button" data-gallery-src="'+esc(img)+'" aria-label="Show product photo '+(i+1)+'" aria-pressed="'+(i===0)+'"><img src="'+esc(img)+'" alt="Photo '+(i+1)+'"></button>').join('')+'</div></div><div class="detail-info"><div class="eyebrow">USFANS SPREADSHEET / '+esc(category.name)+'</div><h1 data-product-title data-original-title="'+esc(item.title)+'" data-product-category="'+esc(category.slug)+'" data-product-id="'+esc(item.id)+'">'+esc(item.title)+'</h1><p class="detail-id">'+(productId?'Product ID: <strong>'+productId+'</strong>':'Source listing: <strong>#'+esc(item.id)+'</strong>')+'</p>'+priceBlock+(buy?'<a class="button product-buy" data-product-purchase data-purchase-item="'+esc(productId)+'" href="'+esc(buy)+'" target="_blank" rel="nofollow noopener">Buy on USFans →</a>':'<p class="variant-status">This listing has no verified USFans purchase link.</p><a class="button product-buy" href="/categories/'+esc(category.slug)+'/">Browse similar '+esc(category.name.toLowerCase())+' finds →</a>')+'<div class="detail-secondary">'+(buy?'<details class="agent-menu"><summary><span>Other buying agents ▾</span><small data-i18n-ignore>19</small></summary><div>'+other.map(a=>'<a data-product-purchase href="'+esc(a.url)+'" target="_blank" rel="nofollow noopener"><img src="'+esc(a.logo)+'" alt="'+esc(a.name)+' logo" width="32" height="32" loading="lazy"><span>'+esc(a.name)+'</span></a>').join('')+'</div></details>':'<a href="'+esc(path.href)+'" target="_blank" rel="noopener">View on FindSpreadsheet</a>')+(weidian?'<button class="copy-button" data-copy-link="'+esc(weidian)+'">Copy Weidian link</button>':'<button class="copy-button" data-copy-link="'+esc(path.href)+'">Copy source link</button>')+'</div><p id="copy-feedback" aria-live="polite"></p>'+variants+'</div></div><section class="photo-section"><div class="section-head"><h2>Product photos</h2><span class="subtle-label">'+descriptionImages.length+' product-detail '+(descriptionImages.length===1?'image':'images')+'</span></div><div class="detail-photo-grid">'+imageGrid+'</div></section>'+qcBlock+mainQcBlock+'</div><script src="/product-ui.js?v=main-reference-price-20261214" defer></script>';
 return sourceNoImages?rendered.replace(/<div class="detail-main">[\s\S]*?<\/div><p class="gallery-origin">[\s\S]*?<\/p><div class="detail-thumbs">[\s\S]*?<\/div>/,'<div class="no-source-image"><h2>Product photos</h2><p>Products without photos</p></div>'):rendered;
}
export const failure='<div class="notice" role="status">The main catalog is temporarily unavailable. Please reload this page in a moment. Product data has not been substituted.</div>';
