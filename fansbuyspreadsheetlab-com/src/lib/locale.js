import exchange from '../data/exchange-rates.json';

export const keys = 'spreadsheet image guide help join search featured catalog categories buy style size details copy agents upload reference qc language currency'.split(' ');
export const languages = {
  en: ['English','USD','Spreadsheet|Image Search|Buying Guide|Help|Join Fansbuy|Search|Featured finds|Open the catalog|Shop by category|Buy on Fansbuy|Style|Size|Detail photos|Copy product link|Other platforms|Upload an image|Reference price|Warehouse QC photos|Language|Currency'],
  'zh-Hans': ['简体中文','CNY','商品表|图片搜索|购买指南|帮助|加入 Fansbuy|搜索|精选商品|打开商品目录|按分类浏览|在 Fansbuy 购买|款式|尺寸|细节照片|复制商品链接|其他购买平台|上传图片|参考价|仓库验货照片|语言|币种'],
  es: ['Español','EUR','Catálogo|Búsqueda por imagen|Guía de compra|Ayuda|Únete a Fansbuy|Buscar|Productos destacados|Abrir catálogo|Comprar por categoría|Comprar en Fansbuy|Estilo|Talla|Fotos de detalle|Copiar enlace del producto|Otras plataformas|Subir una imagen|Precio orientativo|Fotos de inspección|Idioma|Moneda'],
  fr: ['Français','EUR','Catalogue|Recherche par image|Guide d’achat|Aide|Rejoindre Fansbuy|Rechercher|Sélection|Ouvrir le catalogue|Acheter par catégorie|Acheter sur Fansbuy|Style|Taille|Photos de détail|Copier le lien du produit|Autres plateformes|Importer une image|Prix indicatif|Photos de contrôle|Langue|Devise'],
  de: ['Deutsch','EUR','Katalog|Bildersuche|Kaufanleitung|Hilfe|Bei Fansbuy anmelden|Suchen|Ausgewählte Produkte|Katalog öffnen|Nach Kategorie stöbern|Bei Fansbuy kaufen|Stil|Größe|Detailfotos|Produktlink kopieren|Andere Plattformen|Bild hochladen|Richtpreis|Fotos der Qualitätskontrolle|Sprache|Währung'],
  it: ['Italiano','EUR','Catalogo|Ricerca per immagini|Guida all’acquisto|Aiuto|Iscriviti a Fansbuy|Cerca|Prodotti in evidenza|Apri il catalogo|Sfoglia per categoria|Compra su Fansbuy|Stile|Taglia|Foto di dettaglio|Copia link del prodotto|Altre piattaforme|Carica un’immagine|Prezzo indicativo|Foto di controllo|Lingua|Valuta'],
  'pt-BR': ['Português','BRL','Catálogo|Pesquisa por imagem|Guia de compra|Ajuda|Cadastre-se na Fansbuy|Buscar|Produtos em destaque|Abrir catálogo|Comprar por categoria|Comprar na Fansbuy|Estilo|Tamanho|Fotos de detalhes|Copiar link do produto|Outras plataformas|Enviar uma imagem|Preço de referência|Fotos da inspeção|Idioma|Moeda'],
  ja: ['日本語','JPY','商品カタログ|画像検索|購入ガイド|ヘルプ|Fansbuyに登録|検索|注目の商品|カタログを開く|カテゴリーで探す|Fansbuyで購入|スタイル|サイズ|詳細写真|商品リンクをコピー|他の購入先|画像をアップロード|参考価格|倉庫検品写真|言語|通貨'],
  ko: ['한국어','KRW','상품 목록|이미지 검색|구매 가이드|도움말|Fansbuy 가입|검색|추천 상품|상품 목록 열기|카테고리별 보기|Fansbuy에서 구매|스타일|사이즈|상세 사진|상품 링크 복사|다른 플랫폼|이미지 업로드|참고 가격|창고 검수 사진|언어|통화'],
  nl: ['Nederlands','EUR','Catalogus|Zoeken op afbeelding|Koopgids|Help|Meld je aan bij Fansbuy|Zoeken|Uitgelichte producten|Catalogus openen|Winkelen per categorie|Kopen via Fansbuy|Stijl|Maat|Detailfoto’s|Productlink kopiëren|Andere platforms|Afbeelding uploaden|Richtprijs|Inspectiefoto’s|Taal|Valuta'],
  pl: ['Polski','PLN','Katalog|Wyszukiwanie obrazem|Poradnik zakupowy|Pomoc|Dołącz do Fansbuy|Szukaj|Polecane produkty|Otwórz katalog|Przeglądaj według kategorii|Kup w Fansbuy|Styl|Rozmiar|Zdjęcia szczegółów|Kopiuj link produktu|Inne platformy|Prześlij obraz|Cena orientacyjna|Zdjęcia kontroli jakości|Język|Waluta'],
  tr: ['Türkçe','TRY','Katalog|Görselle arama|Satın alma rehberi|Yardım|Fansbuy’a katıl|Ara|Öne çıkan ürünler|Kataloğu aç|Kategoriye göre göz at|Fansbuy’da satın al|Model|Beden|Detay fotoğrafları|Ürün bağlantısını kopyala|Diğer platformlar|Görsel yükle|Referans fiyat|Depo kontrol fotoğrafları|Dil|Para birimi'],
  id: ['Indonesia','IDR','Katalog|Pencarian gambar|Panduan belanja|Bantuan|Daftar Fansbuy|Cari|Produk pilihan|Buka katalog|Belanja menurut kategori|Beli di Fansbuy|Model|Ukuran|Foto detail|Salin tautan produk|Platform lain|Unggah gambar|Harga acuan|Foto pemeriksaan gudang|Bahasa|Mata uang'],
  ms: ['Melayu','MYR','Katalog|Carian imej|Panduan membeli|Bantuan|Sertai Fansbuy|Cari|Produk pilihan|Buka katalog|Semak mengikut kategori|Beli melalui Fansbuy|Gaya|Saiz|Foto butiran|Salin pautan produk|Platform lain|Muat naik imej|Harga rujukan|Foto pemeriksaan gudang|Bahasa|Mata wang'],
  th: ['ไทย','THB','แคตตาล็อก|ค้นหาด้วยภาพ|คู่มือการซื้อ|ช่วยเหลือ|สมัคร Fansbuy|ค้นหา|สินค้าแนะนำ|เปิดแคตตาล็อก|เลือกตามหมวดหมู่|ซื้อบน Fansbuy|แบบ|ขนาด|ภาพรายละเอียด|คัดลอกลิงก์สินค้า|แพลตฟอร์มอื่น|อัปโหลดภาพ|ราคาอ้างอิง|ภาพตรวจสอบสินค้า|ภาษา|สกุลเงิน'],
  hi: ['हिन्दी','INR','उत्पाद सूची|चित्र से खोजें|खरीदारी गाइड|सहायता|Fansbuy से जुड़ें|खोजें|चुनिंदा उत्पाद|सूची खोलें|श्रेणी के अनुसार देखें|Fansbuy पर खरीदें|शैली|आकार|विस्तृत फ़ोटो|उत्पाद लिंक कॉपी करें|अन्य प्लेटफ़ॉर्म|चित्र अपलोड करें|संदर्भ मूल्य|गोदाम निरीक्षण फ़ोटो|भाषा|मुद्रा'],
  sv: ['Svenska','SEK','Katalog|Bildsökning|Köpguide|Hjälp|Gå med i Fansbuy|Sök|Utvalda produkter|Öppna katalogen|Handla efter kategori|Köp via Fansbuy|Stil|Storlek|Detaljbilder|Kopiera produktlänk|Andra plattformar|Ladda upp en bild|Referenspris|Kontrollbilder|Språk|Valuta'],
  da: ['Dansk','DKK','Katalog|Billedsøgning|Købsguide|Hjælp|Tilmeld dig Fansbuy|Søg|Udvalgte produkter|Åbn kataloget|Handl efter kategori|Køb på Fansbuy|Stil|Størrelse|Detaljebilleder|Kopiér produktlink|Andre platforme|Upload et billede|Vejledende pris|Kontrolbilleder|Sprog|Valuta'],
  nb: ['Norsk','NOK','Katalog|Bildesøk|Kjøpsguide|Hjelp|Bli med på Fansbuy|Søk|Utvalgte produkter|Åpne katalogen|Handle etter kategori|Kjøp via Fansbuy|Stil|Størrelse|Detaljbilder|Kopier produktlenken|Andre plattformer|Last opp et bilde|Referansepris|Kontrollbilder|Språk|Valuta'],
  cs: ['Čeština','CZK','Katalog|Vyhledávání obrázkem|Nákupní průvodce|Nápověda|Přidejte se k Fansbuy|Hledat|Vybrané zboží|Otevřít katalog|Procházet podle kategorií|Koupit na Fansbuy|Styl|Velikost|Detailní fotografie|Kopírovat odkaz na produkt|Další platformy|Nahrát obrázek|Orientační cena|Fotografie z kontroly|Jazyk|Měna'],
  hu: ['Magyar','HUF','Katalógus|Képkeresés|Vásárlási útmutató|Súgó|Csatlakozz a Fansbuyhoz|Keresés|Kiemelt termékek|Katalógus megnyitása|Böngészés kategória szerint|Vásárlás a Fansbuyon|Stílus|Méret|Részletfotók|Terméklink másolása|Más platformok|Kép feltöltése|Tájékoztató ár|Raktári ellenőrzési fotók|Nyelv|Pénznem'],
  ro: ['Română','RON','Catalog|Căutare după imagine|Ghid de cumpărare|Ajutor|Înscrie-te pe Fansbuy|Caută|Produse recomandate|Deschide catalogul|Vezi categoriile|Cumpără pe Fansbuy|Stil|Mărime|Fotografii de detaliu|Copiază linkul produsului|Alte platforme|Încarcă o imagine|Preț orientativ|Fotografii de verificare|Limbă|Monedă']
};
export const euroRates = exchange.rates;
export const ratesDate = exchange.date;
const mainCnyPerUsd = 7.26;
export function money(amount, language = 'en', currency = 'USD') {
  const cny = Number(amount);
  const value = currency === 'USD' ? Number((cny / mainCnyPerUsd).toFixed(2)) : cny * euroRates[currency] / euroRates.CNY;
  return new Intl.NumberFormat(language, { style: 'currency', currency }).format(value);
}
