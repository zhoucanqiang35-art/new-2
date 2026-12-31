import fs from 'node:fs'
import assert from 'node:assert/strict'
import {Worker} from 'node:worker_threads'
const data=name=>JSON.parse(fs.readFileSync('public/data/'+name+'.json'))
const all=data('catalog'),qc=data('qc-preview'),prices=data('prices'),index=fs.readFileSync('public/data/visual-index-v1.bin')
const ids=new Set(),pos=new Set()
assert.equal(all.length,7985)
for(const p of all){
 const cover=p.cached||p.image
 assert(/^\/(covers|backup|items|primary|versions|media|dept|featured)\//.test(cover),cover)
 if(cover.startsWith("/covers/"))assert.equal(cover,"/covers/"+p.id+".webp")
 assert(/^\d+$/.test(p.id)&&!ids.has(p.id));ids.add(p.id)
 assert(prices[p.id].at(-1).cny===p.price&&prices[p.id].at(-1).usd>0)
 for(const src of [p.cached||p.image,...p.refs,...(qc[p.id]?.images.map(i=>i.display)||[])])assert(src.startsWith('https://findspreadsheet.com/uploads/')||fs.existsSync('public'+src),src)
}
for(let i=0;i<index.length;i+=194)pos.add(index.readUInt16LE(i))
assert(pos.size===all.length&&Math.max(...pos)<all.length)
const worker=fs.readFileSync('public/visual-worker.js','utf8')
let out,fn
new Function('self','fetch',worker)({addEventListener:(s,f)=>fn=f,postMessage:m=>out=m},async()=>({ok:true,arrayBuffer:()=>Uint8Array.from(index).buffer}))
await fn({data:{pixels:index.subarray(2,194),id:1}})
assert(out.matches.includes(0)&&out.matches.length===24)
console.log(ids.size,pos.size,Object.keys(qc).length, 'OK')
