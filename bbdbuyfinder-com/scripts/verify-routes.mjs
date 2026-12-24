import {readFileSync as read,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const worker=(await import('../dist/_worker.js')).default
const origin='https://bbdbuyfinder.com'
const db={prepare(){return{bind(){return this},async first(){return null},async all(){return {results:[]}}}}}
const get=(path,method='GET')=>worker.fetch(new Request(new URL(path,origin),{method}),{DB:db})
const products=JSON.parse(read('public/catalog.json','utf8'))
const xml=await (await get('/sitemap.xml')).text()
const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(v=>v[1].replaceAll('&amp;','&'))
assert.equal(urls.length,new Set(urls).size)
const skuIDs=new Set(products.map(x=>x.id))
let pages=0
for(const link of urls){
 const u=new URL(link)
 assert.equal(u.origin,origin)
 assert(!u.hash&&!u.search)
 const file='dist'+u.pathname+'index.html'
 let html
 if(existsSync(file))html=read(file,'utf8')
 else{
  const r=await get(u.pathname)
  assert.equal(r.status,200,link)
  html=await r.text()
 }
 assert(html.includes('G-NB09TV3YZ2')&&html.includes('msvalidate.01')&&!html.includes('noindex'))
 assert(html.includes('index,follow,max-image-preview:large'))
 assert(html.includes('rel="canonical" href="'+link+'"'),link)
 assert(html.includes('finder-')&&html.includes('.js" defer'))
 if(!u.pathname.startsWith('/product/'))continue
 const id=u.pathname.split('/')[2]
 assert(skuIDs.delete(id))
 const ld=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])
 assert(ld.name&&ld.image[0].startsWith('https://')&&ld.sku===id&&ld.url===link)
 assert(html.includes('https://www.bbdbuy.com/goods/WEIDIAN/'+id+'?from=search'))
 pages++
}
assert.equal(skuIDs.size,0)
assert.equal((await get('/product/9999999999999999/')).status,404)
assert.equal((await get('/product/7857789312')).status,301)
const head=await get('/product/7857789312/','HEAD')
assert.equal(head.status,200)
assert.equal((await head.text()).length,0)
assert.equal((await get('/api/prices?ids=999')).status,400)
assert.equal((await get('/api/qc?id=999')).status,404)
console.log('Validated',urls.length,'canonical URLs and',pages,'unique Product pages.')
