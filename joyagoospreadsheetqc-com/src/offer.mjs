export const join='https://joyagoo.com/register?ref=301109190'
export const productCoupon=`<a class="productCoupon" href="${join}" target="_blank" rel="noopener sponsored">
<div class="ticketValue"><bdi>¥1,200</bdi> CNY</div>
<div class="ticketLabel"><b>Joyagoo</b><span>New user coupon pack</span></div>
<strong>Sign up ↗</strong></a>`

export function productLayout(x,title,category,price,photos,esc){
 const buy='https://joyagoo.com/product?id='+x.id+'&amp;platform=WEIDIAN&amp;productUrl=&amp;productPwd='
 const photo=(src,i)=>`<button type="button" data-pic="${i}" aria-label="Photo ${i+1}"><img src="${esc(src)}" alt="" loading="lazy" referrerpolicy="no-referrer"></button>`
 return `<div class="crumb"><a href="/spreadsheet/">Joyagoo Spreadsheet</a> / <a href="/products/?category=${x.category}">${category}</a></div>
 <div class="detail">
 <div class="left"><div class="photoFrame"><h1 class="itemName">${title}</h1><div class="viewer"><img class="mainpic" src="${esc(photos[0])}" alt="${title}" referrerpolicy="no-referrer"></div></div>
 <div class="rail"><button id="prevPic" aria-label="Previous">‹</button><div class="thumbs">${photos.map(photo).join('')}</div><button id="nextPic" aria-label="Next">›</button></div>
 <div id="position" dir="ltr">1 / ${photos.length}</div></div>
 <div class="info"><div class="metaRow"><a class="catTag" href="/products/?category=${x.category}">${category}</a><button id="saveItem" data-save="${x.id}">Save ♡</button></div>
 <div class="itemId">Weidian · <b>${x.id}</b></div><span class="price" data-price="${x.id}">${price}</span>
 <a class="lime join buy" href="${buy}" target="_blank" rel="noopener sponsored"><img src="/agents/joyagoo.webp" alt="">Buy on Joyagoo ↗</a>${productCoupon}
 <div class="actions"><button id="agents" aria-controls="options" data-popup="agents" aria-expanded="false"><span>Other shopping agents</span> ⌄</button><button id="copyProduct">Copy product link</button></div>
 <input id="manualCopy" readonly hidden aria-label="Copy product link">
 <div id="variants"></div>
 <small id="priceNote">Catalog estimate · Confirm size, price and shipping on JoyaGoo.</small>
 <div class="sources"><a href="https://findspreadsheet.com${esc(x.path)}" target="_blank" rel="noopener">Findspreadsheet ↗</a><a href="https://weidian.com/item.html?itemID=${x.id}" target="_blank" rel="noopener">Open Weidian listing ↗</a><a href="/guide/">How to buy →</a></div>
 </div></div>
 <div class="galleryHead"><h2 id="photoHeading">Product photos</h2><button class="chip" id="listing" hidden>Product photos</button><button class="chip" id="warehouse">QC photos (${x.qc.length})</button></div>
 <div id="photoGrid">${photos.map(photo).join('')}</div><p id="explain"></p>`
}
