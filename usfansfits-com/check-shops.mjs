import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const {verified,excluded,paused}=read('shop-policy.json')
const inactive={...excluded,...paused},products=read('public/catalog.json'),map=read('worker/map.json')
const live=new Map(products.map(x=>[x.id,x.w]))
const allowed=new Set(['1696846451','1823310451','1789121139'])
assert.equal(Object.keys(excluded).length,97)
assert.equal(Object.keys(paused).length,3)
assert.equal(live.size,7985)
assert.equal(products.length,live.size)
assert.equal(products.length,new Set(live.values()).size)
const aliases=read('worker/aliases.json')
for(const [id,[canonical,path,w]] of Object.entries(aliases)){
 assert(!live.has(id)&&live.get(canonical)===w&&path.startsWith('/'))
}
assert.equal(Object.keys(map).length,live.size)
for(const [id,w] of live){
 assert(!Object.hasOwn(inactive,id)&&allowed.has(verified[w]),id)
 assert.equal(map[id][1],w)
}
const js=fs.readFileSync('public/hub.js','utf8')
for(const name of ['pieces','firstPageIds']){
 const ids=js.split("const "+name+"='")[1].split("'")[0].split(' ')
 assert.equal(new Set(ids).size,24)
 for(const id of ids)assert(live.has(id))
}
for(const [,ids] of Function(js.match(/^const styles=.*$/m)[0]+';return styles')())for(const id of ids)assert(live.has(id))
for(const x of read('lookbook.json'))assert.equal(live.get(x.id),x.weidian)
for(const w of Object.values(inactive))assert(!verified[w])
for(const f of ['visual','local-pictures']){
 const b=fs.readFileSync('public/'+f+'.bin')
 for(let j=0;j<b.length;j+=194)assert(live.has(String(b.readUInt16LE(j))))
}
for(const ids of Object.values(read('public/local-pictures.json')))for(const id of ids)assert(live.has(String(id)))
for(let i=0;i<256;i++)for(const [id,opt] of Object.entries(read('public/options/'+i+'.json'))){
 assert(live.has(id)&&live.get(id)===opt.w)
}
for(const f of ['inspection','qc'])for(const file of fs.readdirSync('public/'+f))assert(!Object.values(inactive).includes(file.split('-')[0]))
console.log('Only verified shops. 7985 detail pages, 7985 item IDs. 97 removed and 3 paused.')
