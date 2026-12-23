import fs from 'node:fs'
import z from 'node:zlib'
import assert from 'node:assert/strict'
const file='dist/client/items.bin'
const pack=JSON.parse(z.gunzipSync(fs.readFileSync(file)))
const routes=pack.agents
routes.Loongbuy='https://loongbuy.com/product-details?url=https%3A%2F%2Fweidian.com%2Fitem.html%3FitemID%3D{productId}'
routes.Lolobuy='https://www.lolobuy.com/productDetail/1783404849631986?url=https%3A%2F%2Fweidian.com%2Fitem.html%3FitemID%3D{productId}'
const kako='https://kakobuy.com/item/details?url=https%3A%2F%2Fweidian.com%2Fitem.html%3FitemID%3D{productId}'
function purchaseLinks(id){
 if(!/^\d{7,15}$/.test(id))throw Error('Invalid product number')
 return Object.fromEntries(Object.entries(purchasePatterns).map(([name,route])=>[name,route.replaceAll('{productId}',id)]))
}
const purchasePatterns={KakoBuy:kako,...routes}
assert.equal(Object.keys(purchasePatterns).length,17)
const items=JSON.parse(fs.readFileSync('dist/client/db.json'))
const embedded={Loongbuy:'url',Lolobuy:'url',KakoBuy:'url',Superbuy:'url',Pikobuy:'productUrl',Sugargoo:'productLink'}
const query={Joyagoo:'platform',Lovegobuy:'shop_type',Mulebuy:'shop_type',Ootdbuy:'channel',Orientdig:'shop_type',Ponybuy:'platform'}
const paths={Oopbuy:'/product/weidian/',Litbuy:'/product/weidian/',USFans:'/product/3/',Hoobuy:'/product/2/'}
for(const {id} of items){
 for(const [name,link] of Object.entries(purchaseLinks(id))){
  const u=new URL(link)
  assert.equal(u.protocol,'https:')
  assert.equal(u.hostname.replace(/^www\./,''),name.toLowerCase()+'.com')
  assert.ok(!link.includes('{')&&u.pathname!=='/register')
  const q=name==='Sugargoo'?new URLSearchParams(u.hash.split('?')[1]):u.searchParams
  if(embedded[name])assert.equal(q.get(embedded[name]),'https://weidian.com/item.html?itemID='+id)
  else if(query[name]){
   assert.equal(q.get(query[name]).toLowerCase(),'weidian')
   assert.equal(q.get(name==='Ponybuy'?'product_id':'id'),id)
  }else if(paths[name])assert.equal(u.pathname,paths[name]+id)
  else {assert.equal(name,'Eastmallbuy');assert.equal(u.pathname.split('&')[0],'/index/weidian/itemID='+id)}
 }
}
console.log(items.length*17,'links checked')
fs.writeFileSync('dist/client/routes.js','const purchasePatterns='+JSON.stringify(purchasePatterns)+'\n'+purchaseLinks.toString()+'\n')
