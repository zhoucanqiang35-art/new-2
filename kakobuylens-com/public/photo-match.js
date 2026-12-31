function descriptor(img,pad){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,64,64)
 const w=img.width,h=img.height,s=64/Math.max(w,h)
 ctx.imageSmoothingQuality='high'
 if(pad===1)ctx.drawImage(img,(64-s*w)/2,(64-s*h)/2,w*s,h*s)
 else if(pad===2)ctx.drawImage(img,w*.1,h*.1,w*.8,h*.8,0,0,64,64)
 else ctx.drawImage(img,0,0,64,64)
 const px=ctx.getImageData(0,0,64,64).data,vec=new Float32Array(112)
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){
 const j=(y*64+x)*4
 vec[(y>>3)*8+(x>>3)]+=(.299*px[j]+.587*px[j+1]+.114*px[j+2])/64
 for(let c=0;c<3;c++)vec[64+((y>>4)*4+(x>>4))*3+c]+=px[j+c]/256
 }
 return vec
}
// Each row has a 16-bit catalog position and 112 descriptor bytes.
export function checkIndex(bytes,count){
 if(!bytes.length||bytes.length%114)throw Error('Invalid image records')
 let previous=-1
 for(let pos=0;pos<bytes.length;pos+=114){
  const row=bytes[pos]+256*bytes[pos+1]
  if(row!==previous&&row!==previous+1)throw Error('Catalog order mismatch')
  previous=row
 }
 if(previous+1!==count)throw Error('Index incomplete')
}
let cache
export async function searchWithPicture(file,data,details=false){
 let samples
 if(typeof file!=="string"){
 let bitmap
 try{
  bitmap=await createImageBitmap(file,{resizeWidth:256,resizeQuality:'high'})
 }catch{
  const url=URL.createObjectURL(file)
  try{bitmap=new Image();bitmap.src=url;await bitmap.decode()}finally{URL.revokeObjectURL(url)}
 }
 if(!bitmap.width||!bitmap.height)throw Error('Photo decode failed')
 samples=[1,0,2].map(v=>descriptor(bitmap,v))
 bitmap.close?.()
 }
 if(!cache){
  for(let attempt=0;attempt<2;attempt++){
   try{
    const r=await fetch('/all-images.bin',{cache:attempt?'reload':'default'})
    if(!r.ok)throw Error('Image index unavailable')
    const bytes=new Uint8Array(await r.arrayBuffer())
    checkIndex(bytes,data.length)
    cache=bytes
    break
   }catch(error){if(attempt)throw error}
  }
 }
 const table=cache,scores=new Map()
 if(!samples){
  const row=data.findIndex(x=>x.id===file)
  samples=[]
  for(let i=0;i<table.length;i+=114)if(table[i]+256*table[i+1]===row){samples.push(table.subarray(i+2,i+114));break}
  if(!samples.length)throw Error("Unknown product")
 }
 for(let pos=0;pos<table.length;pos+=114){
 const row=table[pos]+256*table[pos+1]
 let best=scores.get(row)??Infinity
 for(let k=0;k<samples.length;k++){
 const v=samples[k];let sum=k*800
 for(let j=0;j<112&&sum<best;j++)sum+=(table[pos+2+j]-v[j])**2
 best=Math.min(best,sum)
 }
 scores.set(row,best)
 }
 if(scores.size!==data.length)throw Error('Index incomplete')
 return [...scores].sort((a,b)=>a[1]-b[1]).slice(0,48).map(([i,n])=>details?[data[i].id,Math.round(100*(1-Math.sqrt(n/112)/255))]:data[i].id)
}
