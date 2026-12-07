import { categoryKeys, controlLabel } from './locale-controls.js';

// Product words are replaced at word boundaries, leaving brand and model identifiers intact.
const terms = [
  ['(?:running shoes?|sneakers?)', 0], ['hoodies?', 1], ['sweaters?', 2], ['t[ -]?shirts?', 3],
  ['jackets?', 4], ['jeans', 5], ['shorts', 6], ['bags?', 7], ['caps?', 8],
  ['beanies?', 9], ['jerseys?', 10], ['keyboards?', 11], ['headphones?', 12],
  ['socks?', 13], ['sets?', 14],
  ['(?:sweatshirts?|pullovers?)', 15], ['pants', 16], ['denim', 17],
  ['tees?', 3], ['embroidered', 18], ['knit', 19],
  ['crewneck', 20], ['crossbody', 21], ['slides', 22], ['bracelets?', 23],
  ['phone cases?', 24], ['graphic', 25],
];
const vocabularyRows = {
  'zh-Hans': '运动鞋|连帽衫|毛衣|T恤|夹克|牛仔裤|短裤|包|帽子|针织帽|球衣|键盘|耳机|袜子|套装',
  es: 'Zapatillas|Sudadera con capucha|Suéter|Camiseta|Chaqueta|Vaqueros|Pantalones cortos|Bolso|Gorra|Gorro|Camiseta deportiva|Teclado|Auriculares|Calcetines|Conjunto',
  fr: 'Baskets|Sweat à capuche|Pull|T-shirt|Veste|Jean|Short|Sac|Casquette|Bonnet|Maillot|Clavier|Casque audio|Chaussettes|Ensemble',
  de: 'Sneaker|Kapuzenpullover|Pullover|T-Shirt|Jacke|Jeans|Kurze Hose|Tasche|Kappe|Strickmütze|Trikot|Tastatur|Kopfhörer|Socken|Set',
  it: 'Sneakers|Felpa con cappuccio|Maglione|Maglietta|Giacca|Jeans|Pantaloncini|Borsa|Cappellino|Berretto|Maglia sportiva|Tastiera|Cuffie|Calzini|Completo',
  'pt-BR': 'Tênis|Moletom com capuz|Suéter|Camiseta|Jaqueta|Calça jeans|Shorts|Bolsa|Boné|Gorro|Camisa esportiva|Teclado|Fones de ouvido|Meias|Conjunto',
  ja: 'スニーカー|パーカー|セーター|Tシャツ|ジャケット|ジーンズ|ショートパンツ|バッグ|キャップ|ニット帽|ユニフォーム|キーボード|ヘッドホン|靴下|セット',
  ko: '운동화|후드티|스웨터|티셔츠|재킷|청바지|반바지|가방|캡 모자|비니|유니폼|키보드|헤드폰|양말|세트',
  nl: 'Sneakers|Hoodie|Trui|T-shirt|Jas|Spijkerbroek|Korte broek|Tas|Pet|Muts|Sportshirt|Toetsenbord|Koptelefoon|Sokken|Set',
  pl: 'Sneakersy|Bluza z kapturem|Sweter|Koszulka|Kurtka|Dżinsy|Krótkie spodenki|Torba|Czapka z daszkiem|Czapka dzianinowa|Koszulka sportowa|Klawiatura|Słuchawki|Skarpetki|Zestaw',
  tr: 'Spor ayakkabı|Kapüşonlu sweatshirt|Kazak|Tişört|Ceket|Kot pantolon|Şort|Çanta|Kep|Bere|Forma|Klavye|Kulaklık|Çorap|Takım',
  id: 'Sepatu kets|Hoodie|Sweter|Kaus|Jaket|Celana jin|Celana pendek|Tas|Topi|Topi rajut|Jersi|Papan ketik|Headphone|Kaus kaki|Setelan',
  ms: 'Kasut sukan|Baju berhud|Baju sejuk|Baju-T|Jaket|Seluar jean|Seluar pendek|Beg|Topi|Topi kait|Jersi|Papan kekunci|Fon kepala|Stoking|Set pakaian',
  th: 'รองเท้าผ้าใบ|เสื้อฮู้ด|เสื้อสเวตเตอร์|เสื้อยืด|เสื้อแจ็กเก็ต|กางเกงยีนส์|กางเกงขาสั้น|กระเป๋า|หมวกแก๊ป|หมวกไหมพรม|เสื้อกีฬา|คีย์บอร์ด|หูฟัง|ถุงเท้า|ชุด',
  hi: 'स्नीकर|हुडी|स्वेटर|टी-शर्ट|जैकेट|जींस|शॉर्ट्स|बैग|कैप|बुनी टोपी|जर्सी|कीबोर्ड|हेडफ़ोन|मोज़े|सेट',
  sv: 'Sneakers|Huvtröja|Tröja|T-shirt|Jacka|Jeans|Shorts|Väska|Keps|Mössa|Matchtröja|Tangentbord|Hörlurar|Strumpor|Set',
  da: 'Sneakers|Hættetrøje|Sweater|T-shirt|Jakke|Jeans|Shorts|Taske|Kasket|Hue|Sportstrøje|Tastatur|Hovedtelefoner|Sokker|Sæt',
  nb: 'Joggesko|Hettegenser|Genser|T-skjorte|Jakke|Jeans|Shorts|Veske|Caps|Lue|Drakt|Tastatur|Hodetelefoner|Sokker|Sett',
  cs: 'Tenisky|Mikina s kapucí|Svetr|Tričko|Bunda|Džíny|Kraťasy|Taška|Kšiltovka|Pletená čepice|Dres|Klávesnice|Sluchátka|Ponožky|Souprava',
  hu: 'Sportcipő|Kapucnis pulóver|Pulóver|Póló|Dzseki|Farmernadrág|Rövidnadrág|Táska|Sildes sapka|Kötött sapka|Mez|Billentyűzet|Fejhallgató|Zokni|Szett',
  ro: 'Pantofi sport|Hanorac|Pulover|Tricou|Jachetă|Blugi|Pantaloni scurți|Geantă|Șapcă|Căciulă|Tricou de joc|Tastatură|Căști|Șosete|Set',
};
// These entries extend the common product vocabulary in the same order as terms 15–25.
const detailRows = {
  'zh-Hans': '卫衣|长裤|牛仔布|刺绣|针织|圆领|斜挎|拖鞋|手链|手机壳|印花',
  es: 'Sudadera|Pantalones|Mezclilla|Bordado|De punto|Cuello redondo|Bandolera|Sandalias de pala|Pulsera|Funda de móvil|Estampado',
  fr: 'Sweat|Pantalon|Denim|Brodé|En maille|Col rond|Bandoulière|Claquettes|Bracelet|Coque de téléphone|Imprimé',
  de: 'Sweatshirt|Hose|Denim|Bestickt|Strick|Rundhals|Zum Umhängen|Badelatschen|Armband|Handyhülle|Grafikprint',
  it: 'Felpa|Pantaloni|Denim|Ricamato|In maglia|Girocollo|Tracolla|Ciabatte|Bracciale|Custodia per telefono|Con stampa',
  'pt-BR': 'Moletom|Calça|Jeans|Bordado|De tricô|Gola redonda|Transversal|Chinelo slide|Pulseira|Capa de celular|Estampado',
  ja: 'スウェット|パンツ|デニム|刺繍|ニット|クルーネック|斜め掛け|スライドサンダル|ブレスレット|スマホケース|グラフィック',
  ko: '맨투맨|바지|데님|자수|니트|라운드넥|크로스바디|슬라이드 샌들|팔찌|휴대폰 케이스|그래픽',
  nl: 'Sweater|Broek|Denim|Geborduurd|Gebreid|Ronde hals|Crossbody|Badslippers|Armband|Telefoonhoesje|Print',
  pl: 'Bluza|Spodnie|Denim|Haftowany|Dzianina|Okrągły dekolt|Na ramię|Klapki|Bransoletka|Etui na telefon|Nadruk',
  tr: 'Sweatshirt|Pantolon|Denim|Nakışlı|Örgü|Bisiklet yaka|Çapraz askılı|Terlik|Bileklik|Telefon kılıfı|Baskılı',
  id: 'Sweter|Celana|Denim|Bordir|Rajut|Leher bulat|Selempang|Sandal selop|Gelang|Casing ponsel|Bergambar',
  ms: 'Baju sejuk|Seluar|Denim|Bersulam|Kaitan|Leher bulat|Selempang|Selipar sarung|Gelang|Sarung telefon|Bercetak',
  th: 'เสื้อสเวตเชิ้ต|กางเกงขายาว|เดนิม|ปักลาย|ผ้าถัก|คอกลม|สะพายข้าง|รองเท้าแตะสวม|สร้อยข้อมือ|เคสโทรศัพท์|พิมพ์ลาย',
  hi: 'स्वेटशर्ट|पैंट|डेनिम|कढ़ाईदार|बुना हुआ|गोल गला|क्रॉसबॉडी|स्लाइड सैंडल|ब्रेसलेट|फ़ोन केस|प्रिंट वाला',
  sv: 'Sweatshirt|Byxor|Denim|Broderad|Stickad|Rund hals|Axelrem|Badtofflor|Armband|Mobilskal|Tryck',
  da: 'Sweatshirt|Bukser|Denim|Broderet|Strik|Rund hals|Skulderrem|Badesandaler|Armbånd|Mobilcover|Tryk',
  nb: 'Collegegenser|Bukser|Denim|Brodért|Strikket|Rund hals|Skulderrem|Badesandaler|Armbånd|Mobildeksel|Trykk',
  cs: 'Mikina|Kalhoty|Džínovina|Vyšívaný|Pletený|Kulatý výstřih|Přes rameno|Nazouváky|Náramek|Kryt na telefon|Potisk',
  hu: 'Pulóver|Nadrág|Farmeranyag|Hímzett|Kötött|Kerek nyakú|Keresztpántos|Papucs|Karkötő|Telefontok|Nyomott minta',
  ro: 'Bluză sport|Pantaloni|Denim|Brodat|Tricotat|Guler rotund|Curea transversală|Papuci|Brățară|Husă de telefon|Imprimeu',
};
const vocabulary = Object.fromEntries(Object.entries(vocabularyRows).map(([language, row]) =>
  [language, [...row.split('|'), ...detailRows[language].split('|')]]
));
const matchTerm = new RegExp('\\b(?:' + terms.map(([pattern]) => pattern).join('|') + ')\\b', 'gi');
const termIndex = terms.map(([pattern, index]) => [new RegExp('^' + pattern + '$', 'i'), index]);

export function translateProduct(text, language, path) {
  const words = vocabulary[language];
  if (!words) return text;

  const translated = text.replace(matchTerm, (word) => {
    const match = termIndex.find(([pattern]) => pattern.test(word));
    return match ? words[match[1]] : word;
  });
  // Vendor-only titles still receive a local label without guessing a model or product type.
  const colored = translateVariant(translated, language);
  if (colored !== text) return colored;
  const key = categoryKeys[path.split('/')[1]] ?? 'productDetails';
  return controlLabel(language, key) + ' · ' + text;
}

const colors = /\b(?:black|white|red|blue|green|gray|grey|pink|brown|yellow|beige|purple|orange)\b/gi;
const colorKeys = 'black white red blue green gray pink brown yellow beige purple orange'.split(' ');
const colorRows = {
  'zh-Hans': '黑色|白色|红色|蓝色|绿色|灰色|粉色|棕色|黄色|米色|紫色|橙色',
  es: 'Negro|Blanco|Rojo|Azul|Verde|Gris|Rosa|Marrón|Amarillo|Beige|Morado|Naranja',
  fr: 'Noir|Blanc|Rouge|Bleu|Vert|Gris|Rose|Marron|Jaune|Beige|Violet|Orange',
  de: 'Schwarz|Weiß|Rot|Blau|Grün|Grau|Rosa|Braun|Gelb|Beige|Violett|Orange',
  it: 'Nero|Bianco|Rosso|Blu|Verde|Grigio|Rosa|Marrone|Giallo|Beige|Viola|Arancione',
  'pt-BR': 'Preto|Branco|Vermelho|Azul|Verde|Cinza|Rosa|Marrom|Amarelo|Bege|Roxo|Laranja',
  ja: '黒|白|赤|青|緑|グレー|ピンク|茶色|黄色|ベージュ|紫|オレンジ',
  ko: '검정|흰색|빨강|파랑|초록|회색|분홍|갈색|노랑|베이지|보라|주황',
  nl: 'Zwart|Wit|Rood|Blauw|Groen|Grijs|Roze|Bruin|Geel|Beige|Paars|Oranje',
  pl: 'Czarny|Biały|Czerwony|Niebieski|Zielony|Szary|Różowy|Brązowy|Żółty|Beżowy|Fioletowy|Pomarańczowy',
  tr: 'Siyah|Beyaz|Kırmızı|Mavi|Yeşil|Gri|Pembe|Kahverengi|Sarı|Bej|Mor|Turuncu',
  id: 'Hitam|Putih|Merah|Biru|Hijau|Abu-abu|Merah muda|Cokelat|Kuning|Krem|Ungu|Jingga',
  ms: 'Hitam|Putih|Merah|Biru|Hijau|Kelabu|Merah jambu|Coklat|Kuning|Beige|Ungu|Jingga',
  th: 'ดำ|ขาว|แดง|น้ำเงิน|เขียว|เทา|ชมพู|น้ำตาล|เหลือง|เบจ|ม่วง|ส้ม',
  hi: 'काला|सफेद|लाल|नीला|हरा|स्लेटी|गुलाबी|भूरा|पीला|बेज|बैंगनी|नारंगी',
  sv: 'Svart|Vit|Röd|Blå|Grön|Grå|Rosa|Brun|Gul|Beige|Lila|Orange',
  da: 'Sort|Hvid|Rød|Blå|Grøn|Grå|Lyserød|Brun|Gul|Beige|Lilla|Orange',
  nb: 'Svart|Hvit|Rød|Blå|Grønn|Grå|Rosa|Brun|Gul|Beige|Lilla|Oransje',
  cs: 'Černá|Bílá|Červená|Modrá|Zelená|Šedá|Růžová|Hnědá|Žlutá|Béžová|Fialová|Oranžová',
  hu: 'Fekete|Fehér|Piros|Kék|Zöld|Szürke|Rózsaszín|Barna|Sárga|Bézs|Lila|Narancssárga',
  ro: 'Negru|Alb|Roșu|Albastru|Verde|Gri|Roz|Maro|Galben|Bej|Mov|Portocaliu',
};
const colorTranslations = Object.fromEntries(Object.entries(colorRows).map(([locale, row]) => [locale, row.split('|')]));

export function translateVariant(label, locale) {
  const row = colorTranslations[locale];
  if (!row) return label;
  return label.replace(colors, word => row[colorKeys.indexOf(word.toLowerCase().replace('grey', 'gray'))]);
}
