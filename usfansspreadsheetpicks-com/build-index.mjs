import fs from 'node:fs'
import sharp from 'sharp'
const read=f=>JSON.parse(fs.readFileSync(f)),save=(f,x)=>fs.writeFileSync(f,JSON.stringify(x))
const catalog=read('public/catalog.json'),gallery=read('src/gallery.json'),map=read('public/map.json'),manifest=read('public/image-index.json')
const extra='/image-index/appearing.json'
manifest.shards=manifest.shards.filter(s=>s.url!==extra)
const present=new Set(),byId=new Set(catalog.map(x=>x.id))
for(const s of manifest.shards){
 const path='public'+s.url,records=read(path)
 const rows=records.filter(([keys])=>keys.some(k=>byId.has(map[k])))
 if(rows.length!==records.length){save(path,rows);s.rows=rows.length}
 let changed=false
 for(const row of rows){
 const [ks,,u]=row
 if(/^\/media\/qc\/\d+-sync-\d+\.webp$/.test(u)){
  const next=await hash('public'+u)
  if(next!==row[1]){row[1]=next;changed=true}
 }
 for(const k of ks)present.add(map[k]+'|'+u)
 }
 if(changed)save(path,rows)
}
async function hash(file){
 const square=await sharp(file).rotate().resize(64,64,{fit:'contain',background:'#fff'}).flatten({background:'#fff'}).toColourspace('srgb').png().toBuffer()
 let values=[]
 for(const size of [8,4]){
 const data=await sharp(square).resize(size,size).removeAlpha().raw().toBuffer()
 for(let i=0;i<data.length;i+=3){
 const r=data[i],g=data[i+1],b=data[i+2]
 if(size===8)values.push(Math.round(.299*r+.587*g+.114*b))
 else values.push(r,g,b)
 }}
 return values.map(x=>'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'[x>>2]).join('')
}
const add=[]
for(const x of catalog){
 for(let u of new Set([x.i,...gallery[x.id],...x.q])){
 if(present.has(x.id+'|'+u))continue
 if(!u.startsWith('/'))throw Error('Unindexed remote image: '+x.id+' '+u)
 let key='finds-'+x.id;map[key]=x.id
 add.push([[key],await hash('public'+u),u])
 }}
save('public'+extra,add)
manifest.shards.push({url:extra,rows:add.length,local:true})
manifest.indexedImages=manifest.shards.reduce((s,v)=>s+v.rows,0)
manifest.products=manifest.coveredProducts=catalog.length
const stats=manifest.coverage
for(const [k,n] of Object.entries({catalog:catalog.length,qc:catalog.reduce((n,x)=>n+x.q.length,0),siteAdditions:add.length}))stats[k]={total:n,indexed:n}
manifest.supplementDate=new Date().toISOString().slice(0,10)
save('public/image-index.json',manifest);save('public/map.json',map)
console.log(manifest.indexedImages,manifest.coverage)
const {createHash}=await import('node:crypto')
const fingerprints={}
for(const s of manifest.shards)for(const [,,u] of read('public'+s.url)){
 if(u.startsWith('/')&&fs.existsSync('public'+u))
 fingerprints[u]=createHash('sha256').update(fs.readFileSync('public'+u)).digest('hex')
}
// The archive uses small previews. Their digests resolve to the full QC images.
fs.mkdirSync('public/media/shoe-previews',{recursive:true})
for(const item of catalog.filter(x=>x.qcState==='ready')){
 for(const u of item.q){
  const preview=u.replace('/media/qc/','/media/shoe-previews/')
  if(preview===u)throw Error('Unexpected QC path')
  const bytes=await sharp('public'+u).rotate().resize(480,480,{fit:'inside',withoutEnlargement:true}).webp({quality:78}).toBuffer()
  fs.writeFileSync('public'+preview,bytes)
  fingerprints['preview:'+u]=createHash('sha256').update(bytes).digest('hex')
 }
}
save('public/fingerprints.json',fingerprints)
console.log(Object.keys(fingerprints).length)
