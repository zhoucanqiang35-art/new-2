import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const parts=fs.readdirSync('assets').filter(p=>/^catalog\.tar\.gz\.\d\d$/.test(p)).sort()
if(parts.length!==48)throw Error('Missing catalog part')
const archive=Buffer.concat(parts.map(p=>fs.readFileSync('assets/'+p)))
if(createHash('sha256').update(archive).digest('hex')!==fs.readFileSync('catalog.sha256','utf8').trim())throw Error('Catalog checksum mismatch')
execFileSync('tar',['-xzf','-'],{input:archive})
