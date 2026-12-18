import {ticketMarkup} from './offer.js?v=32'
import {switcher} from './currency.js'
import {esc,svg,pic,buy,restricted} from './shared.js'

const shareIcon='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 11 6-4m-6 6 6 4"/></svg>'
const cart='<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M1 2h4l1 3h17l-3 10H7L4 4H1z"/><circle cx="9" cy="19" r="2"/><circle cx="18" cy="19" r="2"/></svg>'
export const quotation=(cny,usd)=>'¥'+Number(Number(cny).toFixed(2))+' ≈ $'+Number(usd).toFixed(2)
export function productView(p,title,category,photos=[pic(p)],t=k=>k){
 const n=esc(title)
 return `<nav class="crumbs"><a href="/"><span data-t>Home</span></a><span>›</span><a href="/category/${p.category}/">${esc(category)}</a><span>›</span><span>${n}</span></nav>
 <div class="detail">
 <div class="gallery">
 <button class="mainPhoto" data-zoom="${esc(photos[0])}"><img src="${esc(photos[0])}" alt="${n}" referrerpolicy="no-referrer"></button>
 <div class="film" ${photos.length<2?'hidden':''}>
 <button data-move="-1" aria-label="${esc(t('Previous photo'))}">‹</button>
 <div class="thumbs">${photos.map((u,i)=>`<button data-thumb="${esc(u)}" aria-pressed="${i===0}"><img referrerpolicy="no-referrer" src="${esc(u)}" alt="${n} · ${i+1}"></button>`).join('')}</div>
 <button data-move="1" aria-label="${esc(t('Next photo'))}">›</button></div>
 </div>
 <div class="order">
 <div class="orderHead"><div class="orderInfo">
 <div class="sources"><span data-cat="${esc(p.category)}">${esc(category)}</span><span>Weidian</span></div>
 <h1>${n} <span> · #${p.id}</span></h1>
 <h2>${quotation(p.price,p.usd)}</h2><p class="quoteNote"><b class="quoteSource">FindSpreadsheet</b> · <span data-t>Reference price before shipping. Confirm the selected size, colour and total on LitBuy.</span></p>
 </div>${ticketMarkup}</div>
 <div class="buyStack">
 ${restricted(p)?'<button type="button" disabled class="blocked" data-t>Item unavailable</button>':`<a class="primary" href="${buy(p)}" rel="sponsored noopener" target="_blank">${cart}<span data-t>Buy on LitBuy</span></a>`}
 <a href="/how-to-buy/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3q-1 .4-1 2m0 2v2"/></svg><span data-t>How to buy</span></a>
 <button data-share>${shareIcon}<span data-t>Share</span></button>
 </div>
 <div class="extras"><button data-agent="${p.weidianId}" aria-haspopup="dialog" aria-expanded="false" aria-controls="platforms"><span data-t>Other buying agents</span> ▾</button>
 <button data-save="${p.id}" aria-label="${esc(t('Save'))}">${svg('heart')}<span data-t>Save</span></button>${switcher()}</div>
 <section class="styles"><strong hidden></strong> <output></output><div class="swatches"></div><div class="sizes" hidden><strong><span data-t>Size</span></strong><div></div></div><a ${restricted(p)?'hidden':''} rel="sponsored noopener" href="${buy(p)}" target="_blank"><span data-t>Confirm your selection on LitBuy.</span></a></section>
 <small>Weidian <span data-t>Product ID</span> · ${p.weidianId}</small>
 </div></div>`
}
