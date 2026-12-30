import tags from '../data/brands.json' with {type:'json'}
export const popular=['Nike','Air Jordan','Adidas','Louis Vuitton','Dior','Ralph Lauren','Gucci','Burberry']
export const brandSlug=name=>name.toLowerCase().replaceAll(' ','-')
export const brandPath=name=>'/brands/'+brandSlug(name)+'/'
export const hasBrand=(id,name)=>tags[id]?.includes(name)
