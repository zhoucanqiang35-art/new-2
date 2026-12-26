export const outfits = [
  {slug:'cherry-red',name:'Cherry Red',image:'/brand/red.webp',ids:['7869634108','7869172019','7848410801']},
  {slug:'off-duty-blues',name:'Off-duty Blues',image:'/brand/blue.webp',ids:['7321418559','7869172019','7848421845']},
  {slug:'neutral-layers',name:'Neutral Layers',image:'/brand/sand.webp',ids:['7866623967','7872176344','7846963535']},
  {"name":"Courtside","slug":"courtside","image":"/brand/courtside.webp","ids":["7849759365","7869184121","7872726038","7846963535"]},
  {"name":"City Fog","slug":"city-fog","image":"/brand/city-fog.webp","ids":["7852860504","7872176344","7848410801"]},
  {"name":"Alpine Navy","slug":"alpine-navy","image":"/brand/alpine-navy.webp","ids":["7857726492","7869172019","7848421845"]},
  {"name":"Golden Hour","slug":"golden-hour","image":"/brand/golden-hour.webp","ids":["7869977660","7869184121","7846963535"]},
  {"name":"Coastal Linen","slug":"coastal-linen","image":"/brand/coastal-linen.webp","ids":["7871790114","7857145130","7870356119"]}
]
export const outfitIds = new Set(outfits.flatMap(x=>x.ids))
export const isOutfitQuery = query => /^(?:lovegobuy\s*)?(?:fits?|outfits?|穿搭推荐|穿搭)$/i.test(query.trim())
