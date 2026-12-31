// Only retry the audited local cover. A gallery fallback can show a QC photo.
export function guardCovers(rows){
 const covers=new Set(rows.map(p=>p.cached||p.image))
 const offline=new Set()
 window.addEventListener('online',()=>{
  for(const img of offline){
   if(img.isConnected)img.src=img.dataset.cover+'?online=1'
  }
  offline.clear()
 })
 document.addEventListener('error',event=>{
  const img=event.target
  if(!(img instanceof HTMLImageElement)||!img.isConnected)return
  const src=img.getAttribute('src')
  const original=img.dataset.cover||src
  if(!covers.has(original))return
  img.dataset.cover=original
  if(!navigator.onLine){
   for(const item of offline)if(!item.isConnected)offline.delete(item)
   offline.add(img)
   return
  }
  if(src!==original)return
  setTimeout(()=>{
   if(img.isConnected&&img.getAttribute('src')===src)img.src=src+'?retry=1'
  },450)
 },true)
}
