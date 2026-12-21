import {collections} from '../src/daily.js'
import fs from 'node:fs'
const read=f=>JSON.parse(fs.readFileSync(f))
const items=JSON.parse(fs.readFileSync(0,'utf8'))
const stats=collections(items,read('src/local.json'),read('public/data/warehouse.json'))
console.log(JSON.stringify([...new Set(['daily','week','fresh','budget'].flatMap(key=>stats[key].slice(0,12).map(i=>items[i].id)))]))
