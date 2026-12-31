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

const termIndex = terms.map(([pattern, index]) => [new RegExp('^' + pattern + '$', 'i'), index]);

const descriptors = new WeakMap();
function descriptorPattern(dictionary) {
  if (!descriptors.has(dictionary)) {
    const phrases = Object.keys(dictionary)
      .filter(key => /^@[a-z'-]+(?: [a-z'-]+)+$/.test(key))
      .map(key => key.slice(1)).sort((a,b) => b.length - a.length);
    phrases.push("[a-z]+(?:[-'][a-z]+)*");
    descriptors.set(dictionary, new RegExp('\\b(?:' + phrases.join('|') + ')\\b', 'gi'));
  }
  return descriptors.get(dictionary);
}
export function translateProduct(text, language, localizedCategory, dictionary = {}, id) {
  if (language !== 'en' && id && dictionary.productTitles?.[id]) return dictionary.productTitles[id];
  const words = vocabulary[language];
  if (!words) return text;

  const translated = text.replace(descriptorPattern(dictionary), (word) => {
    if (word === "Polo" && text.includes("Polo Ralph Lauren")) return word;
    const key = "@" + word.toLowerCase();
    if (Object.hasOwn(dictionary, key)) return dictionary[key];
    const match = termIndex.find(([pattern]) => pattern.test(word));
    return match ? words[match[1]] : word;
  });
  // Vendor-only titles still receive a local label without guessing a model or product type.
  return translated === text && localizedCategory ? localizedCategory + ' · ' + text : translated;
}

