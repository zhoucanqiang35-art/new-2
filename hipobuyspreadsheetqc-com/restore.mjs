import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
const chunks=JSON.parse(readFileSync('chunks.json','utf8'))
const buffers=Object.entries(chunks).map(([name,expected])=>{
 const data=readFileSync(name)
 const sha=createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex')
 if(sha!==expected)throw Error('Corrupt site data: '+name)
 return data
})
const result=spawnSync('tar',['-xzf','-','--no-same-owner'],{input:Buffer.concat(buffers),stdio:['pipe','inherit','inherit']})
if(result.status!==0)throw result.error||Error('Failed to restore site data')
