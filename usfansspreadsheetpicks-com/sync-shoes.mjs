// Run from project root: node sync-shoes.mjs <private-response-directory> [download-directory]
// Input files are FindSpreadsheet qcradar-qc.php?item=<id> responses named by
// Weidian ID. Never publish the raw responses or expiring signed URLs.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import {isShoeListing} from './public/families.js'
const [source,media]=process.argv.slice(2)
if(!source||!fs.statSync(source).isDirectory())throw Error('Provide the private QC response directory')
const catalog=JSON.parse(fs.readFileSync('public/catalog.json'))
const stats={ready:0,photos:0,none:0,unverified:0,skipped:0}
for(const x of catalog.filter(isShoeListing)){
 x.qcState??=x.q.length?'ready':'unknown'
 const file=path.join(source,x.id)
 if(!fs.existsSync(file)){stats.skipped++;continue}
 let data
 try{data=JSON.parse(fs.readFileSync(file))}catch{stats.unverified++;continue}
 if(data.itemId!==x.id||data.platform!=='weidian'||!Array.isArray(data.images)){stats.unverified++;continue}
 if(data.status==='none'&&!data.degraded&&!data.counts?.mirrorPending&&!x.q.length){x.qcState='none';stats.none++;continue}
 if(data.status!=='ready'||data.degraded||data.counts?.mirrorPending||data.counts?.visible!==data.images.length||!data.images.length){stats.unverified++;continue}
 const files=[]
 for(const [i,m] of data.images.entries()){
  const url=new URL(m.display)
  if(url.protocol!=='https:'||(!url.hostname.endsWith('.r2.cloudflarestorage.com')&&url.hostname!=='findspreadsheet.com')||!url.pathname.includes('/weidian-'+x.id+'/'))throw Error('Unexpected photo source for '+x.id)
  let bytes
  if(media)bytes=fs.readFileSync(path.join(media,x.id+'-'+(i+1)+'.webp'))
  else {
   const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(30000)})
   if(!response.ok)throw Error('Photo unavailable for '+x.id+' ('+response.status+')')
   bytes=Buffer.from(await response.arrayBuffer())
  }
  const img=sharp(bytes,{failOn:'error'})
  if((await img.metadata()).format!=='webp')throw Error('Invalid QC image '+x.id)
  await img.stats()
  files.push({url:'/media/qc/'+x.id+'-sync-'+(i+1)+'.webp',bytes})
 }
 // Don't discard a previously complete set if the source temporarily returns fewer images.
 if(files.length<x.q.length){stats.unverified++;continue}
 for(const f of files)fs.writeFileSync('public'+f.url,f.bytes)
 x.q=files.map(f=>f.url)
 x.qcState='ready';stats.ready++;stats.photos+=files.length

}
fs.writeFileSync('public/catalog.json',JSON.stringify(catalog))
console.log(stats)
await import('./build-index.mjs')
