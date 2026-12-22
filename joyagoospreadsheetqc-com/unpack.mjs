import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
const parts=fs.readdirSync('assets').filter(x=>/^jqpart-\d{3}$/.test(x)).sort()
const data=Buffer.concat(parts.map(x=>fs.readFileSync('assets/'+x)))
if(createHash('sha256').update(data).digest('hex')!=='d1995bd633ef617649fe093d8ec4b4d7b447163eb8580811ab6d2f7f135832ec')throw Error('Asset archive checksum mismatch')
execFileSync('tar',['-xzf','-'],{input:data})
