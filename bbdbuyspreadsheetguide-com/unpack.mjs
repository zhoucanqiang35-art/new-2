import { readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
function extract(files, digest) {
  const input=Buffer.concat(files.map(file=>readFileSync('assets/'+file)))
  if(createHash('sha256').update(input).digest('hex')!==digest) throw Error('Incomplete archive: '+files[0])
  execFileSync('tar',['-xzf','-'],{input})
}
extract(readdirSync('assets').filter(f=>f.startsWith('media.tar.gz.part-')).sort(),'20bfa553ddbf0d3ae2101df2b3fa6b640cbe5fadc59e3d9c86b99780a05fc95a')
extract(['categories.tar.gz'],'76c979b80fab01f56e7535eb3a009eaa038c59ba51b2b5223ae78a884854f527')
extract(['locale.tar.gz'],'2a19d13d163d3437a7d210cc459169b706168e46e847251fdce143fa112cda4f')
