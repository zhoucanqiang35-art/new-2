// Product words are replaced at word boundaries, leaving brand and model identifiers intact.
const terms = [
  ['sneakers?', 0], ['hoodies?', 1], ['sweaters?', 2], ['t[ -]?shirts?', 3],
  ['jackets?', 4], ['jeans', 5], ['shorts', 6], ['bags?', 7], ['caps?', 8],
  ['beanies?', 9], ['jerseys?', 10], ['keyboards?', 11], ['headphones?', 12],
  ['socks?', 13], ['sets?', 14],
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
const vocabulary = Object.fromEntries(Object.entries(vocabularyRows).map(([language, row]) => [language, row.split('|')]));
const matchTerm = new RegExp('\\b(?:' + terms.map(([pattern]) => pattern).join('|') + ')\\b', 'gi');
const termIndex = terms.map(([pattern, index]) => [new RegExp('^' + pattern + '$', 'i'), index]);

const sellerTerms = {
  '黑白': 'black and white', '藏蓝': 'navy blue', '藏藍': 'navy blue', '米白': 'off-white',
  '深蓝': 'dark blue', '深藍': 'dark blue', '浅蓝': 'light blue', '淺藍': 'light blue',
  '浅灰': 'light gray', '淺灰': 'light gray', '深灰': 'dark gray',
  '均码': 'one size', '均碼': 'one size', '默认': 'default', '默認': 'default',
  '尺码': 'size', '尺碼': 'size', '款式': 'style', '颜色': 'color', '顏色': 'color',
  '套装': 'set', '套裝': 'set', '裤': 'pants', '褲': 'pants',
  '黑': 'black', '白': 'white', '蓝': 'blue', '藍': 'blue', '红': 'red', '紅': 'red',
  '绿': 'green', '綠': 'green', '黄': 'yellow', '黃': 'yellow', '灰': 'gray',
  '橙': 'orange', '紫': 'purple', '粉': 'pink', '棕': 'brown',
};
const termPatterns = new WeakMap();
const matchSellerTerm = new RegExp('(?:' + Object.keys(sellerTerms).join('|') + ')色?', 'g');
const sellerTerm = (text) => sellerTerms[text] ?? sellerTerms[text.replace(/色$/, '')];

export function translateProduct(text, language, dictionary, localizedCategory) {
  const words = vocabulary[language];
  if (!words) return localizedCategory ? text : text.replace(matchSellerTerm, sellerTerm);

  const name = text.trim();
  if (Object.hasOwn(dictionary.productNames ?? {}, name)) {
    return text.replace(name, () => dictionary.productNames[name]);
  }

  const exact = dictionary.productOptions?.[name.toLowerCase()];
  if (exact) return text.replace(name, () => exact);
  const glossary = dictionary.productTerms;
  let translated = text;
  if (glossary) {
    if (!termPatterns.has(glossary)) {
      const phrases = Object.keys(glossary);
      termPatterns.set(glossary, new RegExp('\\b(?:' + phrases.join('|') + ')\\b', 'gi'));
    }
    translated = text.replace(termPatterns.get(glossary), (word) => glossary[word.toLowerCase()]);
    // Live options can contain Chinese color phrases alongside seller-specific codes.
    if (!localizedCategory) {
      translated = translated.replace(matchSellerTerm, (term) => glossary[sellerTerm(term)] ?? term);
    }
  }
  if (translated !== text) return translated;

  translated = text.replace(matchTerm, (word) => {
    const match = termIndex.find(([pattern]) => pattern.test(word));
    return match ? words[match[1]] : word;
  });
  return translated === text && localizedCategory ? localizedCategory + ' · ' + text : translated;
}
