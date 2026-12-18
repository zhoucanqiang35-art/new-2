export const icons={heart:'<path d="M20.8 4.9a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 1 0-7.8 7.8l1 1L12 21l7.8-7.3 1-1a5.5 5.5 0 0 0 0-7.8Z"/>',bag:'<path d="m4 7-1 14h18L20 7Z M8 9V6a4 4 0 0 1 8 0v3"/>',compare:'<path d="M3 7h17l-4-4M21 17H4l4 4"/>'}
export const svg=k=>'<svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none">'+icons[k]+'</svg>';
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const pic=p=>p.local?'/photos/'+p.id+'.webp':p.image
export const buy=p=>'https://litbuy.com/product/weidian/'+p.weidianId
export const url=p=>p.static?'/product/'+p.id+'/':'/item/?id='+p.id
// LitBuy returned a purchasing restriction for this listing on 2026-12-18.
export const restricted=p=>p.weidianId==='7848176922'
export function card(p,img,showOptions=true,showBuy=true){
const a=url(p),n=esc(p.name),id=p.id;
return '<article class="card" data-id="'+id+'"><a class="photo" href="'+a+'"><img loading="lazy" src="'+esc(img||pic(p))+'" alt="'+n+'">'+(p.q?'<span class="badge">'+p.q+' QC</span>':'')+'</a><button class="like" data-save="'+id+'" aria-label="Save '+n+'">'+svg('heart')+'</button><a class="name" data-category="'+p.category+'" data-name="'+id+'" href="'+a+'">'+n+'</a><div class="money"><strong>$'+p.usd.toFixed(2)+'</strong><button aria-label="Compare" title="Compare" data-compare="'+id+'">'+svg('compare')+'</button>'+(restricted(p)?'<span class="bag blocked" data-t>Item unavailable</span>':!showBuy?'':'<a class="bag" aria-label="Buy on LitBuy" title="Buy on LitBuy" rel="sponsored noopener" target="_blank" href="'+buy(p)+'">'+svg('bag')+'<span data-t>Buy on LitBuy</span></a>')+'</div>'+(showOptions?options(p):'')+'</article>'
}

export function options(p){
 return '<div class="purchase-options"><a href="/how-to-buy/" data-t>How to buy</a><button type="button" data-agent="'+p.weidianId+'" aria-haspopup="dialog" aria-expanded="false" aria-controls="platforms" data-t>Other buying agents</button></div>'
}
