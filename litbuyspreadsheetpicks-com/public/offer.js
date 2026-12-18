export const join='https://litbuy.com/register?inviteCode=E32JME4UQ'
export const offerMarkup=`<aside class="offer" aria-label="LitBuy coupons">
 <div class="offerline">
  <div class="offerlabel"><svg xmlns="http://www.w3.org/2000/svg" stroke-width="2" width="24" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none" viewBox="0 0 24 24" class="lucide lucide-ticket-percent"><path d="M2 9a3 3 0 1 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 1 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"></path><path d="M9 9h.01"></path><path d="m15 9-6 6"></path><path d="M15 15h.01"></path></svg><span data-t>New user offer</span></div>
  <div class="perks"><strong data-t>40% off shipping</strong><span data-t>17 exclusive coupons</span></div>
  <a href="${join}" class="claim" target="_blank" rel="sponsored noopener" data-t>Sign up on LitBuy</a>
 </div>
 <details><summary data-t>Offer details</summary><p><span data-t>Check your LitBuy account for eligibility, minimum spend and expiry dates. The shipping discount does not reduce the item price.</span> <a href="https://litbuy.com/" target="_blank" rel="noopener" data-t>Official offer</a></p></details>
</aside>`

// The bars are decorative. The referral link, not a barcode, activates registration.
export const ticketMarkup=`<aside class="parcelTicket" aria-label="40% off shipping">
 <div class="ticketStub">
  <div class="ticketValue" dir="ltr">40% <b>OFF</b></div>
  <strong class="ticketShipping">Shipping discount</strong>
 </div>
 <div class="ticketBody">
  <b data-t>New user offer</b>
  <span data-t>17 exclusive coupons</span>
  <details><summary data-t>Offer details</summary><p><span data-t>Check your LitBuy account for eligibility, minimum spend and expiry dates. The shipping discount does not reduce the item price.</span> <a href="https://litbuy.com/" target="_blank" rel="noopener" data-t>Official offer</a></p></details>
 </div>
 <a class="claim" target="_blank" rel="sponsored noopener" href="${join}"><span data-t>Create LitBuy account</span><span aria-hidden="true">↗</span></a>
</aside>`

export const shippingLabel={
 en:'Shipping discount',zh:'运费减免',ja:'国際送料の割引',ko:'해외 배송비 할인',ar:'خصم على الشحن',fr:'Réduction sur les frais de port',de:'Versandrabatt',es:'Descuento en el envío',it:'Sconto sulla spedizione',pt:'Desconto no frete',nl:'Verzendkorting',tr:'Kargo indirimi',pl:'Zniżka na wysyłkę',cs:'Sleva na dopravu',el:'Έκπτωση στα μεταφορικά',da:'Fragtbesparelse',no:'Fraktrabatt',sv:'Fraktrabatt',fi:'Toimitusalennus',ro:'Reducere la livrare',uk:'Знижка на доставку',hu:'Szállítási kedvezmény'
}
