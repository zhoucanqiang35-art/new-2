import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const src=fs.readFileSync('src/app.js','utf8')
const links=vm.runInNewContext('('+src.slice(src.indexOf('function purchaseLinks('),src.indexOf('function platforms('))+')')
const catalog=JSON.parse(fs.readFileSync('public/catalog.json'))
let count=0
for(const item of catalog){
 const all=links(item)
 assert.equal(new Set(all.map(([k])=>k)).size,12)
 assert.equal(all.length,12)
 for(const [name,href] of all){
  const url=new URL(href)
  assert.equal(url.protocol,'https:')
  assert.equal(url.hostname.replace(/^www\./,''),name.toLowerCase()+'.com')
  const q=url.hash?new URLSearchParams(url.hash.split('?')[1]):url.searchParams
  const nested=q.get('productLink')||q.get('productUrl')||q.get('url')||q.get('originKeywordUrl')
  if(nested)assert.equal(decodeURIComponent(nested),'https://weidian.com/item.html?itemID='+item.id)
  if(!nested||name==='OopBuy')assert.equal(q.get('id')||url.pathname.split('/').pop(),item.id)
  count++
 }
}
console.log(count,'platform destinations verified')
