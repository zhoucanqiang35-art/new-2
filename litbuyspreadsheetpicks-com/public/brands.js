// The same canonical names drive links, typed searches and title matching.
export const brands=['Nike','Jordan','adidas','New Balance','ASICS','Supreme','Essentials','Ralph Lauren','Moncler','The North Face','Timberland','UGG']
const scripts={
 zh:'耐克|乔丹|阿迪达斯|新百伦|亚瑟士|苏普瑞姆|Essentials 系列|拉夫劳伦|盟可睐|北面|添柏岚|UGG 系列',
 ja:'ナイキ|ジョーダン|アディダス|ニューバランス|アシックス|シュプリーム|エッセンシャルズ|ラルフ ローレン|モンクレール|ザ・ノース・フェイス|ティンバーランド|アグ',
 ko:'나이키|조던|아디다스|뉴발란스|아식스|슈프림|에센셜|랄프 로렌|몽클레르|노스페이스|팀버랜드|어그',
 ar:'نايكي|جوردن|أديداس|نيو بالانس|أسيكس|سوبريم|إسنشالز|رالف لورين|مونكلير|ذا نورث فيس|تيمبرلاند|أغ',
 uk:'Найк|Джордан|Адідас|Нью Беланс|Асікс|Супрім|Есеншлз|Ральф Лорен|Монклер|Зе Норт Фейс|Тімберленд|Угг',
 el:'Νάικι|Τζόρνταν|Αντίδας|Νιου Μπάλανς|Άσικς|Σουπρίμ|Εσένσιαλς|Ραλφ Λόρεν|Μονκλέρ|Δε Νορθ Φέις|Τίμπερλαντ|Αγκ'
}
const formats={fr:'Voir @',es:'Ver @',it:'Scopri @',de:'@ ansehen',pt:'Ver @',nl:'Bekijk @',pl:'Zobacz @',tr:'@ ürünleri',cs:'Zobrazit @',da:'Se @',no:'Se @',sv:'Visa @',fi:'Katso @',hu:'@ termékek',ro:'Vezi @'}
const localized=Object.fromEntries(Object.entries(scripts).map(([k,s])=>[k,s.split('|')]))
const lookup=new Map(brands.map((b,i)=>[b.toLowerCase(),i]))
export function brandLabel(brand,lang){
 const i=lookup.get(brand.toLowerCase())
 if(i==null)return brand
 return localized[lang]?.[i]??(formats[lang]||'@').replace('@',brands[i])
}
const pattern=new RegExp('\\b('+brands.join('|')+')\\b','gi')
export function brandTitle(title,lang){
 return localized[lang]?title.replace(pattern,b=>brandLabel(b,lang).replace(/ 系列$/,"")):title
}
const aliases=Object.values(localized).flatMap(row=>row.map((s,i)=>[s.toLowerCase(),brands[i]]))
aliases.push(['阿迪','adidas'],['纽巴伦','New Balance'],['蒙口','Moncler'],['北脸','The North Face'])
const labels=new Map(Object.keys(formats).flatMap(lang=>brands.map(b=>[brandLabel(b,lang).toLowerCase(),b.toLowerCase()])))
export function canonicalQuery(q){
 let result=q.trim().toLowerCase()
 if(labels.has(result))return labels.get(result)
 for(const [alias,b] of aliases)if(result.includes(alias))result=result.replaceAll(alias,' '+b.toLowerCase()+' ')
 return result.trim().replace(/\s+/g,' ')
}
export function displayQuery(q,lang){
 const normalized=canonicalQuery(q)
 return lookup.has(normalized)?brandTitle(brands[lookup.get(normalized)],lang):q
}
