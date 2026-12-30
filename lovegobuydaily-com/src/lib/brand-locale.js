// Preserve model numbers and search URLs. Markets using Latin trademarks get a local collection label.
const names=['Nike','Air Jordan','Adidas','Louis Vuitton','Dior','Ralph Lauren','Gucci','Burberry','Jordan','Moncler','Stone Island','Chrome Hearts','Corteiz','Trapstar','New Balance','Puma','Chanel','Prada','Balenciaga','Hermès','Supreme','Lacoste','The North Face','Converse','Vans','Asics','Under Armour','Fendi','Givenchy','Versace','Celine','Coach','Valentino','Miu Miu','Alexander McQueen','Reebok','Timberland','Dr. Martens','Yeezy','Stussy','Off-White','Bottega Veneta','YSL','Canada Goose','Arcteryx']
const local={
 'zh-Hans':'耐克|飞人乔丹|阿迪达斯|路易威登|迪奥|拉夫劳伦|古驰|博柏利|乔丹|盟可睐|石头岛|克罗心|Corteiz|Trapstar|新百伦|彪马|香奈儿|普拉达|巴黎世家|爱马仕|Supreme|拉科斯特|北面|匡威|万斯|亚瑟士|安德玛|芬迪|纪梵希|范思哲|思琳|蔻驰|华伦天奴|缪缪|亚历山大·麦昆|锐步|添柏岚|马汀博士|椰子|斯图西|Off-White|葆蝶家|圣罗兰|加拿大鹅|始祖鸟',
 ja:'ナイキ|エア ジョーダン|アディダス|ルイ・ヴィトン|ディオール|ラルフ ローレン|グッチ|バーバリー|ジョーダン|モンクレール|ストーンアイランド|クロムハーツ|コルテイズ|トラップスター|ニューバランス|プーマ|シャネル|プラダ|バレンシアガ|エルメス|シュプリーム|ラコステ|ザ・ノース・フェイス|コンバース|ヴァンズ|アシックス|アンダーアーマー|フェンディ|ジバンシィ|ヴェルサーチェ|セリーヌ|コーチ|ヴァレンティノ|ミュウミュウ|アレキサンダー・マックイーン|リーボック|ティンバーランド|ドクターマーチン|イージー|ステューシー|オフホワイト|ボッテガ・ヴェネタ|サンローラン|カナダグース|アークテリクス',
 ko:'나이키|에어 조던|아디다스|루이 비통|디올|랄프 로렌|구찌|버버리|조던|몽클레르|스톤 아일랜드|크롬하츠|코르테즈|트랩스타|뉴발란스|푸마|샤넬|프라다|발렌시아가|에르메스|슈프림|라코스테|노스페이스|컨버스|반스|아식스|언더아머|펜디|지방시|베르사체|셀린느|코치|발렌티노|미우미우|알렉산더 맥퀸|리복|팀버랜드|닥터마틴|이지|스투시|오프화이트|보테가 베네타|생로랑|캐나다구스|아크테릭스',
 hi:'नाइकी|एयर जॉर्डन|एडिडास|लुई वितों|डियोर|राल्फ लॉरेन|गुच्ची|बरबरी|जॉर्डन|मोंक्लेर|स्टोन आइलैंड|क्रोम हार्ट्स|कॉर्टेज़|ट्रैपस्टार|न्यू बैलेंस|प्यूमा|शनेल|प्राडा|बालेन्सियागा|हर्मेस',
 th:'ไนกี้|แอร์ จอร์แดน|อาดิดาส|หลุยส์ วิตตอง|ดิออร์|ราล์ฟ ลอเรน|กุชชี่|เบอร์เบอร์รี|จอร์แดน|มงแคลร์|สโตน ไอส์แลนด์|โครม ฮาร์ตส์|คอร์เทซ|แทรปสตาร์|นิวบาลานซ์|พูม่า|ชาแนล|ปราด้า|บาเลนเซียกา|แอร์เมส'
}
const rows=Object.fromEntries(Object.entries(local).map(([k,v])=>[k,v.split('|')]))
const terms=new Map(names.map((n,i)=>[n.toLowerCase(),i]))
const re=new RegExp('(?<![a-z])('+names.map(n=>n.replaceAll('.','\\.')).join('|')+')(?![a-z])','gi')
export function localName(s,language){
 const row=rows[language]
 return row?s.replace(re,t=>row[terms.get(t.toLowerCase())]||t):s
}
const aliases=Object.values(rows).flatMap(row=>row.map((v,i)=>[v,names[i]])).filter(([k,v])=>k!==v).sort((a,b)=>b[0].length-a[0].length)
aliases.push(['阿迪','Adidas'],['巴宝莉','Burberry'],['耐克','Nike'],['新百伦','New Balance'])
export function originalBrand(s){
 for(const [alias,key] of aliases)if(s.includes(alias))return s.replace(alias,' '+key+' ').trim()
 return s
}
export function collection(name,language,d){
 if(language==='en')return name
 const label=localName(name,language)
 if(label!==name)return label
 return name+' · '+d.Products
}
export function prepareNames(d,language){
 for(const [id,name] of Object.entries(d.productTitles))d.productTitles[id]=localName(name,language)
 return d
}
