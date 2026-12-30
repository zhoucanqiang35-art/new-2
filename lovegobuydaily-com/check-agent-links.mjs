import fs from 'node:fs'
import assert from 'node:assert/strict'
import {qcId} from './src/lib/qc-id.js'
const root='dist/client/'
const read=f=>fs.readFileSync(root+f,'utf8')
const script=fs.readdirSync(root).find(p=>/^part\d+\.js$/.test(p)&&read(p).includes('data-platform='))
const menu=JSON.parse(read(script).split('insertAdjacentHTML("beforebegin",')[1].split('.replaceAll("__WEIDIAN__"')[0]).replaceAll('&amp;','&')
const links=Array.from(menu.matchAll(/<a href="([^"]+)" data-platform="([^"]+)"/g),m=>m[1])
assert.equal(links.length,19)
let count=0
for(const {id} of JSON.parse(read('data/catalog.json'))){
 for(const template of [...links,'https://www.lovegobuy.com/product?id=__WEIDIAN__&shop_type=weidian']){
  const url=template.replaceAll('__WEIDIAN__',id)
  assert.equal(qcId(url),id,url)
  count++
 }
}
for(const bad of ['https://lovegobuy.com/product?id=7871788122&shop_type=taobao','https://example.com/?id=7871788122','https://www.lolobuy.com/productDetail/7673440908?url=https%3A%2F%2Fweidian.com%2Fitem.html%3FitemID%3D7871788122','https://weidian.com/item.html?itemID=7673440908&itemId=7871788122'])assert.equal(qcId(bad),'')
console.log('Confirmed round trips:',count)
