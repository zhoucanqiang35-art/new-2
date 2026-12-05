import { readFile, writeFile } from 'node:fs/promises';
import { orderSteps, searchAlternatives } from '../src/lib/buying-guide.mjs';

// Titles and concise instructions for the main ordering steps.
const copies = {
  'zh-CN': [
    '在 USFans Sheet Lab 找商品|打开 USFans 商品页|选择款式、尺寸和数量|确认订单和商品费用|发货前检查验货照片|提交包裹并确认国际运费|查看包裹物流|确认收货',
    '在首页搜索商品名或微店编号，也可上传照片查找。|核对详情页编号，点击「在 USFans 上购买」。|选择款式、尺寸和数量，再加购物车或立即购买。|核对商品费用、中国境内运费和可选服务后付款。|商品入库后，在 USFans 仓库查看颜色、尺寸和状况。图为本站公开验货示例。|在仓库选商品、填地址、选路线，确认国际运费预付款后支付。|发货后进入用户中心的包裹页面查看物流。|包裹送达后确认收货。如有问题，在包裹页面申请售后。',
    '从找商品到收货|打开完整购买指南|USFans 官方指南|USFans Sheet Lab 实操截图',
  ],
  es:[
    'Encuentra el producto|Abre el anuncio en USFans|Elige estilo, talla y cantidad|Revisa y paga el pedido|Revisa las fotos del almacén|Envía el paquete y revisa el coste|Rastrea el paquete|Confirma la entrega',
    'Busca por nombre, ID de Weidian o foto. Abre un resultado.|Verifica el ID y pulsa Comprar en USFans.|Elige las opciones y añade al carrito o compra ahora.|Revisa el coste del artículo, el envío nacional y los extras.|Comprueba la talla, el color y el estado en el almacén tras la llegada.|Selecciona los artículos, indica tu dirección y revisa el depósito de envío internacional.|Consulta el estado en Paquetes después del envío.|Confirma la recepción en Paquetes y solicita asistencia allí si hace falta.',
    'De la búsqueda a la entrega|Abrir la guía completa|Guía oficial de USFans|Captura de USFans Sheet Lab',
  ],
  fr:[
    'Trouvez un produit|Ouvrez la fiche sur USFans|Choisissez le style, la taille et la quantité|Vérifiez et payez la commande|Vérifiez les photos de l’entrepôt|Soumettez le colis et vérifiez le tarif|Suivez le colis|Confirmez la livraison',
    'Recherchez par nom, identifiant Weidian ou photo, puis ouvrez un résultat.|Vérifiez l’identifiant, puis achetez sur USFans.|Choisissez les options, puis ajoutez au panier ou achetez maintenant.|Vérifiez le prix, la livraison locale et les services avant de payer.|Dans l’entrepôt, contrôlez la couleur, les dimensions et l’état.|Sélectionnez les articles, l’adresse et le transporteur. Vérifiez l’acompte international.|Après l’expédition, consultez la rubrique Colis.|Confirmez la réception dans Colis et utilisez le service après-vente si nécessaire.',
    'De la recherche à la livraison|Ouvrir le guide complet|Guide officiel USFans|Capture de USFans Sheet Lab',
  ],
  de:[
    'Produkt finden|Angebot auf USFans öffnen|Stil, Größe und Menge wählen|Bestellung prüfen und bezahlen|Lagerfotos prüfen|Paket einreichen und Versandkosten prüfen|Paket verfolgen|Lieferung bestätigen',
    'Suche nach Produktname, Weidian-ID oder Foto und öffne einen Treffer.|Prüfe die ID und klicke auf Bei USFans kaufen.|Wähle die Optionen und lege den Artikel in den Warenkorb oder kaufe sofort.|Prüfe Artikelpreis, Inlandsversand und Zusatzleistungen.|Prüfe nach Eingang im Lager Farbe, Maße und Zustand.|Wähle Artikel, Adresse und Versandweg. Prüfe die internationale Anzahlung.|Öffne nach dem Versand den Bereich Pakete.|Bestätige den Empfang oder nutze dort den Kundendienst.',
    'Von der Suche bis zur Lieferung|Vollständige Kaufanleitung öffnen|Offizielle USFans-Anleitung|Screenshot von USFans Sheet Lab',
  ],
  it:[
    'Trova un prodotto|Apri la scheda su USFans|Scegli stile, taglia e quantità|Controlla e paga l’ordine|Controlla le foto del magazzino|Invia il pacco e verifica il costo|Segui il pacco|Conferma la consegna',
    'Cerca per nome, ID Weidian o foto e apri un risultato.|Controlla l’ID e seleziona Acquista su USFans.|Scegli le opzioni e aggiungi al carrello o acquista ora.|Verifica prezzo, spedizione locale e servizi aggiuntivi.|In magazzino controlla colore, misure e condizioni.|Seleziona gli articoli, inserisci l’indirizzo e verifica l’anticipo di spedizione internazionale.|Dopo la partenza, segui lo stato nella sezione Pacchi.|Conferma la ricezione in Pacchi o contatta l’assistenza.',
    'Dalla ricerca alla consegna|Apri la guida completa|Guida ufficiale USFans|Schermata di USFans Sheet Lab',
  ],
  pt:[
    'Encontre um produto|Abra o anúncio no USFans|Escolha estilo, tamanho e quantidade|Revise e pague a encomenda|Confira as fotos do armazém|Envie o pacote e confira o custo|Rastreie o pacote|Confirme a entrega',
    'Pesquise por nome, ID Weidian ou foto e abra um resultado.|Confirme o ID e selecione Comprar no USFans.|Escolha as opções e adicione ao carrinho ou compre agora.|Confira o preço, a entrega local e os serviços adicionais.|No armazém, verifique cor, medidas e estado do item.|Escolha os itens, o endereço e a rota. Confira o depósito de envio internacional.|Depois do envio, acompanhe o estado na área de pacotes.|Confirme a receção ou solicite assistência nessa área.',
    'Da pesquisa à entrega|Abrir o guia completo|Guia oficial do USFans|Captura do USFans Sheet Lab',
  ],
  nl:[
    'Zoek een product|Open de aanbieding op USFans|Kies stijl, maat en aantal|Controleer en betaal de bestelling|Bekijk de magazijnfoto’s|Dien het pakket in en controleer de kosten|Volg het pakket|Bevestig levering',
    'Zoek op naam, Weidian-ID of foto en open een resultaat.|Controleer de ID en klik op Kopen op USFans.|Kies de opties en voeg toe aan je winkelwagen of koop meteen.|Controleer artikelprijs, lokale verzending en extra’s.|Controleer kleur, afmetingen en staat in het magazijn.|Kies artikelen, adres en bezorgoptie. Controleer het internationale voorschot.|Volg het pakket na verzending onder Pakketten.|Bevestig ontvangst onder Pakketten of vraag daar om hulp.',
    'Van zoeken tot bezorgen|Open de volledige koopgids|Officiële USFans-gids|Screenshot van USFans Sheet Lab',
  ],
  pl:[
    'Znajdź produkt|Otwórz ofertę w USFans|Wybierz styl, rozmiar i liczbę sztuk|Sprawdź i opłać zamówienie|Sprawdź zdjęcia z magazynu|Zgłoś paczkę i sprawdź koszt wysyłki|Śledź paczkę|Potwierdź dostawę',
    'Szukaj według nazwy, ID Weidian lub zdjęcia i otwórz wynik.|Sprawdź ID i wybierz zakup w USFans.|Wybierz opcje, dodaj do koszyka lub kup od razu.|Sprawdź koszt produktu, dostawy lokalnej i usług dodatkowych.|Sprawdź w magazynie kolor, wymiary i stan produktu.|Wybierz produkty, adres i trasę. Sprawdź zaliczkę na wysyłkę międzynarodową.|Po wysłaniu sprawdź postęp w sekcji paczek.|Potwierdź odbiór lub skontaktuj się z obsługą w sekcji paczek.',
    'Od wyszukania do dostawy|Otwórz pełny poradnik|Oficjalny poradnik USFans|Zrzut ekranu USFans Sheet Lab',
  ],
  ru:[
    'Найдите товар|Откройте товар на USFans|Выберите фасон, размер и количество|Проверьте и оплатите заказ|Посмотрите фото со склада|Оформите посылку и проверьте стоимость|Отследите посылку|Подтвердите доставку',
    'Ищите по названию, ID Weidian или фото и откройте результат.|Проверьте ID и нажмите кнопку покупки на USFans.|Выберите параметры и добавьте товар в корзину или купите сразу.|Проверьте цену, доставку по Китаю и дополнительные услуги.|На складе проверьте цвет, размеры и состояние товара.|Выберите товары, адрес и способ доставки. Проверьте аванс за международную доставку.|После отправки откройте раздел посылок.|Подтвердите получение или обратитесь за помощью через карточку посылки.',
    'От поиска до доставки|Открыть полное руководство|Официальное руководство USFans|Снимок USFans Sheet Lab',
  ],
  uk:[
    'Знайдіть товар|Відкрийте товар на USFans|Виберіть фасон, розмір і кількість|Перевірте й оплатіть замовлення|Перегляньте складські фото|Оформіть посилку й перевірте вартість|Відстежте посилку|Підтвердьте доставку',
    'Шукайте за назвою, ID Weidian чи фото та відкрийте результат.|Звірте ID та натисніть кнопку покупки на USFans.|Виберіть параметри та додайте до кошика або купіть одразу.|Перевірте ціну, доставку в Китаї та додаткові послуги.|Перегляньте колір, розміри та стан у розділі складу.|Виберіть товари, адресу й спосіб доставки. Перевірте передоплату за міжнародну доставку.|Після відправлення відкрийте розділ посилок.|Підтвердьте отримання або зверніться по допомогу через посилку.',
    'Від пошуку до доставки|Відкрити повний посібник|Офіційний посібник USFans|Знімок USFans Sheet Lab',
  ],
  tr:[
    'Ürün bul|USFans ilanını aç|Stil, beden ve miktar seç|Siparişi kontrol et ve öde|Depo fotoğraflarına bak|Paketi gönder ve ücreti incele|Paketi takip et|Teslimatı onayla',
    'Ad, Weidian kimliği veya fotoğrafla arayıp bir sonucu aç.|Kimliği doğrula ve USFans’ta satın al seçeneğini seç.|Seçenekleri belirle, sepete ekle veya hemen satın al.|Ürün tutarı, yerel kargo ve ek hizmetleri kontrol et.|Ürün depoya ulaştığında rengi, ölçüleri ve durumu kontrol et.|Ürünleri, adresi ve rotayı seç. Uluslararası kargo avansını kontrol et.|Gönderimden sonra paketler bölümünde duruma bak.|Teslim almayı onayla veya paket üzerinden destek iste.',
    'Aramadan teslimata|Alışveriş kılavuzunu aç|Resmî USFans kılavuzu|USFans Sheet Lab ekran görüntüsü',
  ],
  ar:[
    'اعثر على المنتج|افتح صفحة المنتج على USFans|اختر النمط والمقاس والكمية|راجع الطلب وادفع|افحص صور المستودع|أرسل الطرد وراجع تكلفة الشحن|تتبّع الطرد|أكّد الاستلام',
    'ابحث بالاسم أو رقم Weidian أو الصورة وافتح إحدى النتائج.|تحقق من الرقم واضغط على الشراء عبر USFans.|حدد الخيارات وأضف المنتج إلى السلة أو اشترِ الآن.|راجع السعر والشحن المحلي والخدمات الإضافية قبل الدفع.|بعد وصول المنتج إلى المستودع، راجع اللون والقياسات والحالة.|اختر المنتجات والعنوان وطريقة الشحن، ثم راجع الدفعة المقدمة للشحن الدولي.|بعد الإرسال، راجع حالة الطرد في قسم الطرود.|أكّد الاستلام أو استخدم خدمة ما بعد البيع.',
    'من البحث إلى التسليم|افتح دليل الشراء الكامل|دليل USFans الرسمي|لقطة من USFans Sheet Lab',
  ],
  ja:[
    '商品を探す|USFansで商品を開く|スタイル・サイズ・数量を選ぶ|注文を確認して支払う|倉庫の検品写真を確認する|梱包を依頼し送料を確認する|荷物を追跡する|受け取りを確定する',
    '商品名、Weidian ID、写真で検索して結果を開きます。|商品IDを確認し、USFansで購入を選びます。|オプションを選択し、カートに入れるか今すぐ購入します。|商品代金、中国国内送料、追加サービスを確認します。|倉庫への到着後、色や寸法、商品の状態を確認します。|商品、配送先、配送方法を選び、国際送料の預かり金を確認します。|発送後は荷物ページで配送状況を確認します。|荷物ページで受取を確定します。問題があればサポートを利用できます。',
    '検索から受け取りまで|購入ガイドを開く|USFans公式ガイド|USFans Sheet Labの画面',
  ],
  ko:[
    '상품 찾기|USFans 상품 열기|스타일·사이즈·수량 선택|주문 확인 및 결제|창고 검수 사진 확인|소포 신청 및 배송비 확인|배송 추적|수령 확인',
    '상품명, Weidian ID 또는 사진을 검색하고 결과를 엽니다.|상품 ID를 확인하고 USFans 구매 버튼을 선택합니다.|옵션을 선택한 뒤 장바구니에 담거나 바로 구매합니다.|상품 가격과 중국 내 배송비, 추가 서비스를 확인합니다.|입고되면 창고에서 색상, 치수와 상태를 확인합니다.|상품과 주소, 배송 경로를 선택하고 국제 배송 선결제 금액을 확인합니다.|발송 후 소포 페이지에서 배송 상태를 확인합니다.|소포 페이지에서 수령을 확인하거나 지원을 요청합니다.',
    '검색부터 배송까지|전체 구매 가이드 열기|USFans 공식 가이드|USFans Sheet Lab 화면',
  ],
  vi:[
    'Tìm sản phẩm|Mở sản phẩm trên USFans|Chọn kiểu, cỡ và số lượng|Kiểm tra và thanh toán đơn|Xem ảnh kiểm hàng tại kho|Tạo kiện và kiểm tra phí gửi|Theo dõi kiện hàng|Xác nhận đã nhận hàng',
    'Tìm theo tên, ID Weidian hoặc ảnh rồi mở kết quả.|Xác minh ID và chọn mua trên USFans.|Chọn tùy chọn rồi thêm vào giỏ hoặc mua ngay.|Kiểm tra giá, phí giao nội địa và các dịch vụ bổ sung.|Xem màu, kích thước và tình trạng trong kho khi hàng đến.|Chọn hàng, địa chỉ và tuyến gửi. Kiểm tra khoản tạm ứng phí gửi quốc tế.|Sau khi gửi, xem tình trạng trên trang kiện hàng.|Xác nhận đã nhận hoặc yêu cầu hỗ trợ trên trang kiện hàng.',
    'Từ tìm kiếm đến nhận hàng|Mở hướng dẫn đầy đủ|Hướng dẫn chính thức USFans|Ảnh màn hình USFans Sheet Lab',
  ],
  th:[
    'ค้นหาสินค้า|เปิดหน้าสินค้าบน USFans|เลือกแบบ ขนาด และจำนวน|ตรวจสอบและชำระค่าสินค้า|ตรวจรูปสินค้าที่คลัง|ส่งพัสดุและตรวจค่าจัดส่ง|ติดตามพัสดุ|ยืนยันการรับสินค้า',
    'ค้นหาด้วยชื่อ รหัส Weidian หรือรูปภาพแล้วเปิดผลลัพธ์|ตรวจรหัสและกดซื้อบน USFans|เลือกตัวเลือกแล้วเพิ่มลงรถเข็นหรือซื้อทันที|ตรวจราคาสินค้า ค่าส่งในจีน และบริการเสริม|เมื่อเข้าคลัง ให้ตรวจสี ขนาด และสภาพสินค้า|เลือกสินค้า ที่อยู่ และวิธีส่ง แล้วตรวจเงินมัดจำค่าส่งระหว่างประเทศ|หลังส่งแล้ว ให้ตรวจสถานะในหน้าพัสดุ|ยืนยันการรับหรือขอความช่วยเหลือจากหน้าพัสดุ',
    'ตั้งแต่ค้นหาถึงรับสินค้า|เปิดคู่มือฉบับเต็ม|คู่มือทางการ USFans|ภาพหน้าจอ USFans Sheet Lab',
  ],
  id:[
    'Temukan produk|Buka produk di USFans|Pilih gaya, ukuran, dan jumlah|Periksa dan bayar pesanan|Periksa foto gudang|Ajukan paket dan periksa biaya kirim|Lacak paket|Konfirmasi penerimaan',
    'Cari lewat nama, ID Weidian, atau foto, lalu buka hasilnya.|Periksa ID dan pilih beli di USFans.|Pilih opsi, lalu masukkan ke keranjang atau beli sekarang.|Periksa harga, ongkos kirim lokal, dan layanan tambahan.|Cek warna, ukuran, dan kondisi saat barang tiba di gudang.|Pilih barang, alamat, dan rute. Periksa uang muka ongkos kirim internasional.|Setelah dikirim, lacak di halaman paket.|Konfirmasi terima paket atau gunakan bantuan purnajual.',
    'Dari pencarian hingga diterima|Buka panduan lengkap|Panduan resmi USFans|Tangkapan layar USFans Sheet Lab',
  ],
  ms:[
    'Cari produk|Buka produk di USFans|Pilih gaya, saiz dan kuantiti|Semak dan bayar pesanan|Semak foto gudang|Hantar bungkusan dan semak kos|Jejak bungkusan|Sahkan penerimaan',
    'Cari menggunakan nama, ID Weidian atau foto dan buka hasilnya.|Semak ID dan pilih beli di USFans.|Pilih pilihan, kemudian tambah ke troli atau beli sekarang.|Semak harga, penghantaran tempatan dan perkhidmatan tambahan.|Semak warna, ukuran dan keadaan apabila tiba di gudang.|Pilih barang, alamat dan laluan. Semak deposit penghantaran antarabangsa.|Selepas dihantar, semak halaman bungkusan.|Sahkan penerimaan atau gunakan khidmat selepas jualan.',
    'Daripada carian hingga penerimaan|Buka panduan lengkap|Panduan rasmi USFans|Tangkapan skrin USFans Sheet Lab',
  ],
  hi:[
    'उत्पाद खोजें|USFans पर उत्पाद खोलें|स्टाइल, साइज़ और संख्या चुनें|ऑर्डर जाँचें और भुगतान करें|वेयरहाउस की तस्वीरें जाँचें|पार्सल भेजें और शुल्क जाँचें|पार्सल ट्रैक करें|डिलीवरी की पुष्टि करें',
    'नाम, Weidian आईडी या तस्वीर से खोजें और परिणाम खोलें।|आईडी जाँचें और USFans पर खरीदने का विकल्प चुनें।|विकल्प चुनकर कार्ट में डालें या अभी खरीदें।|कीमत, स्थानीय डिलीवरी और अतिरिक्त सेवाएँ जाँचें।|वेयरहाउस पहुँचने पर रंग, माप और हालत देखें।|सामान, पता और मार्ग चुनें। अंतरराष्ट्रीय शिपिंग की अग्रिम राशि जाँचें।|भेजे जाने के बाद पार्सल पेज पर स्थिति देखें।|पार्सल मिलने की पुष्टि करें या सहायता माँगें।',
    'खोज से डिलीवरी तक|पूरी खरीदारी गाइड खोलें|आधिकारिक USFans गाइड|USFans Sheet Lab का स्क्रीनशॉट',
  ],
  sv:[
    'Hitta en produkt|Öppna produkten på USFans|Välj modell, storlek och antal|Kontrollera och betala ordern|Granska lagerbilderna|Skicka paketet och granska kostnaden|Spåra paketet|Bekräfta leveransen',
    'Sök med namn, Weidian-ID eller bild och öppna en träff.|Kontrollera ID och välj köp på USFans.|Välj alternativ och lägg i kundvagnen eller köp direkt.|Kontrollera pris, lokal frakt och tilläggstjänster.|Kontrollera färg, mått och skick när varan når lagret.|Välj varor, adress och fraktväg. Granska förskottet för internationell frakt.|Följ försändelsen på paketsidan efter avsändning.|Bekräfta mottagandet eller be om hjälp på paketsidan.',
    'Från sökning till leverans|Öppna hela köpguiden|Officiell USFans-guide|Skärmbild från USFans Sheet Lab',
  ],
  ro:[
    'Găsește un produs|Deschide produsul pe USFans|Alege stilul, mărimea și cantitatea|Verifică și plătește comanda|Verifică fotografiile din depozit|Trimite coletul și verifică tariful|Urmărește coletul|Confirmă livrarea',
    'Caută după nume, ID Weidian sau fotografie și deschide un rezultat.|Verifică ID-ul și alege cumpărarea pe USFans.|Selectează opțiunile și adaugă în coș sau cumpără acum.|Verifică prețul, livrarea locală și serviciile suplimentare.|După sosire, verifică în depozit culoarea, dimensiunile și starea.|Alege produsele, adresa și ruta. Verifică avansul pentru expedierea internațională.|După expediere, urmărește starea în secțiunea Colete.|Confirmă primirea sau solicită ajutor din secțiunea Colete.',
    'De la căutare la livrare|Deschide ghidul complet|Ghid oficial USFans|Captură USFans Sheet Lab',
  ],
};
const alternativeCopies = {
  "zh-CN": ["在 USFans 粘贴卖家链接", "已有淘宝、天猫或 1688 商品链接时，把它粘贴到 USFans 搜索框并打开匹配商品。", "用照片找商品", "在 USFans Sheet Lab 的图片搜索上传照片查找本站商品。也可以点击 USFans 搜索框旁的相机图标上传。"],
  "es": ["Pega el enlace del vendedor en USFans", "Pega el enlace de Taobao, Tmall o 1688 en el buscador de USFans y abre el anuncio correspondiente.", "Busca un producto con una foto", "Usa la búsqueda por imagen de USFans Sheet Lab o sube la foto con el icono de cámara de USFans."],
  "fr": ["Collez le lien du vendeur dans USFans", "Collez le lien Taobao, Tmall ou 1688 dans la barre de recherche USFans et ouvrez la fiche correspondante.", "Recherchez un produit avec une photo", "Utilisez la recherche par image de USFans Sheet Lab ou importez la photo via l’icône d’appareil photo de USFans."],
  "de": ["Verkäuferlink bei USFans einfügen", "Füge den Taobao-, Tmall- oder 1688-Link in die USFans-Suche ein und öffne den passenden Artikel.", "Produkt anhand eines Fotos suchen", "Nutze die Bildsuche von USFans Sheet Lab oder lade das Foto über das Kamerasymbol bei USFans hoch."],
  "it": ["Incolla il link del venditore su USFans", "Incolla il link di Taobao, Tmall o 1688 nella ricerca USFans e apri la scheda corrispondente.", "Cerca un prodotto con una foto", "Usa la ricerca per immagini di USFans Sheet Lab oppure carica la foto tramite l’icona della fotocamera su USFans."],
  "pt": ["Cole o link do vendedor no USFans", "Cole o link do Taobao, Tmall ou 1688 na pesquisa do USFans e abra o anúncio correspondente.", "Pesquise um produto com uma foto", "Use a pesquisa por imagem do USFans Sheet Lab ou envie a foto pelo ícone de câmera no USFans."],
  "nl": ["Plak de verkoperslink in USFans", "Plak de link van Taobao, Tmall of 1688 in het zoekveld van USFans en open het juiste resultaat.", "Zoek een product met een foto", "Gebruik de afbeeldingszoekfunctie van USFans Sheet Lab of upload de foto via het camera-icoon op USFans."],
  "pl": ["Wklej link sprzedawcy w USFans", "Wklej link z Taobao, Tmall lub 1688 w wyszukiwarce USFans i otwórz pasującą ofertę.", "Wyszukaj produkt ze zdjęcia", "Użyj wyszukiwania obrazem w USFans Sheet Lab lub prześlij zdjęcie przez ikonę aparatu w USFans."],
  "ru": ["Вставьте ссылку продавца в USFans", "Вставьте ссылку Taobao, Tmall или 1688 в поиск USFans и откройте нужный товар.", "Найдите товар по фотографии", "Воспользуйтесь поиском по фото в USFans Sheet Lab или загрузите фото через значок камеры на USFans."],
  "uk": ["Вставте посилання продавця в USFans", "Вставте посилання з Taobao, Tmall або 1688 у пошук USFans і відкрийте відповідний товар.", "Знайдіть товар за фотографією", "Скористайтеся пошуком за фото в USFans Sheet Lab або завантажте фото через значок камери на USFans."],
  "tr": ["Satıcı bağlantısını USFans’a yapıştır", "Taobao, Tmall veya 1688 bağlantısını USFans arama kutusuna yapıştır ve eşleşen ilanı aç.", "Fotoğrafla ürün ara", "USFans Sheet Lab görsel aramasını kullan veya USFans’taki kamera simgesiyle fotoğrafı yükle."],
  "ar": ["ألصق رابط البائع في USFans", "ألصق رابط Taobao أو Tmall أو 1688 في مربع بحث USFans وافتح صفحة المنتج المطابق.", "ابحث عن المنتج بصورة", "استخدم البحث بالصور في USFans Sheet Lab أو ارفع الصورة من خلال أيقونة الكاميرا على USFans."],
  "ja": ["販売ページのリンクをUSFansに貼り付ける", "Taobao、Tmall、1688の商品リンクをUSFansの検索欄に貼り付け、一致する商品を開きます。", "写真から商品を探す", "USFans Sheet Labの画像検索を使うか、USFansのカメラアイコンから写真をアップロードします。"],
  "ko": ["USFans에 판매자 링크 붙여넣기", "Taobao, Tmall 또는 1688 링크를 USFans 검색창에 붙여넣고 일치하는 상품을 엽니다.", "사진으로 상품 찾기", "USFans Sheet Lab 이미지 검색을 쓰거나 USFans의 카메라 아이콘을 눌러 사진을 올립니다."],
  "vi": ["Dán liên kết người bán vào USFans", "Dán liên kết Taobao, Tmall hoặc 1688 vào ô tìm kiếm USFans rồi mở sản phẩm tương ứng.", "Tìm sản phẩm bằng ảnh", "Dùng tính năng tìm kiếm bằng ảnh của USFans Sheet Lab hoặc tải ảnh qua biểu tượng máy ảnh trên USFans."],
  "th": ["วางลิงก์ผู้ขายใน USFans", "วางลิงก์ Taobao, Tmall หรือ 1688 ในช่องค้นหาของ USFans แล้วเปิดสินค้าที่ตรงกัน", "ค้นหาสินค้าจากรูปภาพ", "ใช้การค้นหาด้วยรูปของ USFans Sheet Lab หรืออัปโหลดรูปผ่านไอคอนกล้องบน USFans"],
  "id": ["Tempel tautan penjual di USFans", "Tempel tautan Taobao, Tmall, atau 1688 ke kolom pencarian USFans, lalu buka produk yang cocok.", "Cari produk dengan foto", "Gunakan pencarian gambar USFans Sheet Lab atau unggah foto lewat ikon kamera di USFans."],
  "ms": ["Tampal pautan penjual dalam USFans", "Tampal pautan Taobao, Tmall atau 1688 dalam carian USFans dan buka produk yang sepadan.", "Cari produk menggunakan foto", "Gunakan carian imej USFans Sheet Lab atau muat naik foto melalui ikon kamera di USFans."],
  "hi": ["विक्रेता का लिंक USFans में पेस्ट करें", "Taobao, Tmall या 1688 का लिंक USFans के खोज बॉक्स में पेस्ट करें और संबंधित उत्पाद खोलें।", "फ़ोटो से उत्पाद खोजें", "USFans Sheet Lab की इमेज खोज का उपयोग करें या USFans में कैमरा आइकन से फ़ोटो अपलोड करें।"],
  "sv": ["Klistra in säljarens länk i USFans", "Klistra in länken från Taobao, Tmall eller 1688 i USFans sökfält och öppna rätt produkt.", "Sök efter en produkt med ett foto", "Använd bildsökningen på USFans Sheet Lab eller ladda upp fotot via kameraikonen på USFans."],
  "ro": ["Lipește linkul vânzătorului în USFans", "Lipește linkul Taobao, Tmall sau 1688 în căutarea USFans și deschide produsul potrivit.", "Caută un produs după fotografie", "Folosește căutarea după imagine din USFans Sheet Lab sau încarcă fotografia prin pictograma camerei de pe USFans."],
};
const ui = ['From product search to delivery','Open the full buying guide','Official USFans guide','USFans Sheet Lab screenshot'];
for (const [code, [names, descriptions, labels]] of Object.entries(copies)) {
  const path = 'public/data/locales/'+code+'.json';
  const data = JSON.parse(await readFile(path));
  const titles = names.split('|');
  const body = descriptions.split('|');
  const captions = labels.split('|');
  if (titles.length!==orderSteps.length || body.length!==orderSteps.length || captions.length!==ui.length) throw new Error(code+' guide translation is incomplete');
  orderSteps.forEach((step,index) => {
    data[step.title]=titles[index];
    data[step.text]=body[index];
  });
  const alternatives = alternativeCopies[code];
  if (alternatives?.length !== searchAlternatives.length * 2) throw new Error(code+' search guide translation is incomplete');
  searchAlternatives.forEach((step,index) => {
    data[step.title] = alternatives[index * 2];
    data[step.text] = alternatives[index * 2 + 1];
  });
  ui.forEach((key,index)=>{data[key]=captions[index];});
  await writeFile(path,JSON.stringify(data)+'\n');
}
