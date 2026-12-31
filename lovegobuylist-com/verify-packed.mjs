import {packed} from './src/lib/packed.js'
import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
globalThis.fetch=async path=>new Response(readFileSync('dist'+path))
let count=0
for(const dir of ['specs','locales']){
 for(const file of readdirSync('public/'+dir)){
  if(!file.endsWith('.json'))continue
  const path='/'+dir+'/'+file.slice(0,-5)
  assert.deepEqual(await packed(path),JSON.parse(readFileSync('public'+path+'.json')))
  count++
 }
}
console.log('Verified localized and variant chunks:',count)
