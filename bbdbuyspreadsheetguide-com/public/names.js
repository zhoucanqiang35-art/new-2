// Product labels are separate from seller IDs, search data and filter keys.
const shopTerms={
 en:'Down jacket|Puffer|Beanie|Scarf|Wool|Vest|Check|Embroidered|Basketball|Football|Purple|Beige|Silver|Gold|Other Brands|Watch|Remove|One size|Winter|Crossbody bag|Tracksuit',
 'zh-CN':'羽绒服|绗缝外套|针织帽|围巾|羊毛|马甲|格纹|刺绣|篮球|足球|紫色|米色|银色|金色|其他品牌|手表|移除|均码|冬季|斜挎包|运动套装',
 es:'Plumífero|Chaqueta acolchada|Gorro|Bufanda|Lana|Chaleco|Cuadros|Bordado|Baloncesto|Fútbol|Morado|Beis|Plateado|Dorado|Otras marcas|Reloj|Quitar|Talla única|Invierno|Bandolera|Chándal',
 fr:'Doudoune en duvet|Veste matelassée|Bonnet|Écharpe|Laine|Gilet|Carreaux|Brodé|Basket-ball|Football|Violet|Beige|Argenté|Doré|Autres marques|Montre|Retirer|Taille unique|Hiver|Sac bandoulière|Survêtement',
 de:'Daunenjacke|Steppjacke|Strickmütze|Schal|Wolle|Weste|Karo|Bestickt|Basketball|Fußball|Lila|Beige|Silber|Gold|Weitere Marken|Uhr|Entfernen|Einheitsgröße|Winter|Umhängetasche|Trainingsanzug',
 it:'Piumino|Giacca imbottita|Berretto|Sciarpa|Lana|Gilet|Quadri|Ricamato|Pallacanestro|Calcio|Viola|Beige|Argento|Oro|Altri marchi|Orologio|Rimuovi|Taglia unica|Inverno|Borsa a tracolla|Tuta sportiva',
 pt:'Casaco de penas|Jaqueta acolchoada|Gorro|Cachecol|Lã|Colete|Xadrez|Bordado|Basquete|Futebol|Roxo|Bege|Prata|Dourado|Outras marcas|Relógio|Remover|Tamanho único|Inverno|Bolsa transversal|Agasalho esportivo',
 ja:'ダウンジャケット|中綿ジャケット|ニット帽|マフラー|ウール|ベスト|チェック柄|刺繍|バスケットボール|サッカー|紫|ベージュ|シルバー|ゴールド|その他のブランド|腕時計|削除|フリーサイズ|冬用|斜め掛けバッグ|ジャージ上下',
 ko:'다운 재킷|패딩|비니|목도리|울|조끼|체크|자수|농구|축구|보라색|베이지|은색|금색|기타 브랜드|시계|삭제|프리 사이즈|겨울용|크로스백|트레이닝복',
 nl:'Donsjack|Gewatteerde jas|Muts|Sjaal|Wol|Bodywarmer|Ruit|Geborduurd|Basketbal|Voetbal|Paars|Beige|Zilver|Goud|Andere merken|Horloge|Verwijderen|Eén maat|Winter|Schoudertas|Trainingspak',
 pl:'Kurtka puchowa|Kurtka pikowana|Czapka zimowa|Szalik|Wełna|Kamizelka|Krata|Haft|Koszykówka|Piłka nożna|Fiolet|Beż|Srebro|Złoto|Inne marki|Zegarek|Usuń|Rozmiar uniwersalny|Zima|Torba na ramię|Dres',
 tr:'Kaz tüyü mont|Şişme mont|Bere|Atkı|Yün|Yelek|Kareli|Nakışlı|Basketbol|Futbol|Mor|Bej|Gümüş|Altın|Diğer markalar|Saat|Kaldır|Tek beden|Kışlık|Çapraz çanta|Eşofman takımı',
 id:'Jaket bulu angsa|Jaket tebal|Kupluk|Syal|Wol|Rompi|Kotak-kotak|Bordir|Bola basket|Sepak bola|Ungu|Krem|Perak|Emas|Merek lain|Jam tangan|Hapus|Satu ukuran|Musim dingin|Tas selempang|Setelan olahraga',
 ms:'Jaket bulu angsa|Jaket tebal|Topi rajut|Selendang|Bulu biri-biri|Ves|Berkotak|Sulaman|Bola keranjang|Bola sepak|Ungu|Kuning air|Perak|Emas|Jenama lain|Jam tangan|Buang|Satu saiz|Musim sejuk|Beg silang|Sut sukan',
 th:'เสื้อขนเป็ด|เสื้อบุฉนวน|หมวกไหมพรม|ผ้าพันคอ|ขนสัตว์|เสื้อกั๊ก|ลายตาราง|ลายปัก|บาสเกตบอล|ฟุตบอล|ม่วง|เบจ|เงิน|ทอง|แบรนด์อื่น ๆ|นาฬิกาข้อมือ|ลบ|ฟรีไซซ์|ฤดูหนาว|กระเป๋าสะพายข้าง|ชุดวอร์ม',
 hi:'डाउन जैकेट|पफर जैकेट|ऊनी टोपी|मफलर|ऊन|बिना आस्तीन की जैकेट|चेकदार|कढ़ाई|बास्केटबॉल|फ़ुटबॉल|बैंगनी|बेज|चाँदी जैसा|सुनहरा|अन्य ब्रांड|घड़ी|हटाएँ|एक साइज़|सर्दी|स्लिंग बैग|ट्रैकसूट',
 sv:'Dunjacka|Vadderad jacka|Mössa|Halsduk|Ull|Väst|Rutigt|Broderad|Basket|Fotboll|Lila|Beige|Silver|Guld|Övriga märken|Klocka|Ta bort|En storlek|Vinter|Axelremsväska|Träningsoverall',
 da:'Dunjakke|Vatteret jakke|Hue|Halstørklæde|Uld|Vest|Ternet|Broderet|Basketball|Fodbold|Lilla|Beige|Sølv|Guld|Andre mærker|Ur|Fjern|Én størrelse|Vinter|Skuldertaske|Træningsdragt',
 no:'Dunjakke|Vattert jakke|Lue|Skjerf|Ull|Vest|Rutete|Brodert|Basketball|Fotball|Lilla|Beige|Sølv|Gull|Andre merker|Klokke|Fjern|Én størrelse|Vinter|Skulderveske|Treningsdress',
 cs:'Péřová bunda|Prošívaná bunda|Kulich|Šála|Vlna|Vesta|Kostky|Výšivka|Basketbal|Fotbal|Fialová|Béžová|Stříbrná|Zlatá|Ostatní značky|Hodinky|Odebrat|Univerzální velikost|Zima|Taška přes rameno|Tepláková souprava',
 hu:'Pehelykabát|Steppelt kabát|Kötött sapka|Sál|Gyapjú|Mellény|Kockás|Hímzett|Kosárlabda|Labdarúgás|Lila|Bézs|Ezüst|Arany|Egyéb márkák|Karóra|Eltávolítás|Egy méret|Téli|Oldaltáska|Melegítő',
 ro:'Geacă de puf|Geacă matlasată|Căciulă|Fular|Lână|Vestă|Carouri|Brodat|Baschet|Fotbal|Mov|Bej|Argintiu|Auriu|Alte mărci|Ceas|Elimină|Mărime universală|Iarnă|Geantă de umăr|Trening'
}
const extraKeys=shopTerms.en.split('|'),extraValues=shopTerms[lang].split('|')
if(lang!=='en')extraKeys.forEach((k,i)=>dict[lang][k]=extraValues[i])
const productTypes=[
 [/\bvest|down jacket ves$/i,'Vest'],[/down jacket/i,'Down jacket'],[/puff(er)?\b/i,'Puffer'],[/beanie/i,'Beanie'],[/scarf|scarves/i,'Scarf'],[/boots?\b/i,'Boots'],[/slides?|slippers?|sandals?/i,'Slides'],[/sneaker/i,'Sneakers'],[/tracksuit|hoodie and sweatpants/i,'Tracksuit'],[/hoodie|hooded sweatshirt/i,'Hoodie'],[/cardigan/i,'Cardigan'],[/sweatshirt/i,'Sweatshirt'],[/sweater|knitwear|knit s$|cotton kni$/i,'Sweater'],[/jacket|parka|coat\b/i,'Jacket'],[/socks?/i,'Socks'],[/briefs?|boxer|underwear/i,'Underwear'],[/jersey/i,'Jersey'],[/polo shirt/i,'Polo shirt'],[/t[ -]?shirt|\btee\b/i,'T-shirt'],[/shirt/i,'Shirt'],[/shorts/i,'Shorts'],[/jeans/i,'Jeans'],[/pants|trousers|jogger|fleece jo$/i,'Pants'],[/skirt/i,'Skirt'],[/\bdress\b/i,'Dress'],[/backpack/i,'Backpack'],[/crossbody/i,'Crossbody bag'],[/wallet/i,'Wallet'],[/belt/i,'Belt'],[/bag\b/i,'Bag'],[/phone case/i,'Phone case'],[/airpods|earbuds/i,'Earbuds'],[/headphone/i,'Headphones'],[/bracelet/i,'Bracelet'],[/\bring\b/i,'Ring'],[/necklace|pendant/i,'Necklace'],[/\bcap\b/i,'Cap'],[/glasses/i,'Glasses'],[/watch/i,'Watch'],[/perfume/i,'Perfume']
]
const sectionTerms={'hat-scarf':'Headwear','underwear-socks':'Underwear','bags-belt':'Bag',glasses:'Glasses',watch:'Watch',perfume:'Perfume','other-stuff':'Other items'}
const descriptors=[...words.slice(words.indexOf('Long sleeve'),words.indexOf('Jersey')),'Wool','Check','Embroidered','Basketball','Football','Purple','Beige','Silver','Gold','Winter']
const modelPattern=/\b(?:Air (?:Jordan|Max|Force|Zoom)(?: [A-Za-z]*\d+| Plus)?|Dunk(?: Low| High)?|Samba|Gazelle|Campus|Gel-Kayano|Maya|Classic Mini|Tech Fleece|AirPods(?: Pro| Max)?|Shox TL|Kobe|Yeezy Boost|Chuck Taylor|Birkins?|Speedy|Neverfull|[A-Z]{0,5}\d+[a-zA-Z0-9.-]*|NFC|DBD|GCDS|Mertra)\b/g
const titleCache=new Map()
function localizedName(name,kind,x={}){
 if(lang==='en')return name
 if(titleCache.has(x.id))return titleCache.get(x.id)
 const brands=new Set(x.brands||[])
 const raw=name.split('[')[0].replace(brandPattern,m=>{brands.add(brandKeys.get(foldBrand(m))||m);return ' '})
 const model=raw.match(modelPattern)||[]
 if(/Essential Hoodie Fog/i.test(name))model.unshift('Essentials')
 const type=productTypes.find(([re])=>re.test(raw))?.[1]||sectionTerms[x.section]||types[kind]||'Product'
 const attrs=new Set(raw.replace(modelPattern,' ').replace(/cable-knit/ig,'Cable knit').replace(/checkerboard/ig,'Check').replace(/\bprint\b/ig,'Printed').toLowerCase().match(/[a-z-]+/g)||[])
 const details=descriptors.filter(k=>k.includes(' ')?raw.toLowerCase().replaceAll('-',' ').includes(k.toLowerCase()):attrs.has(k.toLowerCase()))
 if(details.includes('Cable knit')&&details.includes('Knit'))details.splice(details.indexOf('Knit'),1)
 const prefix=[...[...brands].map(brandLabel),...model].join(' ')
 const parts=[...new Set([type,...details].map(translate))]
 // Keep catalog identifiers on short labels with no recognized brand or model.
 if(!prefix && parts.length===1 && x.id)parts.push('#'+x.id)
 const result=[prefix,...parts].filter(Boolean).join(' · ')
 if(x.id)titleCache.set(x.id,result)
 return result
}
const optionWords=new Map([...words,...extraKeys,'Light','Dark','Navy blue','Sky blue','Khaki','Apricot','Camel color','Floral','Size','Style'].map(k=>[k.toLowerCase(),k]))
const optionPattern=new RegExp('\\b('+[...optionWords.keys()].sort((a,b)=>b.length-a.length).join('|')+')\\b','gi')
function localOption(value){
 if(lang==='en')return value
 value=value.replace(/\bNo\.\s*/ig,'#').replace(/\bcoffee color\b/ig,'Brown')
 value=value.replace(/[黑白红绿蓝黄粉灰紫棕橙]色?/g,s=>' '+({黑:'Black',白:'White',红:'Red',绿:'Green',蓝:'Blue',黄:'Yellow',粉:'Pink',灰:'Gray',紫:'Purple',棕:'Brown',橙:'Orange'})[s[0]]+' ').trim()
 return value.split(brandPattern).map((p,i)=>i%2?brandLabel(brandKeys.get(foldBrand(p))||p):p.replace(/\bgrey\b/ig,'Gray').replace(/\band\b/ig,'/').replace(optionPattern,k=>translate(optionWords.get(k.toLowerCase())))).join('')
}
const originalTitle={
 'zh-CN':'查看原商品名',es:'Ver título original',fr:"Voir le titre d’origine",de:'Originaltitel anzeigen',it:'Vedi titolo originale',pt:'Ver título original',ja:'元の商品名を見る',ko:'원래 상품명 보기',nl:'Originele titel bekijken',pl:'Pokaż oryginalny tytuł',tr:'Orijinal adı göster',id:'Lihat judul asli',ms:'Lihat tajuk asal',th:'ดูชื่อสินค้าเดิม',hi:'मूल नाम देखें',sv:'Visa originaltitel',da:'Vis originaltitel',no:'Vis opprinnelig tittel',cs:'Zobrazit původní název',hu:'Eredeti név megjelenítése',ro:'Vezi titlul original'
}
const shadeTerms={
 'zh-CN':'浅色|深色|藏青色|天蓝色|卡其色|杏色|驼色|花纹',es:'Claro|Oscuro|Azul marino|Celeste|Caqui|Albaricoque|Camel|Floral',fr:'Clair|Foncé|Bleu marine|Bleu ciel|Kaki|Abricot|Camel|Fleuri',de:'Hell|Dunkel|Marineblau|Himmelblau|Khaki|Aprikose|Kamelbraun|Geblümt',it:'Chiaro|Scuro|Blu navy|Azzurro|Cachi|Albicocca|Cammello|Floreale',pt:'Claro|Escuro|Azul-marinho|Azul-celeste|Cáqui|Damasco|Camelo|Floral',ja:'ライト|ダーク|紺色|空色|カーキ|アプリコット|キャメル|花柄',ko:'연한|진한|남색|하늘색|카키|살구색|카멜|꽃무늬',nl:'Licht|Donker|Marineblauw|Hemelsblauw|Kaki|Abrikoos|Camel|Bloemen',pl:'Jasny|Ciemny|Granatowy|Błękitny|Khaki|Morelowy|Kamelowy|Kwiatowy',tr:'Açık|Koyu|Lacivert|Gök mavisi|Haki|Kayısı|Deve tüyü|Çiçekli',id:'Muda|Tua|Biru tua|Biru langit|Khaki|Aprikot|Cokelat unta|Bunga',ms:'Cerah|Gelap|Biru laut|Biru langit|Khaki|Aprikot|Perang unta|Berbunga',th:'อ่อน|เข้ม|กรมท่า|ฟ้า|กากี|แอปริคอต|น้ำตาลอ่อน|ลายดอก',hi:'हल्का|गहरा|नेवी ब्लू|आसमानी|खाकी|खुबानी|ऊँट भूरा|फूलदार',sv:'Ljus|Mörk|Marinblå|Himmelsblå|Khaki|Aprikos|Kamelfärgad|Blommig',da:'Lys|Mørk|Marineblå|Himmelblå|Khaki|Abrikos|Kamelbrun|Blomstret',no:'Lys|Mørk|Marineblå|Himmelblå|Khaki|Aprikos|Kamelbrun|Blomstret',cs:'Světlá|Tmavá|Námořnická modř|Nebesky modrá|Khaki|Meruňková|Velbloudí|Květovaná',hu:'Világos|Sötét|Tengerészkék|Égszínkék|Khaki|Barack|Tevebarna|Virágos',ro:'Deschis|Închis|Bleumarin|Albastru cer|Kaki|Caisă|Camel|Floral'
}
if(lang!=='en'){
 const shades=shadeTerms[lang].split('|')
 ;['Light','Dark','Navy blue','Sky blue','Khaki','Apricot','Camel color','Floral'].forEach((k,i)=>dict[lang][k]=shades[i])
 Object.assign(dict[lang],{'Previous categories':translate('Previous'),'Next categories':translate('Next'),'Language / Currency':translate('Language')+' / '+translate('Currency'),'Lacoste zip hoodie':brandLabel('Lacoste')+' · '+translate('Hoodie'),'AJ1 Low, Lacoste hoodie and patchwork denim':['AJ1 Low',brandLabel('Lacoste'),translate('Hoodie'),translate('Jeans')].join(' · ')})
 if(lang==='zh-CN')Object.assign(dict[lang],{Light:'浅',Dark:'深',Pants:'长裤',Knit:'针织',Cotton:'棉质'})
 if(lang==='fr')Object.assign(dict[lang],{Knit:'Maille',Vintage:'Vintage','Low-top':'Tige basse','High-top':'Tige haute'})
}
