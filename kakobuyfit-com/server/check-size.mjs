import {sizing} from '../public/fit-size.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const read=f=>JSON.parse(fs.readFileSync(f))
const o=Object.assign({},...Array.from({length:128},(_,i)=>read('public/options/'+i+'.json')))
const counts={}
for(const {id,c} of read('src/data.json')){
 const g=o[id]||[]
 const rows=(g.find(([k])=>/^size$/i.test(k))||g.find(([k])=>/size/i.test(k)))?.[1]||[]
 const guide=sizing(c,rows.map(x=>x[0]))
 counts[guide.type]=(counts[guide.type]||0)+1
 for(const n of [0,2,4,26,42,50,74,90,250])for(const i of guide.match(n))assert(rows[i])
}
assert.deepEqual(sizing('shoes',['40','41','42']).match(26.5),[2])
assert.deepEqual(sizing('shoes',['40','41','42']).match(32),[])
assert.deepEqual(sizing('tops',['S','M','L']).match(4,1),[2])
assert.deepEqual(sizing('tops',['M 50-60kg','L 60-70kg']).match(60),[0,1])
assert.deepEqual(sizing('accessories',[]).match(2),[])
console.log(counts)
assert.deepEqual(sizing('shoes',['M3/W5 34-35','M4/W6 36-37']).match(37),[1])
assert.deepEqual(sizing('headwear',['M（56-58cm）']).match(57),[0])
assert.deepEqual(sizing('tops',['Size S fits 80–95 jin.','Size M fits 105–120 jin.']).match(55),[1])
assert.deepEqual(sizing('tops',['Adult M code','Adult L code']).match(4),[0])
