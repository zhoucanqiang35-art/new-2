// Raw listing prices and product-page prices are separate Findspreadsheet fields.
// Recalculate the static listing amounts before Astro renders any cards.
import fs from 'node:fs'
const file='public/catalog.json'
const input=fs.readFileSync(file,'utf8')
const rate=JSON.parse(fs.readFileSync('public/locale.js','utf8').match(/const rates=(\{[^\n]+\})/)[1]).CNY
if(!(rate>0))throw Error('Missing CNY conversion rate')
const records=JSON.parse(input), seen=new Set()
for(const row of records){
 if(seen.has(row.id)||!row.id||!row.path||![row.price,row.detailPrice].every(p=>Number.isFinite(p)&&p>0))throw Error('Invalid price record '+row.id)
 seen.add(row.id)
 row.usd=(row.price/rate).toFixed(2)
}
const output=JSON.stringify(records)
if(output!==input)fs.writeFileSync(file,output)
