// Translate known garment descriptions only. Keep identifiers, measurements and seller names intact.
export function variantLabels(lang,ui,terms){
 const table=new Map()
 const put=(phrase,value)=>{if(value)for(const key of phrase.split('|'))table.set(key.toLowerCase(),value)}
 const words=terms[lang]||terms.en
 const label=key=>words[terms.en.indexOf(key)]||ui[key]||key
 terms.en.forEach((k,i)=>{if(k!=='Original')put(k,words[i])})
 for(const k of ['black','white','gray','red','blue','green','pink','navy','sky blue','yellow','orange','purple','short sleeve','shorts','long sleeve','one size','brown','beige','dark gray','shoes','light','dark','khaki','silver','army green','wine red','apricot color','gold','cream','black and white','One size fits all','Adult','Children','Adjustable','Size','Length','Style','Packaging','Pants','Hoodies','Jackets','T-shirts','Sweaters','Sweatshirts','Jeans','Tops','Shorts','Slides','Hats','Vests','Belts','Glasses','Socks','Underwear','Bracelets','Watches','Bags','Necklaces','Wallets','Sneakers','Headphones','Perfume','Denim','Jerseys','Polos'])put(k,ui[k])
 const aliases={
 'grey':'gray','dark grey':'dark gray','navy blue':'navy','apricot':'apricot color','colors|colour|colours|color scheme|color options|color classification':'Color',
 'models':'Model','styles':'Style','versions|edition':'Version','suit|sets|suits':'Set','straight-leg|straight legged':'Straight leg','jogger|jogger pants|jogging pants|sweatpants':'Joggers','trousers':'Pants','full-zip|full zipper|full-zipper':'Full zip','half-zip|half zipper':'Half zip','ankle-tightening|ankle-tight|elastic ankle':'Cuffed ankle',
 'hoodie':'Hoodies','sweater':'Sweaters','jacket':'Jackets','t shirt|t-shirt|tee':'T-shirts','short-sleeved|short sleeves|short-sleeve':'short sleeve','long sleeves|long-sleeved|long-sleeve':'long sleeve',
 'jersey':'Jerseys','vest':'Vests','polo':'Polos','bag':'Bags','necklace':'Necklaces','bracelet':'Bracelets','watch':'Watches','belt':'Belts','wallet':'Wallets','shoe':'shoes','sneaker':'Sneakers','hat|cap':'Hats',
 'labels|tag':'Label','pairs':'Pair',"men's|men’s|male":"Men","women's|women’s|female":"Women",'kid|kids|child':'Children','oversized|loose fit':'Loose','slim fit':'Slim','regular fit':'Regular',
 'embroidery':'Embroidered','print':'Printed','generations':'Generation','player’s edition|player version|player\'s edition':'Player edition','customized|custom-made':'Custom',
 'non-returnable and non-exchangeable|non-refundable and non-returnable|non-refundable and non-exchangeable|no returns or exchanges|no refunds or exchanges|not eligible for returns or exchanges':'No returns or exchanges',
 'for non-quality issues':'Except for quality issues','without the full set of packaging|without packaging':'Without',
 'with a|with the':'With','custom orders are|custom sizes are':'Custom','final and not eligible for returns or exchanges':'No returns or exchanges'
 }
 for(const [key,v] of Object.entries(aliases))put(key,label(v))
 put('without the full set of packaging',label('Without full packaging'))
 put('without packaging',label('Without')+' '+label('Packaging'))
 put('custom color scheme|custom color options',label('Custom')+' · '+label('Color'))
 put('white and gray|white and grey',label('white')+' / '+label('gray'))
 put('a white label',label('white')+' '+label('Label'))
 put('a red label',label('red')+' '+label('Label'))
 put('a yellow label',label('yellow')+' '+label('Label'))
 put('all come with original logo cord ends',label('Original logo')+' · '+label('Cord ends'))
 put('letter',''+label('Letters'));put('pieces',label('Piece'));put('golden',label('gold'));put('deep',label('dark'));put('ash',label('gray'));put('off-white',label('cream'))
 const pattern=new RegExp('\\b(?:'+[...table.keys()].sort((a,b)=>b.length-a.length).join('|')+')\\b','gi')
 const text=raw=>{
   if(lang==='en')return raw
   const result=raw.replace(/(\d+)(?:st|nd|rd|th) (?=generation)/gi,'$1 ').replace(pattern,m=>table.get(m.toLowerCase())||m)
   return lang==='zh'||lang==='ja'?result.replace(/([一-鿿ぁ-ヿ]) +(?=[一-鿿ぁ-ヿ])/g,'$1'):result
 }
 const group=raw=>label(/size/i.test(raw)?'Size':/length/i.test(raw)?'Length':/style/i.test(raw)?'Style':/colou?r|corol/i.test(raw)?'Color':/model/i.test(raw)?'Model':/version|edition/i.test(raw)?'Version':'Style')
 return {text,group,label}
}
