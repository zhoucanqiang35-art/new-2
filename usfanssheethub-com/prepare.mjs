import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const parts=fs.readFileSync('catalog.sha256','utf8').trim().split('\n')
if(parts.length!==47)throw Error('Missing catalog parts')
for(const line of parts){
 const [sha,name]=line.split('  ')
 if(!/^assets\/catalog\.tar\.gz\.\d\d$/.test(name)||createHash('sha256').update(fs.readFileSync(name)).digest('hex')!==sha)throw Error('Invalid part '+name)
}
execFileSync('bash',['-eo','pipefail','-c','cat assets/catalog.tar.gz.?? | tar xzf -'])
