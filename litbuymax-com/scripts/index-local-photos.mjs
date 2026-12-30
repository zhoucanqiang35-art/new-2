// Preserve known hashes and add all available product, variant and warehouse images.
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
const read=file=>JSON.parse(readFileSync('public/'+file+'.json'))
const matches=read('matches'),photos=read('photos'),items=read('products')
const chunks=new Map(),seen=new Set()
for(const d of items){
 const n=Number(d.w)%128
 if(!chunks.has(n))chunks.set(n,read('sku/'+n))
 const styles=chunks.get(n)[d.w]?.[1]||[]
 for(const path of new Set([d.img,...photos[d.i].flat(),...styles.map(row=>row[0])])){
  if(typeof path!=='string'||!path.startsWith('/')||path.includes('..')||!existsSync('public'+path))continue
  const digest=createHash('sha256').update(readFileSync('public'+path)).digest('hex')
  const ids=matches[digest]??=[]
  if(!ids.includes(d.i))ids.push(d.i)
  seen.add(digest)
 }
}
writeFileSync('public/matches.json',JSON.stringify(matches))
console.log(seen.size,'local image hashes,',Object.keys(matches).length,'total')
