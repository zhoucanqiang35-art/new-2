import fs from 'node:fs'
import assert from 'node:assert/strict'
const rows=JSON.parse(fs.readFileSync('src/data.json'))
const source=fs.readFileSync('public/prefs.js','utf8')
const codes=JSON.parse(source.match(/codes=(\[.*?\])/)[1])
const prices=JSON.parse(source.split('const baseCNY=')[1].split('\n')[0])
assert.equal(new Set(codes).size,22)
assert.equal(codes[0],'en')
for(const {id,t} of rows)assert(t.trim()&&Object.hasOwn(prices,id),id)
for(const code of codes.slice(1)){
 const {titles,ui}=JSON.parse(fs.readFileSync('public/lang/'+code+'.json'))
 for(const {id} of rows)assert(titles[id]?.trim()&&!titles[id].includes('�'),code+' '+id)
 for(const text of ['Home','Language','Currency','Picks','Product details','Shop by category','Buy on KakoBuy','Latest','Outfits','Shipping Calculator','Parcel Tracker','Link Converter'])assert(ui[text]?.trim(),code+' '+text)
}
console.log('Product names checked:',rows.length,'×',codes.length)
