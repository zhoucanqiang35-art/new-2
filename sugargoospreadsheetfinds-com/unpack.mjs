import {execFileSync} from 'node:child_process'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
const chunks=readdirSync('assets').filter(f=>/^public\.\d+$/.test(f)).sort().map(f=>readFileSync('assets/'+f))
const data=Buffer.concat(chunks)
if(createHash('sha256').update(data).digest('hex')!=='b15f45b8ed64d6dbaee6c41e1fe630b9ebd87e3a64b6144b17aeba6ce2744881')throw Error('Invalid asset bundle')
execFileSync('tar',['-xzf','-'],{input:data})
