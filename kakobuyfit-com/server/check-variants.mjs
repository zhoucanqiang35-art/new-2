import fs from 'node:fs'
import assert from 'node:assert/strict'
import {variantLabels} from '../public/variants.js'
const read=f=>JSON.parse(fs.readFileSync('public/'+f))
const terms=read('style-terms.json'),rows=read('catalog.json')
const options=Object.assign({},...Array.from({length:128},(_,i)=>read('options/'+i+'.json')))
const all=rows.flatMap(([id])=>options[id]||[]),values=all.flatMap(([k,v])=>v.map(x=>x[0]))
const unique=[...new Set(values)]
console.log(Object.keys(options).length,all.length,values.length,unique.length)
for(const [lang,v] of Object.entries(terms)){
 assert(v.length===terms.en.length)
 const variant=variantLabels(lang,lang==='en'?{}:read('lang/'+lang+'.json').ui,terms)
 for(const key of new Set(all.map(x=>x[0])))assert(variant.group(key))
 let count=0
 for(const raw of unique){
  const text=variant.text(raw)
  assert(text||!raw)
  assert.deepEqual(text.match(/\d+/g),raw.match(/\d+/g))
  if(text!==raw)count++
 }
 console.log(lang,count,variant.text('Black Hooded Straight-Leg Set'))
}
