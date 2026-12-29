import {readFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
const chunks=readFileSync('assets/SHA256SUMS','utf8').trim().split('\n').map((line,i)=>{
 const [hash,file]=line.split(/ +/)
 if(file!=='media-'+String(i).padStart(3,'0')+'.part') throw Error('Unexpected media sequence')
 const data=readFileSync('assets/'+file)
 if(createHash('sha256').update(data).digest('hex')!==hash) throw Error('Check media '+file)
 return data
})
mkdirSync('public',{recursive:true})
const res=spawnSync('tar',['-xzf','-','-C','public','--no-same-owner'],{input:Buffer.concat(chunks),stdio:['pipe','inherit','inherit']})
if(res.status!==0) throw res.error||Error('Media extraction failed')
