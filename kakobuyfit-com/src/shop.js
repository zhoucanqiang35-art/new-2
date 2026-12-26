export const groups=[
['finds','Spreadsheet','Browse all categories on KakoBuy Fit, from clothing and footwear to bags, accessories and tech.'],
['bags','Bags','Compare backpacks, totes, crossbody bags and handbags.'],
['tops','Tops','Browse T-shirts, hoodies, knitwear, jerseys and jackets.'],
['shoes','Shoes','Check the size chart in centimeters. Compare the toe shape, outsole and heel with warehouse photos when available.'],
['hoodies-sweaters','Hoodies & sweaters','Measure a favorite hoodie flat from pit to pit. Check the body length separately for cropped and boxy cuts.'],
['t-shirts','T-shirts','Compare shoulder width and sleeve length. For wide tees, check where the hem ends against your jeans.'],
['jackets','Jackets','If you layer a hoodie underneath, compare the chest width with a jacket you already wear over that hoodie.'],
['pants-shorts','Pants & shorts','Check the rise and inseam together. A wide hem can stack over running shoes or drag under a low sole.'],
['ShortSets','Sets','Confirm whether the price covers both pieces. Check the size chart for the top and bottom separately.'],
['headwear','Hats','Check the inner circumference and closure type before choosing between a fitted cap and an adjustable style.'],
['accessories','Accessories','Check the measurements in the listing. For crossbody bags, compare strap length with a bag you already carry.'],
['jersey','Jerseys','Check the cut and print options. A slim match cut and a relaxed fan cut may have different chest measurements.'],
['electronics','Tech','Check plug type, compatibility and whether your shipping route accepts the battery before placing an order.'],
['other-stuff','Other finds','Open the listing to check what comes in the package and which options change the price.']]
export const pathFor=(c,p=1)=>'/'+c.toLowerCase()+'/'+(p>1?'page/'+p+'/':'')

export const sheetKeys=['bags','shoes','tops']
export const sheetNames={bags:'Bags',shoes:'Shoes',tops:'Tops'}
export function sheetGroup({id,c,t}){
 // Correct known source-category mismatches without modifying the shared catalog.
 if(id==='7690287811')return ''
 if(['7688622471','7673133241'].includes(id))return 'tops'
 if(c==='shoes')return 'shoes'
 if(['accessories','other-stuff'].includes(c)&&/\b(?:bags?|handbags?|backpacks?|rucksacks?|totes?|duffels?|duffles?|satchels?|purses?|clutches|clutch|crossbody|pouches|pouch|waistpacks?|daypacks?|briefcases?|knapsacks?|fanny pack|back pack|shoulder messenge)\b/i.test(t))return 'bags'
 if(['t-shirts','hoodies-sweaters','jackets','jersey'].includes(c)&&!(/\b(?:set|sets|trousers|pants|shorts|sweatpants|jeans|tracksuit|joggers)\b/i.test(t)))return 'tops'
 return ''
}
export function sheetRows(rows){
 const buckets=Object.fromEntries(sheetKeys.map(k=>[k,rows.filter(x=>sheetGroup(x)===k)]))
 return {...buckets,finds:rows}
}
export const catalogCategory=x=>x.id==='7690287811'?'headwear':x.c
