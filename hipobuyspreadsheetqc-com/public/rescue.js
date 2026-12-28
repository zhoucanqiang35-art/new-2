// Only use alternative seller photos for the same listing. Never replace QC evidence.
const reserves=new Map()
const attempted=new WeakMap()
async function rescue(img){
 if(!(img instanceof HTMLImageElement)||!img.matches('article img,.bigpic img,#hits img,#sellerZoom img,.sellerphotos img,.thumbs img'))return
 const src=img.getAttribute('src')
 if(!src||/^\/(arch|ref|shared|photos)\//.test(src)&&!src.endsWith('.jpg')||img.closest('.bigpic,.thumbs')&&document.querySelector('#albumMode[aria-pressed=true]'))return
 const id=img.closest('article')?.querySelector('[data-title]')?.dataset.title||img.closest('a')?.getAttribute('href')?.match(/product\/(\d+)/)?.[1]||document.querySelector('#listing')?.dataset.id
 if(!id)return
 const seen=attempted.get(img)||new Set()
 attempted.set(img,seen);seen.add(src)
 const part=id.slice(-2)
 if(!reserves.has(part))reserves.set(part,fetch('/reserve/'+part+'.json').then(r=>r.json()).catch(()=>({})))
 const alt=(await reserves.get(part))[id]?.find(u=>!seen.has(u))
 if(img.getAttribute('src')!==src)return
 if(alt){img.src=alt;return}
 img.classList.add('image-unavailable')
}
document.addEventListener('error',e=>rescue(e.target),true)
for(const img of document.images)if(img.complete&&!img.naturalWidth)rescue(img)
