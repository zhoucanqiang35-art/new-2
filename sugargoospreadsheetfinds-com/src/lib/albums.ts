import {readFileSync} from 'node:fs'
import items from '../../public/data/catalog.json'
const bytes=readFileSync('public/data/visual-index.bin')
const urls=JSON.parse(readFileSync('public/data/visual-photos.json','utf8'))
const groups=items.map(()=>new Set<string>())
urls.forEach((url:string,i:number)=>{
 const idx=bytes.readUInt16LE(i*194),p=items[idx]
 if(p.id==='5841')return
 groups[idx].add(!groups[idx].size&&p.image.startsWith('/covers/')?p.image:url)
})
export const albums=new Map(items.map((p,i)=>[p.weidianId,groups[i].size?[...groups[i]]:[p.image]]))
