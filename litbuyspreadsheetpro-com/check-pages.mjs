// Run after the Astro build. Reads only local files.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {buy,categoryPairs,slugs} from './public/config.js'
import {brands,brandText} from './public/brands.js'
import messages from './public/messages.js'
const read=p=>fs.readFileSync(p,'utf8')
const products=JSON.parse(read('public/products.json'))
const home=read('dist/index.html')
const rates=JSON.parse(read('public/rates.json'))
const locales=fs.readdirSync('public/lang').filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5))
assert.equal(locales.length,22)
assert.equal(Object.keys(rates).length,22)
for(const lang of locales){
  const langPack=JSON.parse(read('public/lang/'+lang+'.json'))
  assert(brandText[lang]?.length===2 && messages[lang]?.Privacy && langPack.history['All categories'],lang)
  for(const [code,rate] of Object.entries(rates)){
    assert(Number.isFinite(rate)&&rate>0)
    assert(new Intl.NumberFormat(lang,{style:'currency',currency:code}).format(rate))
  }
}
assert.equal(new Set(categoryPairs.map(([i])=>i)).size,12)
for(const [i,a,b] of categoryPairs){
  const route=slugs[i]||'shop'
  assert(home.includes('href="/'+route+'/"') && fs.existsSync('dist/'+route+'/index.html'),route)
  for(const n of [a,b])assert(fs.statSync('dist/p/'+n+'.webp').size>0)
  assert(i===-1||products.some(d=>d.c===i))
}
assert.equal(new Set(brands.map(b=>b.slug)).size,12)
for(const brand of brands){
  assert(products.some(brand.matches)&&home.includes('href="/shop/?brand='+brand.slug+'"'),brand.name)
}
for(const d of products){
  const html=read('dist/product/'+d.i+'/index.html')
  const target='https://litbuy.com/product/weidian/'+d.w
  assert.equal(buy(d.w),target)
  assert(html.includes('href="'+target+'"')&&html.includes('$'+(d.p/7.26).toFixed(2)),d.i)
}
console.log({products:products.length,locales:locales.length,currencies:Object.keys(rates).length,categories:categoryPairs.length,brands:brands.length})
