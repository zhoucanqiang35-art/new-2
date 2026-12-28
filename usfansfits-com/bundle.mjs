import "./check-shops.mjs"
import fs from 'node:fs'
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js',fs.readFileSync('worker/index.js','utf8').replace(/^import aliases.*$/m,()=> 'const aliases='+fs.readFileSync('worker/aliases.json','utf8')).replace(/^import source.*$/m,()=> 'const source='+fs.readFileSync('worker/map.json','utf8')))
// Preserve every option while keeping static data below the archive limit.
import {gzipSync,gunzipSync} from 'node:zlib'
const root='dist/client/'
const catalog=fs.readFileSync(root+'catalog.json')
fs.writeFileSync(root+'catalog.bin',gzipSync(catalog))
const titles=fs.readdirSync(root+'titles').filter(f=>f.endsWith('.json')).map(f=>[f.slice(0,-5),JSON.parse(fs.readFileSync(root+'titles/'+f))])
const records=new Map(JSON.parse(catalog).map((x,i)=>[x.id,{...x,titles:Object.fromEntries(titles.map(([l,a])=>[l,a[i]]))}]))
for(let i=0;i<256;i++){
 const base='dist/client/options/'+i
 const rows=JSON.parse(fs.readFileSync(base+'.json'))
 for(const [id,row] of Object.entries(rows)){
  row.item=records.get(id)
  if(row.item.w!==row.w)throw Error('Product mismatch '+id)
 }
 const raw=Buffer.from(JSON.stringify(rows))
 const packed=gzipSync(raw,{level:7})
 fs.writeFileSync(base+'.bin',packed)
 if(!gunzipSync(fs.readFileSync(base+'.bin')).equals(raw))throw Error('Invalid options shard '+i)
 fs.unlinkSync(base+'.json')
}
// Keep the JSON routes, store the translated titles only once in compressed form.
for(const [lang] of titles){
 const path=root+'titles/'+lang+'.json',raw=fs.readFileSync(path)
 fs.writeFileSync(path+'.bin',gzipSync(raw,{level:9}))
 if(!gunzipSync(fs.readFileSync(path+'.bin')).equals(raw))throw Error(lang)
 fs.unlinkSync(path)
}
