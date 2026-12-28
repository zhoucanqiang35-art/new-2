import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const rows=JSON.parse(fs.readFileSync('public/catalog.json'))
const sources=JSON.parse(fs.readFileSync('history-sources.json'))
const seen=new Set(),out={}
for(const item of rows){
 const {id,refs,q,archive,cat}=item
 assert(!(refs&&q.length))
 const label=archive?'archive':refs?'reference':q.length?'warehouse':'missing'
 const stat=out[label]??={items:0,shoes:0,images:0,shoeImages:0}
 stat.items++
 const files=refs||q
 stat.images+=files.length
 if(cat==='shoes'){stat.shoes++;stat.shoeImages+=files.length}
 if(archive||refs)for(const path of files){
  const [original,hash]=sources[path]
  assert(original.includes('/'+id+'-')&&path.includes('/'+id+'-'))
  assert(!seen.has(hash))
  seen.add(hash)
  assert.equal(createHash('sha256').update(fs.readFileSync('public'+path)).digest('hex'),hash)
 }
 const html=fs.readFileSync('dist/product/'+id+'/index.html','utf8')
 assert(html.includes('https://hipobuy.com/product/weidian/'+id+'"'))
 if(archive||refs){
  assert(html.includes(archive?'Archived QC photos':'Inspection references'))
  for(const file of files)assert(html.includes(file)&&fs.existsSync('dist'+file))
 }
}
assert.equal(seen.size,Object.keys(sources).length)
console.log(out)
const shared=JSON.parse(fs.readFileSync('shared-sources.json'))
const added=rows.filter(x=>x.supp)
for(const x of added){
 assert(!x.refs&&!x.q.length)
 const page=fs.readFileSync('dist/product/'+x.id+'/index.html','utf8')
 assert(page.includes('No verified warehouse album')&&!page.includes('class="compare"'))
 for(const file of x.supp){
  assert(shared[file].ids.includes(x.id)&&page.includes(file))
  assert.equal(createHash('sha256').update(fs.readFileSync('dist'+file)).digest('hex'),shared[file].digest)
 }
}
console.log({supplementaryOnly:added.length,shoesSupplementaryOnly:added.filter(x=>x.cat==='shoes').length,uniqueSupplementary:Object.keys(shared).length})
