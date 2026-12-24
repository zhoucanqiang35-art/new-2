// Stable brand spellings stay in URLs. Native labels are also searchable.
export const brands=['Nike','Jordan','Dior','Louis Vuitton','Ralph Lauren']
const native={
 'zh-CN':['耐克','乔丹','迪奥','路易威登','拉夫劳伦','阿迪达斯','古驰','香奈儿','普拉达','博柏利','巴黎世家','新百伦','亚瑟士','盟可睐','匡威','彪马','北面'],
 ja:['ナイキ','ジョーダン','ディオール','ルイ・ヴィトン','ラルフ ローレン','アディダス','グッチ','シャネル','プラダ','バーバリー','バレンシアガ','ニューバランス','アシックス','モンクレール','コンバース','プーマ','ノースフェイス'],
 ko:['나이키','조던','디올','루이 비통','랄프 로렌','아디다스','구찌','샤넬','프라다','버버리','발렌시아가','뉴발란스','아식스','몽클레르','컨버스','푸마','노스페이스'],
 ar:['نايكي','جوردن','ديور','لويس فويتون','رالف لورين','أديداس','غوتشي','شانيل','برادا','بربري','بالنسياغا','نيو بالانس','أسيكس','مونكلير','كونفرس','بوما','ذا نورث فيس'],
 ru:['Найк','Джордан','Диор','Луи Виттон','Ральф Лорен','Адидас','Гуччи','Шанель','Прада','Бёрберри','Баленсиага','Нью Баланс','Асикс','Монклер','Конверс','Пума','Норт Фейс'],
 th:['ไนกี้','จอร์แดน','ดิออร์','หลุยส์ วิตตอง','ราล์ฟ ลอเรน','อาดิดาส','กุชชี่','ชาเนล','ปราด้า','เบอร์เบอร์รี่','บาเลนเซียกา','นิวบาลานซ์','เอซิกส์','มงแคลร์','คอนเวิร์ส','พูม่า','เดอะนอร์ทเฟซ'],
 el:['Νάικι','Τζόρνταν','Ντιόρ','Λουί Βιτόν','Ραλφ Λόρεν']
}
const labels=[...brands,'Adidas','Gucci','Chanel','Prada','Burberry','Balenciaga','New Balance','Asics','Moncler','Converse','Puma','The North Face']
const protectedNames=[...labels,'Air Force','Air Max','Dunk Low','Dunk High','Off-White','Stone Island','Chrome Hearts','Palm Angels','Fear of God','Gallery Dept','Golden Goose','Canada Goose','Under Armour','Supreme','Essentials','On Cloud','White Mountaineering','Air Zoom','Air Flight','Comme des Garçons']
export const catLabels={shoes:'Shoes','hoodies-sweaters':'Hoodies & Sweaters','t-shirts':'T-Shirts',jackets:'Jackets','pants-shorts':'Pants & Shorts',headwear:'Headwear',accessories:'Accessories',electronics:'Electronics',jersey:'Jerseys',ShortSets:'Matching Sets','other-stuff':'Other Finds'}
export const normalize=s=>String(s).toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/[-·・]/g,' ').replace(/\s+/g,' ').trim()
export function translator(lang,dict){
 const words=new Map()
 if(!dict.Products)dict.Products=dict['All products']||'Products'
 for(const [word,value] of Object.entries(dict)){
  if(/^[A-Za-z][a-zA-Z -]{2,33}$/.test(word)&&word.split(' ').length<=3)words.set(normalize(word),value)
 }
 const brand=b=>native[lang]?.[labels.indexOf(b)]||b
 const aliases=new Map()
 for(const [i,b] of labels.entries()){
  aliases.set(normalize(b),b)
  for(const arr of Object.values(native))if(arr[i])aliases.set(normalize(arr[i]),b)
 }
 const canonical=s=>aliases.get(normalize(s))||s
 for(const b of protectedNames)words.set(normalize(b),brand(b))
 for(const [x,y] of [['t shirt','Tshirt'],['t shirts','T-Shirts'],['long sleeve','Long sleeved'],['short sleeve','Short sleeved'],['full zip','Zipped'],['zip up','Zipped'],['high quality','Quality'],['colour','Color']])if(dict[y])words.set(x,dict[y])
 const pattern=new RegExp('\\b(?:'+[...words.keys()].sort((a,b)=>b.length-a.length).map(s=>s.replaceAll(' ','[ -]')).join('|')+')\\b','gi')
 const phrases=s=>lang==='en'?s:s.replace(pattern,m=>words.get(normalize(m))||m)
 const cache=new Map()
 function product(p){
  if(lang==='en')return p[2]
  if(cache.has(p[1]))return cache.get(p[1])
  let title=Object.hasOwn(dict,p[2])?dict[p[2]]:phrases(p[2])
  if(['zh-CN','ja'].includes(lang))title=title.replace(/([一-鿿ぁ-ヿ]) +(?=[一-鿿ぁ-ヿ])/g,'$1')
  if(normalize(title)===normalize(p[2])){
   const type=dict[catLabels[p[3]]]||dict.Products
   title=type+' · '+p[2]
  }
  cache.set(p[1],title)
  return title
 }
 const splits=[...aliases].filter(([k])=>/[^a-z0-9 ]/.test(k)).sort((a,b)=>b[0].length-a[0].length)
 const splitBrands=s=>{
  let v=normalize(s)
  for(const [k,b] of splits)if(v.includes(k))v=v.replaceAll(k,' '+b+' ')
  return v
 }
 return {product,brand,canonical,phrases,splitBrands}
}
