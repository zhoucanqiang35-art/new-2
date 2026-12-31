import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
const files=readFileSync('assets/SHA256SUMS','utf8').trim().split('\n').map((s,i)=>{
 const [sha,name]=s.split(/ +/)
 if(name!=='media-'+String(i).padStart(3,'0')+'.part'||createHash('sha256').update(readFileSync('assets/'+name)).digest('hex')!==sha)throw Error('Invalid asset '+i)
 return 'assets/'+name
})
execFileSync('bash',['-eo','pipefail','-c','cat "$@" | tar -xzf - -C public --no-same-owner','restore',...files],{stdio:'inherit'})
