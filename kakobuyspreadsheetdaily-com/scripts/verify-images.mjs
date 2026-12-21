import fs from 'node:fs'
import assert from 'node:assert/strict'
import {lessons,topics} from '../src/help.js'
const read=p=>JSON.parse(fs.readFileSync(p))
const items=read('public/catalog-data.json').items
const base=read('public/data/visual-photos.json').photos
const bytes=fs.readFileSync('public/data/visual-index.bin')
const more=read('public/data/extra-photos.json')
const specs=Object.assign({},...Array.from({length:10},(_,i)=>read('public/specs/'+i+'.json')))
const qc=read('public/data/warehouse.json'),local=read('src/local.json').images
const key=(i,u)=>i+' '+u.replace(/^https:\/\/findspreadsheet\.com/,'')
assert.equal(bytes.length,base.length*50)
assert.equal(fs.statSync('public/data/extra-index.bin').size,more.links.length*48)
const index=new Set([...base.map((u,j)=>key(bytes.readUInt16LE(j*50),u)),...more.links.map(([i,u])=>key(i,u))])
const expected=new Set(),unique=new Set()
for(const [i,x] of items.entries()){
 const spec=specs[x.id]||{}
 for(const u of [x.image,...x.gallery,...(spec.g||[]),...(spec.s||[]).map(v=>v[1]),local[x.path],...(qc[x.id]||[])].filter(Boolean)){
 expected.add(key(i,u));unique.add(key('',u))
 }
}
const missing=[...expected].filter(k=>!index.has(k))
for(const [file] of lessons)assert(more.extras.some(([u])=>u==='/guide/'+file))
console.log({records:items.length,pairs:expected.size,unique:unique.size,missing:missing.length,extras:more.extras.length,lessons:lessons.length,faq:topics.flatMap(t=>t.slice(2)).length})
assert.deepEqual(missing.slice(0,3),[])
import {createHash} from 'node:crypto'
const originals=read('dist/data/originals.json')
for(const [id,images] of Object.entries(qc))for(const u of images){
 const hash=createHash('sha256').update(fs.readFileSync('dist'+u)).digest('hex')
 assert(originals[hash]?.every(([i])=>items[i].id===id)&&originals[hash].length,u)
}
