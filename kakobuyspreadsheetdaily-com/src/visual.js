let index
function features(bitmap,fit='full'){
 const c=document.createElement('canvas');c.width=c.height=8
 const ctx=c.getContext('2d',{willReadFrequently:true})
 ctx.fillStyle='#fff';ctx.fillRect(0,0,8,8);const w=bitmap.width,h=bitmap.height
 if(fit==='contain'){
  const scale=8/Math.max(w,h)
  ctx.drawImage(bitmap,(8-w*scale)/2,(8-h*scale)/2,w*scale,h*scale)
 }else if(fit==='center'){
  ctx.drawImage(bitmap,w*.1,h*.1,w*.8,h*.8,0,0,8,8)
 }else ctx.drawImage(bitmap,0,0,8,8)
 const rgb=ctx.getImageData(0,0,8,8).data, f=[]
 for(let y=0;y<4;y++)for(let x=0;x<4;x++)for(let k=0;k<3;k++){
  const off=y*64+x*8+k;f.push(Math.round((rgb[off]+rgb[off+4]+rgb[off+32]+rgb[off+36])/4)>>3)
 }
 return f
}
async function load(items){
 let [base,meta,extra,more,originals]=await Promise.all(['visual-index.bin','visual-photos.json','extra-index.bin','extra-photos.json','originals.json'].map(async file=>{
 const res=await fetch('/data/'+file);if(!res.ok)throw Error('Index unavailable')
 return file.endsWith('bin')?new Uint8Array(await res.arrayBuffer()):res.json()
 }))
 if(meta.products!==items.length||base.length!==meta.photos.length*50||extra.length!==more.links.length*48)throw Error('Index mismatch')
 return {base,meta,extra,more,originals}
}
const fileName=u=>u.split('?')[0].split('/').pop()
function dist(f,t,n=0){
 let score=0
 for(let k=0;k<48;k++){const delta=f[k]-t[n+k];score+=delta*delta}
 return score
}
const src=u=>u.startsWith('/uploads/')?'https://findspreadsheet.com'+u:u
export async function match(file,items){
 let bitmap=await createImageBitmap(file)
 const f=features(bitmap),center=features(bitmap,'center'),contain=features(bitmap,'contain')
 const mirror=f.map((_,j)=>Math.floor(j/12)*12+9-3*Math.floor(j%12/3)+j%3).map(j=>f[j])
 bitmap.close()
 const similarity=(arr,offset=0)=>Math.min(dist(f,arr,offset),dist(mirror,arr,offset)+24,dist(center,arr,offset)+80,dist(contain,arr,offset)+40)
 if(!index)index=load(items).catch(e=>{index=null;throw e})
 const digest=globalThis.crypto?.subtle&&file.arrayBuffer?file.arrayBuffer().then(b=>crypto.subtle.digest('SHA-256',b)).then(b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('')).catch(()=>null):null
 const {base,meta,extra,more,originals}=await index
 const exact=originals[await digest]||[]
 let best=new Map(),name=file.name
 const add=(i,url,score)=>{
  if(!items[i])return
  if(score>=0&&name===fileName(url)&&name.length>=12&&score<640)score=-1
  if(!best.has(i)||best.get(i).score>score)best.set(i,{i,url:src(url),score})
 }
 for(let n=0;n<base.length;n+=50)add(base[n]+base[n+1]*256,meta.photos[n/50],similarity(base,n+2))
 more.links.forEach(([i,u],j)=>add(i,u,similarity(extra,j*48)))
 for(const [i,u] of more.unread||[])if(name===fileName(u)&&name.length>=16)add(i,u,0)
 for(const [k,v] of live) add(v.i,k,similarity(v.f))
 for(const [i,u] of exact)add(i,u,-100)
 const ranked=[...best.values()].sort((a,b)=>a.score-b.score)
 const related=more.extras.map(([u,v])=>({u,score:dist(f,v)})).sort((a,b)=>a.score-b.score)[0]
 return {hits:ranked.slice(0,48),related:!exact.length&&related&&related.score<=Math.min(120,ranked[0].score+3)?related.u:null}
}
const live=new Map()
export function rememberStyle(img,i){
 if(!img.naturalWidth||live.has(img.src))return
 try{live.set(img.src,{i,f:features(img)})}catch{}
}
