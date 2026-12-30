import {readFileSync as read,existsSync as exists} from 'node:fs'
import {catalog,buy,selectProducts,currencies,price} from './src/lib/data.js'
import {faqs} from './src/data/help.js'
import {languages} from './src/lib/locales.js'
import assert from 'node:assert/strict'
let ids=new Set(),miss=0,err=0
const bin=read('dist/data/visual-index-v1.bin')
for(let i=0;i<bin.length;i+=194)ids.add(bin.readUInt16LE(i))
assert.equal(ids.size,catalog.length)
for(let [i,p] of catalog.entries()){
assert(ids.has(i))
let h=read('dist/products/'+p.id+'/index.html','utf8')
assert(h.includes(buy(p.id).replace('&','&amp;'))||h.includes(buy(p.id)))
assert(h.includes(price(p.price)))
assert.equal(h.includes('noindex'),process.env.SITE_PREVIEW!=='0')
assert(h.includes('invite_code=HR595U'))
if(!p.image.startsWith('/')&&!p.fallback)miss++
}
for(let p of Object.values(JSON.parse(read('dist/data/qc-preview.json'))))for(let img of p.images)if(img.display.startsWith('/')&&!exists('dist'+img.display))err++
assert.equal(err,0)
assert.equal(selectProducts(catalog,{query:buy('7708809364')}).length,1)
console.log({products:ids.size,externalOnly:miss,photos:bin.length/194,faqs:faqs.reduce((s,r)=>s+r[2].length,0),languages:Object.keys(languages).length,currencies:currencies.length})
