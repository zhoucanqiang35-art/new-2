import featuredTitles from '../data/featured-titles.json';

const categoryIds = ['shoes', 'hoodies-sweaters', 't-shirts', 'jackets', 'accessories', 'electronics', 'pants-shorts', 'sets', 'headwear', 'jersey', 'other-stuff'];
const categoryRows = {
  en: 'Shoes|Hoodies|T-Shirts|Jackets|Accessories|Electronics|Pants & Shorts|Matching Sets|Headwear|Jerseys|Other Finds',
  de: 'Schuhe|Hoodies|T-Shirts|Jacken|Accessoires|Elektronik|Hosen und Shorts|Sets|Kopfbedeckungen|Trikots|Weitere Artikel',
  fr: 'Chaussures|Sweats à capuche|T-shirts|Vestes|Accessoires|Électronique|Pantalons et shorts|Ensembles|Couvre-chefs|Maillots|Autres articles',
  es: 'Calzado|Sudaderas|Camisetas|Chaquetas|Accesorios|Electrónica|Pantalones y shorts|Conjuntos|Sombreros y gorras|Camisetas deportivas|Otros artículos',
  it: 'Scarpe|Felpe|Magliette|Giacche|Accessori|Elettronica|Pantaloni e shorts|Completi|Copricapi|Maglie sportive|Altri articoli',
  nl: 'Schoenen|Hoodies|T-shirts|Jassen|Accessoires|Elektronica|Broeken en shorts|Sets|Hoofddeksels|Sportshirts|Overige artikelen',
  pt: 'Calçados|Moletons|Camisetas|Jaquetas|Acessórios|Eletrônicos|Calças e shorts|Conjuntos|Chapéus e bonés|Camisetas esportivas|Outros artigos',
  pl: 'Buty|Bluzy z kapturem|Koszulki|Kurtki|Akcesoria|Elektronika|Spodnie i szorty|Komplety|Nakrycia głowy|Koszulki sportowe|Inne produkty',
  sv: 'Skor|Huvtröjor|T-shirts|Jackor|Accessoarer|Elektronik|Byxor och shorts|Set|Huvudbonader|Matchtröjor|Övriga produkter',
  'zh-CN': '鞋类|连帽衫|T 恤|夹克|配饰|电子产品|长裤和短裤|套装|帽饰|球衣|其他商品',
  da: 'Sko|Hættetrøjer|T-shirts|Jakker|Tilbehør|Elektronik|Bukser og shorts|Sæt|Hovedbeklædning|Spillertrøjer|Andre varer',
  fi: 'Kengät|Hupparit|T-paidat|Takit|Asusteet|Elektroniikka|Housut ja shortsit|Asukokonaisuudet|Päähineet|Pelipaidat|Muut tuotteet',
  ru: 'Обувь|Худи|Футболки|Куртки|Аксессуары|Электроника|Брюки и шорты|Комплекты|Головные уборы|Спортивные майки|Прочие товары',
  uk: 'Взуття|Худі|Футболки|Куртки|Аксесуари|Електроніка|Штани й шорти|Комплекти|Головні убори|Спортивні футболки|Інші товари',
  tr: 'Ayakkabı|Kapüşonlu üstler|Tişörtler|Ceketler|Aksesuarlar|Elektronik|Pantolon ve şortlar|Takımlar|Şapkalar|Formalar|Diğer ürünler',
  ar: 'أحذية|سترات بغطاء رأس|قمصان قصيرة الأكمام|سترات|إكسسوارات|إلكترونيات|بناطيل وسراويل قصيرة|أطقم|قبعات|قمصان رياضية|منتجات أخرى',
  hi: 'जूते|हुडी|टी-शर्ट|जैकेट|ऐक्सेसरीज़|इलेक्ट्रॉनिक्स|पैंट और शॉर्ट्स|सेट|टोपियाँ|जर्सियाँ|अन्य उत्पाद',
  id: 'Sepatu|Hoodie|Kaus|Jaket|Aksesori|Elektronik|Celana panjang dan pendek|Setelan|Topi|Jersi|Produk lainnya',
  vi: 'Giày|Áo hoodie|Áo thun|Áo khoác|Phụ kiện|Đồ điện tử|Quần dài và quần short|Bộ đồ|Mũ|Áo đấu|Sản phẩm khác',
  th: 'รองเท้า|เสื้อฮู้ด|เสื้อยืด|แจ็กเก็ต|เครื่องประดับ|อุปกรณ์อิเล็กทรอนิกส์|กางเกงขายาวและขาสั้น|ชุดเข้าคู่|หมวก|เสื้อกีฬา|สินค้าอื่น ๆ',
  ja: 'シューズ|パーカー|Tシャツ|ジャケット|アクセサリー|電子機器|パンツ・ショーツ|セットアップ|帽子|ユニフォーム|その他の商品',
  ko: '신발|후드티|티셔츠|재킷|액세서리|전자제품|바지 및 반바지|세트|모자|유니폼|기타 상품',
};

const categoryLabels = Object.fromEntries(Object.entries(categoryRows).map(([code, row]) => [code, row.split('|')]));
export function categoryLabel(id, code) {
  return (categoryLabels[code] ?? categoryLabels.en)[categoryIds.indexOf(id)];
}

const exampleTitle = {
  'zh-CN': '联名防滑沙滩洞洞鞋', de: 'Rutschfeste Strandclogs aus einer Kooperation', fr: 'Sabots de plage antidérapants en collaboration',
  es: 'Zuecos de playa antideslizantes de colaboración', it: 'Zoccoli da spiaggia antiscivolo in collaborazione', nl: 'Antislip strandklompen uit een samenwerking',
  pt: 'Tamancos de praia antiderrapantes de colaboração', pl: 'Antypoślizgowe klapki plażowe z kolekcji specjalnej',
  sv: 'Halksäkra strandtofflor från ett samarbete', da: 'Skridsikre strandtræsko fra et samarbejde', fi: 'Pitopohjaiset rantaclogit yhteistyömallistosta',
  ru: 'Нескользящие пляжные сабо из совместной коллекции', uk: 'Нековзкі пляжні сабо зі спільної колекції',
  tr: 'İş birliği koleksiyonundan kaymaz plaj terlikleri', ar: 'قباقيب شاطئية مانعة للانزلاق من مجموعة تعاونية',
  hi: 'साझा कलेक्शन के फिसलनरोधी बीच क्लॉग', id: 'Klog pantai antiselip edisi kolaborasi',
  vi: 'Dép sục đi biển chống trượt phiên bản hợp tác', th: 'รองเท้าคล็อกชายหาดกันลื่นรุ่นคอลแลบ',
  ja: 'コラボモデルの滑りにくいビーチクロッグ', ko: '협업 컬렉션 미끄럼 방지 비치 클로그',
};

const cachedChineseTitles = {
  '7857789312': 'Dream Batch 运动鞋', '7868738327': '连帽防风夹克', '7872637222': '刺绣网眼卡车帽', '7872190208': '头戴式耳机 WH1000XM',
  '7854168601': 'MIND001 户外按摩洞洞鞋', '7869064925': '灰色全拉链连帽衫套装', '7868323273': '刺绣圆领 T 恤', '7871385738': 'Invictus 香水 154A23-2C',
  '7854233839': '休闲拖鞋 BJ016', '7871766314': '跑步 T 恤与短裤套装', '7869731727': '徽标罗纹针织帽', '7869696051': '球形图案中筒袜',
  '7871752518': '轻薄拉链运动夹克', '7871337398': '短袖纽扣衬衫', '7868746335': '半拉链足球训练上衣', '7872229666': '多色头戴式耳机',
};

const retroSneakerTitles = {
  de: 'Adidas Retro-Sneaker', fr: 'Baskets rétro Adidas', es: 'Zapatillas retro Adidas',
  it: 'Sneaker rétro Adidas', nl: 'Adidas retro-sneakers', pt: 'Tênis retrô Adidas',
  pl: 'Buty sportowe Adidas w stylu retro', sv: 'Adidas retrosneakers', 'zh-CN': '阿迪达斯复古运动鞋',
  da: 'Adidas retro-sneakers', fi: 'Adidas-retrolenkkarit', ru: 'Кроссовки Adidas в стиле ретро',
  uk: 'Кросівки Adidas у стилі ретро', tr: 'Adidas retro spor ayakkabı', ar: 'أحذية أديداس رياضية بطراز كلاسيكي',
  hi: 'एडिडास रेट्रो स्नीकर्स', id: 'Sepatu kets retro Adidas', vi: 'Giày thể thao Adidas phong cách retro',
  th: 'รองเท้าผ้าใบ Adidas สไตล์เรโทร', ja: 'アディダスのレトロスニーカー', ko: '아디다스 레트로 스니커즈',
};

const featuredIndex = new Map(featuredTitles.ids.map((id, index) => [id, index]));
const featuredLanguages = Object.fromEntries(Object.entries(featuredTitles.rows).map(([code, row]) => [code, row.split('|')]));

const fullCatalogTitles = new Map();

export function registerCatalogTitles(code, titles) {
  if (code !== 'en') fullCatalogTitles.set(code, titles);
}

export function storedProductTitle(id, code) {
  if (id === '7850745058') return retroSneakerTitles[code];
  const index = featuredIndex.get(id);
  if (index !== undefined && featuredLanguages[code]) return featuredLanguages[code][index];
  if (id === '7857237924') return exampleTitle[code];
  if (code === 'zh-CN' && cachedChineseTitles[id]) return cachedChineseTitles[id];
  return fullCatalogTitles.get(code)?.[id];
}
