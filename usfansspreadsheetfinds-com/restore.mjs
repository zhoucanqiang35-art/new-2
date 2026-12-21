import {readFileSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const data=Buffer.concat(readdirSync('bundle').filter(n=>/^assets\.\d+$/.test(n)).sort().map(n=>readFileSync('bundle/'+n)))
if(createHash('sha256').update(data).digest('hex')!=='4916f933387729b0988d3a25b6bbd4f437da92d2cc05086346aa1d65662153ac') throw Error('Asset archive mismatch')
execFileSync('tar',['-xzf','-'],{input:data})
