// Keep the seller gallery intact unless fewer than two original images work.
export function watchGallery(){
 const film=document.querySelector('.film'),strip=film.querySelector('.thumbs')
 const grid=document.querySelector('.swatches'),main=document.querySelector('.mainPhoto img')
 const originals=[...strip.children]
 function update(){
  const usable=originals.filter(b=>!b.hidden)
  if(usable.length>1)return
  film.dataset.linked=''
  const seen=new Set(usable.map(b=>b.dataset.thumb))
  const extra=[]
  for(const source of grid.children){
   const url=source.dataset.thumb
   if(!url||seen.has(url))continue
   seen.add(url)
   const tile=source.cloneNode(true)
   tile.dataset.fallback='true'
   tile.setAttribute('aria-pressed',String(main.getAttribute('src')===url))
   extra.push(tile)
  }
  strip.querySelectorAll('[data-fallback]').forEach(b=>b.remove())
  strip.append(...extra)
  film.hidden=seen.size<2
  if(main.complete&&!main.naturalWidth){
   const loaded=[...strip.children].find(b=>!b.hidden&&b.firstElementChild.naturalWidth)
   loaded?.click()
  }
 }
 const observer=new MutationObserver(update)
 for(const b of originals){
  const img=b.firstElementChild
  if(img.complete&&!img.naturalWidth)b.hidden=true
  observer.observe(b,{attributes:true,attributeFilter:['hidden']})
 }
 observer.observe(grid,{childList:true,subtree:true,attributes:true,attributeFilter:['data-thumb']})
 strip.addEventListener('load',e=>{
  if(main.complete&&!main.naturalWidth)e.target.parentElement.click()
 },true)
 update()
}
