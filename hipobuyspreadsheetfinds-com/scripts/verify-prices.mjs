// Check the built list, desktop and mobile prices, and Product metadata.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const rows=JSON.parse(fs.readFileSync('public/data/catalog.json','utf8'))
const cards=new Map()
const usd=n=>(Number(n)/7.26).toFixed(2)
for(const page of fs.readdirSync('dist/catalog')){
 const html=fs.readFileSync('dist/catalog/'+page+'/index.html','utf8')
 for(const [,id,cny,value] of html.matchAll(/href="\/product\/(\d+)\/" class="tile".*?data-price="([\d.]+)" class="price">\$([\d.]+)/gs)){
  assert(!cards.has(id),id)
  cards.set(id,[Number(cny),value])
 }
}
assert.equal(cards.size,rows.length)
for(const x of rows){
 const id=x.weidianId,detail=Number(x.detailPrice),listing=Number(x.price)
 assert(Number.isFinite(detail)&&detail>0&&Number.isFinite(listing)&&listing>0,id)
 assert.deepEqual(cards.get(id),[listing,usd(listing)],id)
 const html=fs.readFileSync('dist/product/'+id+'/index.html','utf8')
 const prices=Array.from(html.matchAll(/data-detail-price data-price="([\d.]+)">\$([\d.]+)</g),m=>[Number(m[1]),m[2]])
 assert.deepEqual(prices,[[detail,usd(detail)],[detail,usd(detail)]],id)
 assert.equal(html.includes('id="listQuote" hidden'),detail===listing,id)
 assert(html.includes('"price":"'+usd(detail)+'","priceCurrency":"USD"'),id)
}
console.log('Verified catalog and detail prices for',cards.size,'items')
