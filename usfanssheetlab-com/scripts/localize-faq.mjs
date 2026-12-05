import { readFile, writeFile } from 'node:fs/promises';
import { faqTopics } from '../src/lib/faq-data.mjs';

// Topic navigation follows the site's language selector. The long-form FAQ has English and Simplified Chinese copy.
const labels = {
  'zh-CN': 'USFans 商品表格常见问题|查看完整 FAQ|USFans 商品表格与搜索|USFans 下单、注册与付款|USFans 验货照片与仓库|USFans 价格、费用与国际运费估算|USFans 合箱、海关与物流追踪|USFans 退货、退款与售后',
  es:'Preguntas sobre la lista USFans|Ver las preguntas completas|Lista USFans y búsqueda de productos|Comprar y pagar en USFans|Fotos QC y almacén|Precios, tarifas y estimación de envío|Paquetes, aduana y seguimiento|Devoluciones, reembolsos y asistencia',
  fr:'FAQ du catalogue USFans|Lire la FAQ complète|Catalogue et recherche USFans|Commander et payer sur USFans|Photos QC et entrepôt|Prix, frais et estimation de livraison|Colis, douane et suivi|Retours, remboursements et assistance',
  de:'USFans-Katalog FAQ|Vollständige FAQ lesen|USFans-Katalog und Produktsuche|Bei USFans bestellen und bezahlen|QC-Fotos und Lager|Preise, Gebühren und Versandkosten|Pakete, Zoll und Sendungsverfolgung|Rückgabe, Erstattung und Hilfe',
  it:'Domande sul catalogo USFans|Leggi tutte le domande|Catalogo USFans e ricerca|Acquisti e pagamenti USFans|Foto QC e magazzino|Prezzi, costi e stima di spedizione|Pacchi, dogana e tracciamento|Resi, rimborsi e assistenza',
  pt:'Perguntas sobre o catálogo USFans|Ler as perguntas completas|Catálogo USFans e pesquisa|Compras e pagamentos USFans|Fotos de QC e armazém|Preços, taxas e estimativa de envio|Pacotes, alfândega e rastreio|Devoluções, reembolsos e assistência',
  nl:'Veelgestelde vragen over USFans|Lees alle veelgestelde vragen|USFans-catalogus en zoeken|Bestellen en betalen|QC-foto’s en magazijn|Prijzen, kosten en verzendraming|Pakketten, douane en volgen|Retouren, terugbetalingen en hulp',
  pl:'Najczęstsze pytania o USFans|Przeczytaj pełne FAQ|Katalog USFans i wyszukiwanie|Zakupy i płatności|Zdjęcia QC i magazyn|Ceny, opłaty i szacowanie wysyłki|Paczki, cło i śledzenie|Zwroty, zwrot środków i pomoc',
  ru:'Вопросы о каталоге USFans|Читать все вопросы|Каталог USFans и поиск|Покупка и оплата|Фото QC и склад|Цены, сборы и расчёт доставки|Посылки, таможня и отслеживание|Возвраты и поддержка',
  uk:'Запитання про каталог USFans|Читати всі запитання|Каталог USFans і пошук|Покупка й оплата|Фото QC і склад|Ціни, збори й розрахунок доставки|Посилки, митниця й відстеження|Повернення й підтримка',
  tr:'USFans kataloğu SSS|Tüm SSS’yi oku|USFans kataloğu ve ürün arama|Sipariş ve ödeme|QC fotoğrafları ve depo|Fiyatlar ve kargo tahmini|Paket, gümrük ve takip|İade, para iadesi ve destek',
  ar:'الأسئلة الشائعة لدليل USFans|اقرأ جميع الأسئلة|كتالوج USFans والبحث|الطلب والدفع|صور الفحص والمستودع|الأسعار وتقدير الشحن|الطرود والجمارك والتتبع|الإرجاع والاسترداد والدعم',
  ja:'USFans商品一覧のよくある質問|すべての質問を見る|USFans商品一覧と検索|USFansで購入・支払い|検品写真と倉庫|価格・手数料・送料見積もり|荷物・通関・追跡|返品・返金・サポート',
  ko:'USFans 상품 목록 FAQ|전체 FAQ 보기|USFans 목록과 검색|USFans 주문과 결제|검수 사진과 창고|가격·수수료·배송비 견적|소포·통관·배송 추적|반품·환불·지원',
  vi:'Câu hỏi về danh mục USFans|Đọc toàn bộ câu hỏi|Danh mục USFans và tìm kiếm|Đặt hàng và thanh toán|Ảnh QC và kho|Giá, phí và ước tính vận chuyển|Kiện hàng, hải quan và theo dõi|Trả hàng, hoàn tiền và hỗ trợ',
  th:'คำถามที่พบบ่อยเกี่ยวกับ USFans|อ่านคำถามทั้งหมด|รายการสินค้า USFans และการค้นหา|สั่งซื้อและชำระเงิน|ภาพตรวจสินค้าและคลัง|ราคา ค่าธรรมเนียม และค่าจัดส่งโดยประมาณ|พัสดุ ศุลกากร และการติดตาม|คืนสินค้า คืนเงิน และความช่วยเหลือ',
  id:'FAQ katalog USFans|Baca semua FAQ|Katalog USFans dan pencarian|Pemesanan dan pembayaran|Foto QC dan gudang|Harga, biaya, dan estimasi kirim|Paket, bea cukai, dan pelacakan|Retur, pengembalian dana, dan dukungan',
  ms:'Soalan lazim katalog USFans|Baca semua soalan|Katalog USFans dan carian|Pesanan dan bayaran|Foto QC dan gudang|Harga, yuran dan anggaran penghantaran|Bungkusan, kastam dan penjejakan|Pulangan, bayaran balik dan sokongan',
  hi:'USFans कैटलॉग के सवाल|सभी सवाल पढ़ें|USFans कैटलॉग और खोज|ऑर्डर और भुगतान|QC तस्वीरें और वेयरहाउस|दाम, शुल्क और शिपिंग अनुमान|पार्सल, सीमा शुल्क और ट्रैकिंग|वापसी, रिफंड और सहायता',
  sv:'Vanliga frågor om USFans|Läs alla vanliga frågor|USFans-katalog och produktsökning|Beställning och betalning|QC-bilder och lager|Priser, avgifter och fraktuppskattning|Paket, tull och spårning|Returer, återbetalning och support',
  ro:'Întrebări despre catalogul USFans|Citește toate întrebările|Catalog USFans și căutare|Comenzi și plăți|Fotografii QC și depozit|Prețuri, taxe și estimare de expediere|Colete, vamă și urmărire|Retururi, rambursări și ajutor',
};
const keys=['USFans spreadsheet FAQ','Read the full FAQ',...faqTopics.map(t=>t.title)];
for (const [code, translations] of Object.entries(labels)) {
  const path = 'public/data/locales/'+code+'.json';
  const messages=JSON.parse(await readFile(path));
  const topics=translations.split('|');
  if (topics.length!==keys.length) throw new Error(code+' FAQ topics are incomplete');
  keys.forEach((key,index)=>{messages[key]=topics[index];});
  if (code==='zh-CN') {
    messages['Find a product, check its QC photos, estimate shipping costs and follow your USFans order from purchase to delivery.']='了解如何找商品、看验货图、估算运费，以及从下单到签收全程跟进 USFans 订单。';
    for(const topic of faqTopics) {
      messages[topic.title]=topic.zh;
      for(const [,question,zhQuestion,answer,zhAnswer,...links] of topic.entries) {
        messages[question]=zhQuestion;
        messages[answer]=zhAnswer;
        for(const [label,,zhLabel] of links) messages[label]=zhLabel;
      }
    }
  }
  await writeFile(path,JSON.stringify(messages)+'\n');
}
