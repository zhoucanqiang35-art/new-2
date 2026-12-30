import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {unpack} from './src/lib/index-codec.js'
import {gzipSync} from 'node:zlib'
const root='public/data/'
function asset(name,bytes){
  const file=name+'-'+createHash('sha256').update(bytes).digest('hex').slice(0,16)+'.bin'
  for(const old of fs.readdirSync(root))if(old.startsWith(name+'-')&&old.endsWith('.bin')&&old!==file)fs.unlinkSync(root+old)
  if(!fs.existsSync(root+file))fs.writeFileSync(root+file,bytes)
  return '/data/'+file
}
function encode(src){
  if(src.length%194)throw Error('Invalid thumbnail index')
  const buf=Buffer.alloc(src.length*2)
  buf.writeUInt32LE(src.length/194)
  let bit=32
  function write(value,n){
    const i=bit>>>3, v=value<<(bit&7)
    buf[i]|=v
    buf[i+1]|=v>>>8
    bit+=n
  }
  const plane=new Uint8Array(64)
  for(let off=0;off<src.length;off+=194){
    write(src[off],8)
    write(src[off+1],8)
    for(const c of [1,0,2]){
      for(let p=0;p<64;p++){
        const i=off+2+p*3
        const pred=c===1?(p?src[i-2]:0):src[i+1]
        const d=(src[i+c]-pred)<<24>>24
        plane[p]=(d<<1)^(d>>7)
      }
      // Select Rice parameter per plane, with 7 reserved for raw bytes.
      let k=7,min=512
      for(let j=0;j<7;j++){
        let cost=64*(j+1)
        for(const z of plane)cost+=z>>j
        if(cost<min){min=cost;k=j}
      }
      write(k,3)
      for(const z of plane){
        if(k===7){write(z,8);continue}
        bit+=z>>k
        write(1,1)
        write(z&((1<<k)-1),k)
      }
    }
  }
  return buf.subarray(0,Math.ceil(bit/8))
}
const raw=fs.readFileSync(root+'visual-index-v1.bin')
const packed=encode(raw)
if(!raw.equals(Buffer.from(unpack(Uint8Array.from(packed).buffer))))throw Error('Index roundtrip failed')
const items=JSON.parse(fs.readFileSync(root+'catalog.json')).map(({refs,...p})=>p)
export const define={
 __DAILY_INDEX__:JSON.stringify(asset('daily-index',packed)),
 __DAILY_ITEMS__:JSON.stringify(asset('daily-items',gzipSync(JSON.stringify(items),{level:9}))),
 __DAILY_SKUS__:JSON.stringify(fs.readdirSync(root+'sku').map(n=>n.replace(/\.json$/,'')))
}
