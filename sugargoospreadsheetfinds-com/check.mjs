import fs from 'node:fs'
import assert from 'node:assert/strict'
import {itemFromInput} from './src/lib/search-query.mjs'
import {onRequestGet} from './functions/api/qc.js'
const data=file=>JSON.parse(fs.readFileSync('public/data/'+file+'.json'))
const items=data('catalog'),urls=data('visual-photos'),index=fs.readFileSync('public/data/visual-index.bin')
assert.equal(index.length,194*urls.length)
let found=new Set()
urls.forEach((url,i)=>{const row=index.readUInt16LE(i*194);assert.ok(items[row]);found.add(row);if(url.startsWith('/'))assert.ok(fs.existsSync('public'+url),url)})
assert.equal(found.size,items.length)
assert.equal(new Set(items.map(p=>p.weidianId)).size,items.length)
for(const p of items){
 const id=p.weidianId
 const href='https://www.sugargoo.com/products?productLink=https%253A%252F%252Fweidian.com%252Fitem.html%253FitemID%253D'+id+'%2526spider_token%253Dfdf6'
 const html=fs.readFileSync('dist/products/'+id+'/index.html','utf8')
 assert.ok(html.includes(href)&&html.includes('index,follow')&&!html.includes('noindex')&&html.includes('memberId=3914891758646228603'))
 assert.equal(itemFromInput(href),id)
}
const qc=id=>onRequestGet({request:new Request('https://example.org/api/qc?id='+id)})
assert.equal((await qc('abc')).status,400)
globalThis.fetch=async()=>Response.json({itemId:'7670775597',status:'ready',images:[{display:'/example.jpg'}]})
assert.deepEqual((await (await qc('7670775597')).json()).images,['https://findspreadsheet.com/example.jpg'])
assert.equal((await qc('7777777777')).status,503)
console.log(items.length,'items',urls.length,'image rows. Passed')
const langs=JSON.parse(fs.readFileSync('src/lib/languages.json'))
for(const code of Object.keys(langs).slice(1)){
 const d=JSON.parse(fs.readFileSync('dist/lang/'+code+'.json'))
 for(const key of ['Buy on Sugargoo','Other purchasing platforms','Product photos','Copy product link','Size','Style'])assert.ok(d[key],code+key)
}
const currencies=Object.keys(data("rates").rates)
for(const p of items){
 const h=fs.readFileSync('dist/products/'+p.weidianId+'/index.html','utf8')
 for(const k of ['language','currency','copyLink','heroPhoto','options','thumbs','qc'])assert.ok(h.includes('id="'+k+'"'))
 assert.equal(h.match(/data-choice=/g).length,currencies.length+Object.keys(langs).length)
 assert.ok(h.includes('data-price="'+p.price+'"'))
}
console.log('Verified selectors, prices and translations')
import {featuredOrder} from './src/lib/featured-order.mjs'
const keys=JSON.parse(fs.readFileSync('src/lib/agents.json')).filter(a=>a.key!=='sugargoo').map(a=>a.key)
for(const key of keys){
 const img=fs.readFileSync('dist/agents/'+key+'.webp')
 assert.equal(img.subarray(8,12).toString(),'WEBP')
}
const order=featuredOrder(items),first=order.slice(0,30)
assert.equal(order.length,items.length)
assert.equal(new Set(order).size,items.length)
assert.equal(first.filter(p=>p.category==='hoodies-sweaters').length,12)
assert.equal(first.filter(p=>p.category==='shoes').length,12)
for(const p of items){
 const html=fs.readFileSync('dist/products/'+p.weidianId+'/index.html','utf8')
 assert.equal((html.match(/src="\/agents\//g)||[]).length,keys.length)
}
console.log('Logos:',keys.length,'First page:',first.slice(0,6).map(p=>p.name))
assert.equal(new Set(first.filter(p=>!['shoes','hoodies-sweaters'].includes(p.category)).map(p=>p.category)).size,6)
const home13=fs.readFileSync('dist/index.html','utf8')
const guide13=JSON.parse(fs.readFileSync('src/lib/home-guide.json'))
const picks13=[...home13.matchAll(/class="pick" href="\/products\/(\d+)\//g)].map(m=>items.find(p=>p.weidianId===m[1]))
assert.equal(picks13.length,24)
assert.equal(picks13.filter(p=>/Hoodie/i.test(p.name)).length,12)
assert.equal(picks13.filter(p=>/Sneakers|Running Shoes/i.test(p.name)).length,12)
assert.equal((home13.match(/<details name="faq"/g)||[]).length,20)
assert.ok(!home13.includes('id="warehouse"')&&!home13.includes('href="#warehouse"')&&!home13.includes('<dialog'))
assert.equal(home13.split('href="/?filter=qc#catalog"').length-1,3)
assert.ok(home13.includes('Warehouse and QC'))
for(const [id,record] of Object.entries(data("qc-featured"))){
 const detail=fs.readFileSync('dist/products/'+id+'/index.html','utf8')
 assert.ok(detail.includes('id="qc"')&&home13.includes(id))
 for(const image of record.images)assert.ok(detail.includes(image.url)&&fs.existsSync('dist'+image.url))
}
for(const code of Object.keys(langs).slice(1)){
 const dict=JSON.parse(fs.readFileSync('dist/lang/'+code+'.json'))
 for(const key of [...guide13.copy,...guide13.groups.flatMap(g=>g.list.flat())])assert.ok(dict[key]&&!/rizzitgo/i.test(dict[key]),code+' '+key)
}
console.log('Home: 24 featured products, 20 FAQ, QC filters and detail photos and 22 locales checked.')

// Every product name must be available in all locales, including pages rendered without a second fetch.
let titleCount=0
for(const code of Object.keys(langs).slice(1)){
 const titles=JSON.parse(fs.readFileSync('dist/names/'+code+'.json'))
 const variants=JSON.parse(fs.readFileSync('dist/variants/'+code+'.json'))
 const ui=JSON.parse(fs.readFileSync('dist/lang/'+code+'.json'))
 assert.equal(Object.keys(titles).length,items.length)
 for(const p of items){
  const text=titles[p.weidianId]
  assert.ok(text?.trim() && text.toLowerCase()!==p.name.toLowerCase(),code+' '+p.weidianId)
  titleCount++
 }
 assert.ok(titles['7857789312'].includes(ui['Hooded Jacket']))
 for(const key of ['Grid view','Table view','Close','All products','Previous photo','Next photo','Size','Style','Weidian link copied.','Show more matches','Search','Default','Newest'])assert.ok(ui[key]?.trim(),code+key)
 for(const color of ['Black','Blue','Grey','Orange','Green'])assert.equal(variants[color],ui[color])
}
console.log(titleCount,'localized titles verified')

const categoryPhotos=JSON.parse(fs.readFileSync('src/lib/category-photos.json'))
assert.deepEqual(new Set(Object.keys(categoryPhotos)),new Set(['',...items.map(p=>p.category)]))
assert.equal(home13.match(/data-cover-id=/g).length,24)
for(const [category,ids] of Object.entries(categoryPhotos)){
 assert.equal(new Set(ids).size,2)
 for(const id of ids){
  const p=items.find(p=>p.id===id)
  assert.ok(p&&(!category||category===p.category))
  assert.ok(home13.includes('src="'+p.image+'" data-cover-id="'+p.weidianId+'"'))
  assert.ok(fs.statSync('dist'+p.image).size>500)
 }
}
console.log('12 category tiles matched to 24 local product photos')
const categoryCSS=fs.readFileSync('src/directory.css','utf8')
assert.match(categoryCSS,/\.picture>img\{[^}]*object-fit:contain/)
assert.doesNotMatch(fs.readFileSync('src/platform.css','utf8'),/#collections[^{}]*img\s*\{/)
const coverSet=new Set(Object.values(categoryPhotos).flat())
for(const p of picks13){
 assert.ok(!coverSet.has(p.id))
 coverSet.add(p.id)
}
assert.equal(coverSet.size,48)
for(const id of coverSet){
 const p=items.find(item=>item.id===id)
 const html=fs.readFileSync('dist/products/'+p.weidianId+'/index.html','utf8')
 assert.ok(html.includes('src="'+p.image+'"'),id)
 assert.ok(fs.existsSync('dist'+p.image))
}
console.log('48 different category and featured products verified against detail pages')
for(const path of ['index.html','image-search/index.html','products/7857789312/index.html']){
 const html=fs.readFileSync('dist/'+path,'utf8')
 assert.ok(html.includes('<html lang="en">')&&html.includes('<span>EN</span>'))
}
assert.ok(home13.includes('Graphic Hoodie and Jacket Collection'))
console.log('English defaults verified for all page templates')
assert.doesNotMatch(home13, /id="result"[^>]*><a /)

import {agentTargets} from './src/lib/purchase-links.js'
import {parsePrice} from './functions/api/price.js'
const agents23=JSON.parse(fs.readFileSync('src/lib/agents.json')).filter(a=>a.key!=='sugargoo')
const categories23=new Map(items.map(p=>[p.weidianId,p.category]))
const sitemap=new Set([...fs.readFileSync('dist/sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]))
const base='https://sugargoospreadsheetfinds.com'
for(const path of ['/','/how-to-buy/','/image-search/'])assert(sitemap.has(base+path))
assert.equal(sitemap.size,items.length+3)
for(const {weidianId:id,category} of items){
 assert(sitemap.has(base+'/products/'+id+'/'))
 const html=fs.readFileSync('dist/products/'+id+'/index.html','utf8')
 const links=new Set([...html.matchAll(/href="([^"]+)"/g)].map(m=>m[1].replaceAll('&amp;','&')))
 for(const agent of agents23){
  const url=agentTargets(agent.href,id).product
  assert(url.startsWith('https://')&&url.includes(id)&&links.has(url),url)
 }
 const rec=new Set([...html.matchAll(/class="pick" href="\/products\/(\d+)\//g)].map(m=>m[1]))
 assert.equal(rec.size,6)
 for(const key of rec)assert(key!==id&&categories23.get(key)===category)
}
const testButton='<button data-cart-add data-cart-id="11" data-cart-price="126" data-cart-weidian="123456">'
assert.equal(parsePrice(testButton,'123456',{id:'11'}),126)
assert.throws(()=>parsePrice(testButton,'123457',{id:'11'}))
assert.throws(()=>parsePrice(testButton,'123456',{id:'12'}))
console.log('Sitemap',sitemap.size,'Other agent links',items.length*agents23.length,'Related products',items.length*6)
