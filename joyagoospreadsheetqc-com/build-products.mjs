import {productLayout} from './src/offer.mjs'
import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8')
const template=read('dist/product/index.html')
const items=JSON.parse(read('public/data/items.json'))
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const shell=template.replace(/<h1>[\s\S]*?<\/h1>/,"").replace(/<section id="guide">[\s\S]*?<\/main>/,'</div></main>').replace('<section class="hero"','<section hidden class="hero"').replace('<section id="catalog">','<section hidden id="catalog">')
const parts=shell.split('<section id="productPage" hidden></section>')
if(parts.length!==2)throw Error('Product template missing')
const labels={all:'All finds',shoes:'Sneakers', 'hoodies-sweaters':'Hoodies & sweaters','t-shirts':'T-shirts',jackets:'Jackets','pants-shorts':'Pants & shorts',accessories:'Accessories',headwear:'Headwear',jersey:'Jerseys',electronics:'Electronics',ShortSets:'Short sets','other-stuff':'Other'}
const variants=JSON.parse(read('public/data/variants.json'))
const gallery=JSON.parse(read('public/data/gallery.json'))
const ids=new Set
for(const [index,x] of items.entries()){
 if(!/^\d{10}$/.test(x.id)||ids.has(x.id))throw Error('Invalid or duplicate ID')
 ids.add(x.id)
 const title=escape(x.name),price=(x.price/7.26).toFixed(2)
 const assets=gallery[x.id]||[]
 const photos=x.id==='7857789312'?assets:[...new Set([x.image,...assets.slice(x.image.startsWith('/')?1:0)])]
 const specs=JSON.stringify(variants[x.id]||{}).replaceAll('<','\\u003c')
 const record=JSON.stringify({...x,index}).replaceAll('<','\\u003c')
 const body=`<section id="productPage">${productLayout(x,title,labels[x.category],'$'+price,photos,escape)}</section><script type="application/json" id="productData">${record}</script><script type="application/json" id="itemSpecs">${specs}</script>`
 const dir='dist/product/'+x.id
 fs.mkdirSync(dir,{recursive:true})
 fs.writeFileSync(dir+'/index.html',parts[0].replace(/<title>.*?<\/title>/,()=>'<title>'+title+' | Joyagoo</title>')+body+parts[1])
}
console.log('Product pages:',ids.size)

fs.writeFileSync('dist/data/ids.json',JSON.stringify(Object.fromEntries(items.map(x=>[x.id,1]))))
