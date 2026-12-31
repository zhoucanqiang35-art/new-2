export const tiles=[
 ['All','',''],['Shoes','shoes'],['Hoodies','hoodies-sweaters'],['Jackets','jackets'],['T-Shirts','t-shirts'],
 ['Polos','polos',/\bpolo(?:s| shirt| shirts| collar| t-shirts?)\b/i],['Sweaters','sweaters',/\b(sweaters?|cardigans?|pullovers?)\b/i],['Jeans','jeans',/\b(jeans|denim pants)\b/i],['Shorts','shorts',/\bshorts\b/i],['Vests','vests',/\bvests?\b/i],['Hats','headwear'],['Slides','slides',/\b(slides?|slippers?|flip[- ]flops?)\b/i],['Underwear','underwear',/\b(underwear|boxers?|briefs?|trunks)\b/i],['Socks','socks',/\bsocks?\b/i],
 ['Bags','bags',/\b(bags?|backpacks?|totes?|handbags?)\b/i],['Wallets','wallets',/\b(wallets?|card ?holders?|coin ?purses?)\b/i],['Belts','belts',/\bbelts?\b(?! bag)/i],['Glasses','glasses',/\b(glasses|sunglasses|eyewear|eyeglasses)\b/i],['Necklaces','necklaces',/\b(necklaces?|pendants?)\b/i],['Watches','watches',/\b(watch|watches)\b/i],['Perfume','perfume',/\b(perfumes?|parfum|fragrances?|cologne)\b/i],['Bracelets','bracelets',/\bbracelets?\b(?! watch)/i],['Jerseys','jersey'],['Tech','electronics'],['Headphones','headphones',/\b(headphones?|earbuds?|earphones?|airpods?|headsets?)\b/i],['Sets','ShortSets'],['Pants','pants-shorts'],['Outfits','outfits',/\b(outfits?|tracksuits?|matching sets?|top and shorts sets?|two.piece sets?)\b/i]
]
export const more=tiles.filter(([,key,pattern])=>pattern&&key!=='bags')
const rules=new Map(tiles.map(([,key,pattern])=>[key,pattern]))
export const matches=(item,key)=>!key||(rules.get(key)?.test(item.t)??(item.c===key))
