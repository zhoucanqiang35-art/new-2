import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const archive=Buffer.concat(fs.readdirSync('assets').filter(f=>f.startsWith('part-')).sort().map(f=>fs.readFileSync('assets/'+f)))
if(createHash('sha256').update(archive).digest('hex')!=='c509dce0736432e02c0ad76982e0a5d0e04db6be0e5668acdbad270ed95f6076')throw Error('Catalog archive checksum mismatch')
execFileSync('tar',['-xzf','-'],{input:archive})
