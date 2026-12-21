import {execFileSync} from 'node:child_process'
import {readFileSync,readdirSync} from 'node:fs'
const chunks=readdirSync('assets').sort().map(f=>readFileSync('assets/'+f))
execFileSync('tar',['-xzf','-'],{input:Buffer.concat(chunks)})
