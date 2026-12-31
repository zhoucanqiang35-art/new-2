import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
const parts=fs.readdirSync('packs').filter(x=>x.startsWith('data.')).sort()
const digest=createHash('sha256')
for(const p of parts) digest.update(fs.readFileSync('packs/'+p))
if(digest.digest('hex')!=='1cd9b1b9f1da56ea7d65ebbdfb7fc9d8b6edbe643f9f316d7206940299c5f008') throw Error('Catalog archive incomplete')
execFileSync('sh',['-c','cat packs/data.* | tar -xzf -'])
