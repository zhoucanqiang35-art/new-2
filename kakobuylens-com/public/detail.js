const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const depts={accessories:['accessories','Accessories'],headwear:['hats','Hats'],'pants-shorts':['pants','Pants'],'t-shirts':['t-shirts','T-Shirts'],'other-stuff':['other','Other'],electronics:['electronics','Electronics'],'hoodies-sweaters':['hoodies','Hoodies'],jackets:['jackets','Jackets'],ShortSets:['sets','Matching sets'],jersey:['jerseys','Jerseys'],shoes:['shoes','Shoes']}
export function productImages(x){
 const unique=list=>[...new Set(list.filter(Boolean))]
 // The last two URLs for this jacket are duplicates of the local black and blue variants.
 const gallery=x.id==='7857789312'?x.g.filter(u=>!u.includes('274000000194d4eec00e0a8115b5')&&!u.includes('586600000194d4eec12e0a8133b5')):x.g
 const products=unique([x.i,...(x.styleArchive||[]),...gallery.filter(u=>!x.refOriginals?.includes(u)).map(u=>u.replace(/^https:\/\/kakobuyfit\.com\/versions\/(jacket[0124]\.webp)$/,'/versions/$1'))])
 const slides=unique([...products,...x.q,...(x.refs||[])])
 // Keep the cover first in the carousel, but show archived shots only under QC.
 return {products:products.filter(u=>!x.q.includes(u)&&!x.refs?.includes(u)),slides}
}
export function displayTitle(x,title=x.t,tr=k=>k){
 if(!x.sameName&&x.t.length>12&&x.t.trim().split(/\s+/).length>1)return title
 const category=tr(x.id==='7673133241'?'Shorts':depts[x.c][1])
 return title+(title.toLowerCase().includes(category.toLowerCase())?'':' · '+category)+' #'+x.n
}
export function detail(x,title=x.t,amount='≈ $'+x.u.toFixed(2),translate=k=>k,heart=''){
 title=displayTitle(x,title,translate)
 const e=escape,t=k=>e(translate(k)), {products,slides}=productImages(x)
 const [slug,category]=depts[x.c],cat='<a href="/'+slug+'/">'+t(category)+'</a>'
 const source='https://weidian.com/item.html?itemID='+x.id
 const replaced=['7844307055','7846375930'].includes(x.id)
 const buy='https://item3.kakobuy.com/item/details?url='+encodeURIComponent(source)
 const large=u=>x.zoomRefs?.[u]||u
 const thumb=u=>e(u.replace('/history/','/qsmall/'))
 const photos=(urls,label,id,note='')=>'<div class="photoBlock" id="'+id+'"><h2>'+t(label)+'</h2>'+(note?'<p>'+(id==='listingRefs'&&x.referenceSource?e(x.referenceSource)+' · ':'')+t(note)+'</p>':'')+'<div class="gallery">'+urls.map((u,i)=>'<a href="'+e(large(u))+'" target="_blank" rel="noopener"><img decoding="async" loading="lazy" src="'+thumb(u)+'" alt="'+t(label)+' '+(i+1)+'"></a>').join('')+'</div></div>'
 return `<div class="trail"><a href="/spreadsheet/">${t('Spreadsheet')}</a> / ${cat}</div>
 <div class="prod"><div class="mediaColumn">
 <div class="photoFrame"><h1>${e(title)}</h1><a id="zoom" href="${e(x.i)}" target="_blank" rel="noopener"><img class="mainpic" fetchpriority="high" src="${e(x.i)}" alt="${e(title)}"></a></div>
 <div class="film"><button id="prevPic" aria-label="${t('Previous photo')}">‹</button><div class="thumbs">${slides.map((u,i)=>'<button data-slide="'+i+'" aria-pressed="'+(i===0)+'"><img decoding="async" loading="lazy" src="'+thumb(u)+'" alt="'+t(i<products.length?'Product photos':'QC photos')+' '+(i+1)+'"></button>').join('')}</div><button id="nextPic" aria-label="${t('Next photo')}">›</button></div><div id="counter">1 / ${slides.length}</div>
 </div><div class="orderColumn"><div class="itemTop">${cat}${heart}</div><div class="itemId">${t('Weidian item')} <strong>${x.id}</strong></div>
 ${replaced?'<p class="linkNotice">'+t('The seller requests a new link. Confirm the replacement before ordering.')+'</p>':''}
 <b class="price"  data-price="${x.id}" data-usd="${x.u}" data-yuan="${x.yuan}">${e(amount)}</b>
 <a href="${buy}" class="primary" target="_blank" rel="sponsored noopener">${t(replaced?'Check options on KakoBuy':'Buy on KakoBuy')}</a>
 <div class="moreActions"><button id="partners">${t('Other purchasing platforms')}</button><button id="copyItem">${t('Copy product link')}</button></div>
 <input id="copyFallback" aria-label="${t('Copy product link')}" readonly hidden>
 <div id="variants"></div>
 <div class="sourceNote"><span id="priceNote">${t('Shipping excluded')}</span> · ${t('Confirm the style, size and final price on KakoBuy.')}</div>
 <div class="sources"><a href="${e(x.s)}" target="_blank" rel="noopener">${t('Original Findspreadsheet listing')}</a><a href="${source}" target="_blank" rel="noopener">${t('Open Weidian listing')}</a></div>
 </div></div>
 ${products.length?photos(products,'Product photos',x.q.length?'sellerPhotos':'photos',x.q.length?'':'No warehouse QC available. These are listing photos.'):''}
 ${x.q.length?photos(x.q,'QC photos','photos','Archived warehouse photos. Your order may differ.') : ''}
 ${x.refs?.length?photos(x.refs,'Listing references','listingRefs','Inspection references from a seller gallery. The order and variant are unconfirmed.'):''}
 <dialog id="agentPicker" aria-labelledby="agentHeading"><button class="close" aria-label="${t('Close')}">×</button><h3 id="agentHeading">${t('Other purchasing platforms')}</h3><div></div></dialog>`
}
