import {checkIndex} from '../public/photo-match.js'
import {gunzipSync} from 'node:zlib'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const json=p=>JSON.parse(fs.readFileSync(p)),d=json('src/data.json'),cat=json('public/catalog.json'),b=fs.readFileSync('public/all-images.bin')
const chunks=Array.from({length:128},(_,i)=>json('public/options/'+i+'.json'))
let n=0;const seen=new Set()
for(const [i,x] of d.entries()){
 assert.equal(cat[i][0],x.id)
 const spec=chunks[Number(x.id)%128][x.id]||[]
 const urls=new Set([x.i,...x.g,...x.q,...x.ref||[],...x.shared||[],...spec.flatMap(g=>g[1].map(v=>v[1]).filter(Boolean))])
 for(const u of urls){
 assert.equal(b.readUInt16LE(n),i);n+=114
 assert(u.startsWith('/')?fs.existsSync('public'+u):/^https:\/\/(si.geilicdn.com|findspreadsheet.com)\//.test(u))
 seen.add(u)
 }
 if(process.argv.includes('--pages')){
 const page=fs.existsSync('dist/client/html-'+x.id+'.bin')?gunzipSync(fs.readFileSync('dist/client/html-'+x.id+'.bin')).toString():fs.readFileSync('dist/client/product/'+x.id+'/index.html','utf8')
 for(const k of ['id="mainPic"','id="options"','id="currency"','id="language"','itemID%3D'+x.id,'id="copy"'])assert(page.includes(k))
 }
}
assert.equal(n,b.length)
checkIndex(b,d.length)
assert.throws(()=>checkIndex(b.subarray(1),d.length))
assert.throws(()=>checkIndex(b,d.length+1))
for(const f of fs.readdirSync('public/lang'))assert.equal(Object.keys(json('public/lang/'+f).titles).length,d.length)
console.log(d.length,seen.size,n/114)
