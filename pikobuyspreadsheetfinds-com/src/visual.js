var r=4,i=48,a=50;function l(e){let t=document.createElement(`canvas`);t.width=t.height=8;let n=t.getContext(`2d`,{willReadFrequently:!0});n.fillStyle=`#fff`,n.fillRect(0,0,8,8),n.drawImage(e,0,0,8,8);let a=n.getImageData(0,0,8,8).data,o=new Uint8Array(i);for(let e=0;e<r;e++)for(let t=0;t<r;t++){let n=(e*16+t*2)*4,i=(e*r+t)*3;for(let e=0;e<3;e++){let t=n+e;o[i+e]=Math.round((a[t]+a[t+4]+a[t+32]+a[t+36])/4)>>3}}return o}function u(e,t,n=0){let r=0;for(let a=0;a<i;a++){let i=e[a]-t[n+a];r+=i*i}return r}function d(e,t,n,r,i){let o=new Uint8Array(t),s=new DataView(t),c=new Map;function l(e,t,n){(!c.has(e)||t<c.get(e).score)&&c.set(e,{product:e,score:t,photo:n})}for(let i=0;i<t.byteLength;i+=a){let t=s.getUint16(i,!0);t<r.length&&l(t,u(e,o,i+2),n[i/a])}let d=new Map(r.flatMap((e,t)=>e.id?[[e.id,t]]:[]));for(let{id:t,photo:n,feature:r}of i){let i=d.get(t);i!==void 0&&l(i,u(e,r),n)}return[...c.values()].sort((e,t)=>e.score-t.score).slice(0,24)}

async function fingerprint(file){
 if(!globalThis.crypto?.subtle||file.size>12*1024*1024)return ''
 try{
  const data=file.arrayBuffer?await file.arrayBuffer():file
  const hash=await crypto.subtle.digest('SHA-256',data)
  return Array.from(new Uint8Array(hash),byte=>byte.toString(16).padStart(2,'0')).join('')
 }catch{return ''}
}
let indexes
async function loadIndexes(){
 const [binary,meta,qc]=await Promise.all([
  fetch('/data/visual-index.bin').then(r=>r.arrayBuffer()),
  fetch('/data/search-meta.json').then(r=>r.json()),
  fetch('/data/qc-visual.json').then(r=>r.json())
 ])
 if(binary.byteLength!==meta.photos*50)throw Error('Invalid image index')
 return {binary,meta,qc}
}
export async function match(file,items){
 const img=await createImageBitmap(file)
 let pixels
 try{pixels=l(img)}finally{img.close()}
 indexes??=loadIndexes().catch(error=>{indexes=null;throw error})
 const [{binary,meta,qc},hash]=await Promise.all([indexes,fingerprint(file)])
 if(meta.products!==items.length)throw Error('Catalog mismatch')
 const results=d(pixels,binary,[],items,qc).map(x=>items[x.product])
 const exact=hash&&items.find(x=>x.id===meta.exact[hash])
 return exact?[exact,...results.filter(x=>x!==exact)].slice(0,24):results
}
