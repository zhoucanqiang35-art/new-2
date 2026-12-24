import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
const files=fs.readdirSync('archive').filter(f=>/^part-\d{3}$/.test(f)).sort()
const fd=fs.openSync('.media.tar','w'),hash=createHash('sha256')
for(const f of files){const data=fs.readFileSync('archive/'+f);hash.update(data);fs.writeFileSync(fd,data)}
fs.closeSync(fd)
if(hash.digest('hex')!=='22949b50572cde77d57a5e8bc5dfe7faf4c0ad8bf1dcc7f27a7eecd39d89a2ec')throw Error('Media checksum mismatch')
fs.mkdirSync('public',{recursive:true})
execFileSync('tar',['-xf','.media.tar','-C','public'])
fs.unlinkSync('.media.tar')
