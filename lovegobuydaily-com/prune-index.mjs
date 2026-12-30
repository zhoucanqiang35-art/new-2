import fs from 'node:fs'
for(const dir of ['dist','dist/client']){
 if(fs.existsSync(dir+'/data/visual-index-v1.bin')){
   if(!fs.readdirSync(dir+'/data').some(f=>f.startsWith('daily-index-')))throw Error('Missing packed index')
   fs.unlinkSync(dir+'/data/visual-index-v1.bin')
 }
}

// Keep the private preview under its unpacked limit without dropping any images.
// Eager is the default. Numeric dimensions and simple tokens need no quotes.
if(process.env.SITE_PREVIEW!=='0'){
 const root='dist/client/products/'
 for(const id of fs.readdirSync(root)){
  const path=root+id+'/index.html'
  const html=fs.readFileSync(path,'utf8')
  const compact=html.replace(/<img\s[^>]+>/g,tag=>tag.replace(' loading="eager"','').replace(/ (width|height|loading|decoding)="(\d+|async|lazy)"(?=\s|>)/g,' $1=$2'))
  if(compact!==html)fs.writeFileSync(path,compact)
 }
}
