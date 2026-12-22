import assert from 'node:assert/strict'
import {makePrices} from '../server/live.js'
import catalog from '../public/data/catalog.json' with {type:'json'}
import pages from '../server/pages.json' with {type:'json'}
const index=Object.fromEntries(catalog.map(x=>[x.weidianId,[x.id,x.sourcePath,pages[x.weidianId]]]))
assert.equal(Object.keys(index).length,8087)
assert(Object.values(index).every(([id,path,p])=>/^\d+$/.test(id)&&/^\/[\w/-]+\.html$/.test(path)&&p>=1&&p<=149))
let list=138,detail=188,failed=false,wrong=false
const id='7872202082'
const fake=async url=>{
 const amount=url.includes('/AllProducts/')?list:detail
 return failed?new Response('',{status:503}):new Response('<div class="product-price">'+amount+'</div><button data-cart-id="8648" data-cart-price="'+amount+'" data-cart-weidian="'+(wrong?'1234567890':id)+'"></button>')
}
const api=makePrices(index,fake)
const req=()=>new Request('https://example.org/api/prices?ids='+id+'&detail='+id)
const verify=async()=>{
 const {listing,details}=await (await api(req())).json()
 assert.equal(listing[id][0],list);assert.equal(details[id][0],detail)
}
await verify()
list=160;detail=168
await verify()
wrong=true
assert.equal((await api(req())).status,503)
failed=true
assert.equal((await api(req())).status,503)
assert.equal((await api(new Request('https://example.org/api/prices?ids=1234567'))).status,400)
console.log('Passed coverage, updates, ID mismatch, invalid IDs, and outage checks')
