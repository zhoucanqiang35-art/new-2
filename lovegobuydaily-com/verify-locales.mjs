import {collection,localName,prepareNames,originalBrand} from './src/lib/brand-locale.js'
import {popular} from './src/lib/brands.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {catalog,categoryNames,selectProducts} from './src/lib/data.js'
import {languages,translateCopy} from './src/lib/locales.js'
import {translateProduct} from './src/lib/product-copy.js'
const slots=t=>t.match(/\[V\d+\]/g)?.sort()||[]
let count=0
for(const lang of Object.keys(languages)){
 const dictionary=lang==='en'?{}:JSON.parse(readFileSync('public/locales/'+lang+'.json'))
 if(lang!=='en'){
  prepareNames(dictionary,lang)
  for(const b of popular){
   const label=collection(b,lang,dictionary)
   assert(label!==b&&!label.includes('undefined'),lang+b)
   assert.equal(originalBrand(localName(b,lang)),b)
  }
  for(const k of ['Spreadsheet','Search','Fill & Buy','Buy on LoveGoBuy','Featured Products','Shop by brand','Page [V0] of [V1]','Search items, brands, categories…'])assert(dictionary[k]?.trim(),lang+' '+k)
  for(const [k,v] of Object.entries(dictionary))if(k.includes('[V'))assert.deepEqual(slots(k),slots(v),lang+' '+k)
 }
 const name=x=>translateProduct(x.name,lang,translateCopy(categoryNames[x.category],dictionary),dictionary,x.id)
 for(const x of catalog){
  const value=lang==='en'?x.name:dictionary.productTitles[x.id]
  assert(value?.trim()&&name(x)===value,lang+' '+x.id)
  if(lang!=='en')assert.notEqual(value,x.name,lang+' '+x.id)
  count++
 }
 const sample=catalog.find(x=>x.id==='7847735455')
 assert(selectProducts(catalog,{query:name(sample),localizedName:name}).includes(sample))
}
console.log(count,'product-language combinations passed')
