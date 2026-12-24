import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
const data = Buffer.concat(fs.readdirSync('assets').filter(f=>/^catalog-\d+$/.test(f)).sort().map(f=>fs.readFileSync('assets/'+f)))
if(createHash('sha256').update(data).digest('hex') !== 'f2c716df9b7faa822bd0c637065e420d4c7494414f8d31ff14d9eb03766992cb') throw Error('Incomplete catalog archive')
execFileSync('tar',['-xzf','-'],{input:data})
