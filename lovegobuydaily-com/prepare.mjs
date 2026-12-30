import fs from 'node:fs'
// Share the full-size reference between thumbnail and lightbox for Pages.
for(const [small,big] of Object.entries(JSON.parse(fs.readFileSync('zoom-source.json')))){
 if(!/^\/history\/[\w.-]+\.(webp|jpg|jpeg|png)$/.test(small)||small.replace('/history/','/inspection-zoom/')!==big) throw Error(small)
 fs.copyFileSync('public'+big,'public'+small)
 fs.unlinkSync('public'+big)
}
fs.writeFileSync('src/data/zoom.json','{}')
