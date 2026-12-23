(()=>{
const labels=Object.fromEntries(`en|Home|Shipping estimate|Forwarding|Manual order|Place order|Submit parcel|Receive
zh-CN|首页|运费测算|转运|手动下单|下单|提包|收货
de|Startseite|Versandkosten|Weiterleitung|Manuell bestellen|Bestellen|Paket versenden|Empfangen
es|Inicio|Calcular envío|Reenvío|Pedido manual|Comprar|Enviar paquete|Recibir
fr|Accueil|Estimer le port|Réexpédition|Commande manuelle|Commander|Expédier|Recevoir
it|Home|Calcola spedizione|Inoltro|Ordine manuale|Ordina|Spedisci|Ricevi
pt|Início|Calcular frete|Reenvio|Pedido manual|Comprar|Enviar pacote|Receber
nl|Home|Verzendkosten|Doorsturen|Handmatig bestellen|Bestellen|Verzenden|Ontvangen
pl|Start|Koszt wysyłki|Przekierowanie|Zamów ręcznie|Zamów|Wyślij paczkę|Odbierz
ja|ホーム|送料計算|転送|手動注文|注文|発送依頼|受け取り
ko|홈|배송비 계산|배송대행|수동 주문|주문|배송 신청|수령
cs|Domů|Cena dopravy|Přeposlání|Ruční objednávka|Objednat|Odeslat balík|Převzít
da|Hjem|Beregn fragt|Videresendelse|Manuel ordre|Bestil|Send pakke|Modtag
no|Hjem|Beregn frakt|Videresending|Manuell ordre|Bestill|Send pakke|Motta
sv|Hem|Beräkna frakt|Vidaresändning|Manuell order|Beställ|Skicka paket|Ta emot
hu|Kezdőlap|Szállítási díj|Továbbítás|Kézi rendelés|Rendelés|Feladás|Átvétel
ro|Acasă|Cost transport|Redirecționare|Comandă manuală|Comandă|Expediază|Primește
tr|Ana sayfa|Kargo hesapla|Yönlendirme|Manuel sipariş|Sipariş ver|Gönder|Teslim al
id|Beranda|Cek ongkir|Penerusan|Pesan manual|Pesan|Kirim paket|Terima
ms|Utama|Kos penghantaran|Penghantaran semula|Pesanan manual|Pesan|Hantar bungkusan|Terima
hi|होम|शिपिंग का अनुमान|फ़ॉरवर्डिंग|मैनुअल ऑर्डर|ऑर्डर करें|पार्सल भेजें|प्राप्त करें
th|หน้าแรก|คำนวณค่าขนส่ง|ส่งต่อ|สั่งซื้อเอง|สั่งซื้อ|ส่งพัสดุ|รับสินค้า`.split('\n').map(x=>{let [k,...v]=x.split('|');return [k,v]}))
function render(){
 const copy=labels[document.documentElement.lang]||labels.en
 document.querySelectorAll('[data-klabel]').forEach(x=>x.textContent=copy[x.dataset.klabel])
}
render()
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
})()
