import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
const read=p=>readFileSync('dist/'+p,'utf8')
const data=p=>JSON.parse(read(p))
const items=data('data/list.json'),ids=new Set(items.map(x=>x.id))
assert.equal(ids.size,items.length)
const map=read('sitemap.xml')
const pages=new Set([...map.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]))
assert.equal(pages.size,items.length+7+Object.keys(JSON.parse(readFileSync('src/routes.json','utf8'))).length)
const preview=read('robots.txt').includes('Disallow: /')
const base='https://pikobuyspreadsheetfinds.com/'
for(const url of pages){
 assert(url.startsWith(base))
 const html=read(url.slice(base.length)+'index.html')
 assert(html.includes('<link rel="canonical" href="'+url+'">'),url)
 assert(html.includes('content="'+(preview?'noindex,nofollow':'index,follow')+'"'),url)
}
for(const x of items){
 const path='product/'+x.id+'/'
 assert(pages.has(base+path))
 const html=read(path+'index.html')
 const schema=Array.from(html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g),m=>JSON.parse(m[1]))
 const product=schema.find(o=>o['@type']==='Product')
 assert.equal(product.sku,x.id)
 assert.equal(product.offers.price,(x.price/7.26).toFixed(2))
 assert.equal(new URL(product.offers.url).searchParams.get('productUrl'),'https://weidian.com/item.html?itemID='+x.id)
 assert.equal(JSON.parse(html.match(/id="productData">(.*?)<\/script>/)[1]).item.path,x.path)
}
const photos=data('data/warehouse.json')
const visual=data('data/qc-visual.json')
for(const {id,photo} of visual)assert(ids.has(id)&&photos[id].includes(photo)&&existsSync('dist'+photo))
assert.equal(Object.values(photos).flat().length,visual.length)
assert.equal(data('data/legacy.json')[2865],'7854168601')
assert.equal(data('data/legacy.json')[2600],'7857789312')
console.log({preview,products:ids.size,sitemap:pages.size,qc:visual.length})
// Verify the searchable catalog, all local covers and warehouse originals together.
const {createHash}=await import('node:crypto')
const index=data('data/search-meta.json')
assert.equal(index.products,items.length)
const binary=readFileSync('dist/data/visual-index.bin')
assert.equal(binary.length,index.photos*50)
const covered=new Set()
for(let i=0;i<binary.length;i+=50){
 const k=binary.readUInt16LE(i)
 assert(k<items.length)
 covered.add(k)
}
assert.equal(covered.size,items.length)
const hashOf=file=>createHash('sha256').update(readFileSync('dist'+file)).digest('hex')
for(const {photo,id} of visual)assert.equal(index.exact[hashOf(photo)],id)
const covers=new Map()
for(const {thumb,id} of items)if(thumb){
 const key=hashOf(thumb)
 if(!covers.has(key))covers.set(key,new Set())
 covers.get(key).add(id)
}
for(const [key,group] of covers)if(group.size===1)assert(group.has(index.exact[key]))
const byId=new Map(items.map(x=>[x.id,x]))
for(const row of data('data/landing.json')){
 const product=byId.get(row.id)
 assert.equal(product.path,row.path)
 assert.equal(product.price,row.price)
}
for(const [name,link,icon] of JSON.parse(readFileSync('src/agents.json','utf8'))){
 assert(link.includes('IDHERE')&&existsSync('dist'+icon),name)
}
console.log({indexed:covered.size,photos:index.photos,covers:covers.size})
