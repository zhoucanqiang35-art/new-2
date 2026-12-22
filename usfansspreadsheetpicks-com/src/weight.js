// Single-item packed examples. Do not infer a measured weight from a size or a price.
export function packedRange(x) {
 const t=x.t.toLowerCase()
 if(/\b(set|suit|bundle|pack|keychain|case|lace|socks?|slippers?|heels?|loafers?)\b/.test(t))return ''
 if(x.c==='shoes'){
  if(/boots?\b/.test(t))return '1600–2500'
  if(/slides?|sandals?/.test(t))return '600–1200'
  if(/sneaker|runner|running|trainer|air force|air jordan|gel nyc|dunk|aj1|basketball shoes/.test(t))return '1000–1800'
 }
 if(x.c==='pants-shorts'&&!/shorts?/.test(t)&&/jeans|trousers|pants/.test(t))return '700–1100'
 if(x.c==='jackets'&&/puffer|down jacket|winter coat/.test(t))return '1200–2500'
 if(x.c==='jackets'&&/lightweight|windbreaker/.test(t))return '650–1100'
 if(x.c==='hoodies-sweaters'&&/hoodie|sweatshirt/.test(t))return '800–1250'
 if(x.c==='t-shirts'&&/t[ -]?shirt|tee\b/.test(t))return '300–500'
 return ''
}
