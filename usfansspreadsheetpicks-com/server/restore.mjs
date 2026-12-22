import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
const files=fs.readdirSync('bundle').filter(s=>/^data\.\d+$/.test(s)).sort()
const data=Buffer.concat(files.map(s=>fs.readFileSync('bundle/'+s)))
if(createHash('sha256').update(data).digest('hex')!==fs.readFileSync('bundle/checksum','utf8').trim())throw Error('Incomplete asset bundle')
execFileSync('tar',['-xzf','-'],{input:data})
