"""Keep prior USFans interface translations used by this preview and add the new controls."""
import json
from pathlib import Path

new_labels = [
    'Featured finds', 'Browse categories', 'View all products', 'Search by image',
    'Detail photos', 'Style', 'Color', 'Size', 'Copy product link', 'Pause', 'Play',
    'Previous', 'Next', 'Sort by', 'Latest', 'Popular', 'Price low to high', 'Price high to low',
    'Find products by name, Weidian ID or photo.', 'Try “sneakers”, “hoodie” or 7869640565',
]
rows = {
'zh-CN':'精选商品|浏览分类|查看全部商品|图片搜索|细节照片|款式|颜色|尺寸|复制商品链接|暂停|播放|上一页|下一页|排序|最新|热门|价格从低到高|价格从高到低|按名称、微店编号或图片找商品。|试试「运动鞋」「连帽衫」或 7869640565',
'es':'Productos destacados|Explorar categorías|Ver todos los productos|Buscar por imagen|Fotos de detalle|Estilo|Color|Talla|Copiar enlace del producto|Pausar|Reproducir|Anterior|Siguiente|Ordenar por|Más recientes|Más populares|Precio de menor a mayor|Precio de mayor a menor|Busca por nombre, ID de Weidian o foto.|Prueba «zapatillas», «sudadera» o 7869640565',
'fr':'Articles en vedette|Parcourir les catégories|Voir tous les produits|Rechercher par image|Photos de détail|Style|Couleur|Taille|Copier le lien du produit|Pause|Lecture|Précédent|Suivant|Trier par|Plus récents|Populaires|Prix croissant|Prix décroissant|Recherchez par nom, identifiant Weidian ou photo.|Essayez « baskets », « sweat » ou 7869640565',
'de':'Ausgewählte Produkte|Kategorien durchsuchen|Alle Produkte ansehen|Bildersuche|Detailfotos|Stil|Farbe|Größe|Produktlink kopieren|Pause|Abspielen|Zurück|Weiter|Sortieren nach|Neueste|Beliebt|Preis aufsteigend|Preis absteigend|Suche nach Name, Weidian-ID oder Foto.|Probiere „Sneaker“, „Hoodie“ oder 7869640565',
'it':'Prodotti in evidenza|Sfoglia le categorie|Vedi tutti i prodotti|Cerca per immagine|Foto di dettaglio|Stile|Colore|Taglia|Copia link del prodotto|Pausa|Riproduci|Indietro|Avanti|Ordina per|Più recenti|Popolari|Prezzo crescente|Prezzo decrescente|Cerca per nome, ID Weidian o foto.|Prova «sneakers», «felpa» o 7869640565',
'pt':'Produtos em destaque|Explorar categorias|Ver todos os produtos|Pesquisar por imagem|Fotos de detalhe|Estilo|Cor|Tamanho|Copiar link do produto|Pausar|Reproduzir|Anterior|Seguinte|Ordenar por|Mais recentes|Populares|Preço crescente|Preço decrescente|Pesquise por nome, ID Weidian ou foto.|Experimente «tênis», «moletom» ou 7869640565',
'nl':'Uitgelichte producten|Categorieën bekijken|Alle producten bekijken|Zoeken op afbeelding|Detailfoto’s|Stijl|Kleur|Maat|Productlink kopiëren|Pauzeren|Afspelen|Vorige|Volgende|Sorteren op|Nieuwste|Populair|Prijs laag naar hoog|Prijs hoog naar laag|Zoek op naam, Weidian-ID of foto.|Probeer ‘sneakers’, ‘hoodie’ of 7869640565',
'pl':'Polecane produkty|Przeglądaj kategorie|Zobacz wszystkie produkty|Szukaj obrazem|Zdjęcia szczegółowe|Styl|Kolor|Rozmiar|Kopiuj link do produktu|Wstrzymaj|Odtwórz|Wstecz|Dalej|Sortuj według|Najnowsze|Popularne|Cena rosnąco|Cena malejąco|Szukaj według nazwy, identyfikatora Weidian lub zdjęcia.|Wpisz „sneakers”, „hoodie” lub 7869640565',
'ru':'Избранные товары|Категории|Все товары|Поиск по изображению|Детальные фото|Фасон|Цвет|Размер|Скопировать ссылку на товар|Пауза|Воспроизвести|Назад|Далее|Сортировать по|Новые|Популярные|Сначала дешевле|Сначала дороже|Поиск по названию, ID Weidian или фото.|Попробуйте «кроссовки», «худи» или 7869640565',
'uk':'Рекомендовані товари|Категорії|Усі товари|Пошук за зображенням|Детальні фото|Фасон|Колір|Розмір|Копіювати посилання на товар|Пауза|Відтворити|Назад|Далі|Сортувати за|Нові|Популярні|Від дешевих до дорогих|Від дорогих до дешевих|Шукайте за назвою, ID Weidian або фото.|Спробуйте «кросівки», «худі» або 7869640565',
'tr':'Öne çıkan ürünler|Kategorilere göz at|Tüm ürünleri gör|Görselle ara|Detay fotoğrafları|Stil|Renk|Beden|Ürün bağlantısını kopyala|Duraklat|Oynat|Önceki|Sonraki|Sırala|En yeni|Popüler|Artan fiyat|Azalan fiyat|Ad, Weidian kimliği veya fotoğrafla ara.|“Sneakers”, “hoodie” veya 7869640565 yazın',
'ar':'منتجات مميزة|تصفح الفئات|عرض جميع المنتجات|بحث بالصورة|صور التفاصيل|النمط|اللون|المقاس|نسخ رابط المنتج|إيقاف مؤقت|تشغيل|السابق|التالي|ترتيب حسب|الأحدث|الأكثر رواجًا|السعر من الأقل إلى الأعلى|السعر من الأعلى إلى الأقل|ابحث بالاسم أو رقم Weidian أو الصورة.|جرّب «sneakers» أو «hoodie» أو 7869640565',
'ja':'おすすめ商品|カテゴリーを探す|すべての商品を見る|画像検索|詳細写真|スタイル|カラー|サイズ|商品リンクをコピー|一時停止|再生|前へ|次へ|並べ替え|新着|人気|価格の安い順|価格の高い順|商品名、Weidian ID、写真で検索できます。|「スニーカー」「パーカー」または 7869640565',
'ko':'추천 상품|카테고리 둘러보기|모든 상품 보기|이미지 검색|상세 사진|스타일|색상|사이즈|상품 링크 복사|일시 정지|재생|이전|다음|정렬 기준|최신순|인기순|낮은 가격순|높은 가격순|상품명, Weidian ID 또는 사진으로 검색하세요.|‘운동화’, ‘후드’ 또는 7869640565',
'vi':'Sản phẩm nổi bật|Duyệt danh mục|Xem tất cả sản phẩm|Tìm bằng hình ảnh|Ảnh chi tiết|Kiểu dáng|Màu sắc|Kích cỡ|Sao chép liên kết sản phẩm|Tạm dừng|Phát|Trước|Sau|Sắp xếp theo|Mới nhất|Phổ biến|Giá tăng dần|Giá giảm dần|Tìm theo tên, ID Weidian hoặc ảnh.|Thử “giày”, “áo hoodie” hoặc 7869640565',
'th':'สินค้าแนะนำ|ดูหมวดหมู่|ดูสินค้าทั้งหมด|ค้นหาด้วยรูปภาพ|ภาพรายละเอียด|สไตล์|สี|ขนาด|คัดลอกลิงก์สินค้า|หยุดชั่วคราว|เล่น|ก่อนหน้า|ถัดไป|เรียงตาม|ใหม่ล่าสุด|ยอดนิยม|ราคาต่ำไปสูง|ราคาสูงไปต่ำ|ค้นหาด้วยชื่อ รหัส Weidian หรือรูปภาพ|ลอง “รองเท้า” “ฮู้ดดี้” หรือ 7869640565',
'id':'Produk pilihan|Jelajahi kategori|Lihat semua produk|Cari dengan gambar|Foto detail|Gaya|Warna|Ukuran|Salin tautan produk|Jeda|Putar|Sebelumnya|Berikutnya|Urutkan menurut|Terbaru|Populer|Harga terendah|Harga tertinggi|Cari berdasarkan nama, ID Weidian, atau foto.|Coba “sneakers”, “hoodie”, atau 7869640565',
'ms':'Produk pilihan|Layari kategori|Lihat semua produk|Cari dengan imej|Foto terperinci|Gaya|Warna|Saiz|Salin pautan produk|Jeda|Mainkan|Sebelumnya|Seterusnya|Isih mengikut|Terkini|Popular|Harga terendah|Harga tertinggi|Cari mengikut nama, ID Weidian atau foto.|Cuba “sneakers”, “hoodie” atau 7869640565',
'hi':'चुनिंदा उत्पाद|श्रेणियाँ देखें|सभी उत्पाद देखें|फ़ोटो से खोजें|विस्तृत तस्वीरें|स्टाइल|रंग|साइज़|उत्पाद लिंक कॉपी करें|रोकें|चलाएँ|पिछला|अगला|क्रमबद्ध करें|नवीनतम|लोकप्रिय|कम से अधिक कीमत|अधिक से कम कीमत|नाम, Weidian आईडी या तस्वीर से खोजें।|“स्नीकर्स”, “हुडी” या 7869640565 आज़माएँ',
'sv':'Utvalda produkter|Bläddra bland kategorier|Visa alla produkter|Sök med bild|Detaljbilder|Stil|Färg|Storlek|Kopiera produktlänk|Pausa|Spela|Föregående|Nästa|Sortera efter|Nyast|Populärt|Lägsta pris|Högsta pris|Sök efter namn, Weidian-ID eller foto.|Prova ”sneakers”, ”hoodie” eller 7869640565',
'ro':'Produse recomandate|Explorează categoriile|Vezi toate produsele|Caută după imagine|Fotografii de detaliu|Stil|Culoare|Mărime|Copiază linkul produsului|Pauză|Redă|Anterior|Următor|Sortează după|Cele mai noi|Populare|Preț crescător|Preț descrescător|Caută după nume, ID Weidian sau fotografie.|Încearcă „pantofi”, „hanorac” sau 7869640565',
}
aliases = {
 'Buy on USFans':'Buy on USFans →', 'Image Search':'Image search', 'Buying Guide':'How to buy', 'Buying guide':'How to buy',
 'Browse spreadsheet':'Browse the spreadsheet', 'Back to spreadsheet':'Browse the spreadsheet',
 'Other buying platforms':'Other buying agents ▾','FindSpreadsheet QC photos':'FindSpreadsheet QC',
 'USFans spreadsheet FAQ':'USFans FAQ: QC, shipping & buying.',
 'FindSpreadsheet catalog':'Search the USFans spreadsheet', 'FindSpreadsheet image index':'Image search',
 'Hoodies & sweaters':'Sweatshirts', 'T-shirts':'T-Shirts', 'Pants & shorts':'Pants/Shorts',
 'Jerseys':'Jersey', 'Short sets':'Short Sets','Other finds':'Other Stuff',
 'Review the warehouse inspection':'Check the warehouse photos before shipping',
 'Read the buying guide':'Read the USFans buying guide →',
 'Have a photo of the item?':'Choose a photo to search the catalog.',
 'Open image search':'Image search →','Find similar products':'Search the full catalog by image',
 'Does the listed price include shipping?':'Does the product price include international shipping?',
 'View source listing':'Compare agents on original listing →','Search products':'Search all products',
 'Check available options on the purchase page.':'Choose the exact style, size and quantity',
 'FindSpreadsheet QC could not be checked right now.':'Main-site QC could not be checked at this time.',
 'FindSpreadsheet has no public QC photos for this item.':'No QC photos are currently available in the main-site source for this item.',
 'From a find to your first order':'Your first USFans order',
}
source = '\n'.join(p.read_text() for base in ['src/pages','src/components','src/lib'] for p in Path(base).glob('*') if p.is_file())
for lang,row in rows.items():
    path = Path(f'public/data/locales/{lang}.json')
    original = json.loads(path.read_text())
    mapped = {key:value for key,value in original.items() if key in source and isinstance(value,str)}
    for label, old in aliases.items():
        if old in original: mapped[label] = original[old].removesuffix(' →').removesuffix(' ▾')
    mapped.update(dict(zip(new_labels,row.split('|'),strict=True)))
    if lang=='zh-CN':
        mapped.update({
            'Language':'语言','Currency':'币种','Join USFans':'注册 USFans','How to buy on USFans':'如何在 USFans 购买',
            'Buy on USFans':'在 USFans 上购买','Other buying platforms':'其他代购平台','View source listing':'查看商品来源',
            'FindSpreadsheet catalog':'FindSpreadsheet 商品目录','Browse the spreadsheet':'浏览商品目录',
            'Reference price. Confirm the exact variant and shipping quote on USFans.':'参考价格。具体款式和运费请以 USFans 为准。',
            'FindSpreadsheet snapshot data.':'显示 FindSpreadsheet 商品快照。',
            'Check available options on the purchase page.':'请在购买页查看可选款式和尺寸。',
            'Product link copied.':'已复制商品链接。',
            'Choose or paste a JPG, PNG, WebP or AVIF image (up to 10 MB)':'选择或粘贴 JPG、PNG、WebP 或 AVIF 图片（最多 10 MB）',
            'Search by product name or Weidian ID. Prices are converted from FindSpreadsheet’s CNY reference prices.':'使用商品名或微店编号搜索。价格按 FindSpreadsheet 人民币参考价换算。',
            'Follow a FindSpreadsheet product from the catalog to the USFans purchase page.':'了解如何从 FindSpreadsheet 商品目录进入 USFans 购买页。',
            'Check the listing, choose a color and size, then review warehouse QC and your shipping quote on USFans.':'查看商品、选择颜色和尺寸，然后在 USFans 核对验货照片和运费。',
            'Choose a clear photo to find similar items in the FindSpreadsheet product catalog. The comparison runs on your device.':'选择一张清晰照片，在 FindSpreadsheet 目录里查找相似商品。比对在你的设备上完成。',
            'Upload a clear product photo to find visually similar listings in the catalog.':'上传清晰商品图片，在目录中查找相似款式。',
        })
    path.write_text(json.dumps(mapped,ensure_ascii=False,separators=(',',':'))+'\n')
