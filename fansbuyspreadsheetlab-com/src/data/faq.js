const help = 'https://fansbuy.com/helpCenter';
const article = id => help + '?id=' + id + '&type=detail';

export const faqSources = {
  catalog: ['Open the spreadsheet', '/spreadsheet/'],
  image: ['Open Image Search', '/image-search/'],
  qc: ['Open QC lookup', '/qc-photos/'],
  guide: ['Fansbuy Beginner’s Guide', 'https://fansbuy.com/beginnerGuide'],
  help: ['Fansbuy Help Center', help],
  diy: ['Fansbuy DIY Order', 'https://fansbuy.com/fillbuy'],
  fees: ['Fansbuy service fees', article(956)],
  paypal: ['Fansbuy PayPal instructions', article(1080)],
  inspection: ['Fansbuy inspection policy', article(996)],
  storage: ['Fansbuy warehouse storage policy', article(1008)],
  returns: ['Fansbuy return and exchange policy', article(736)],
  estimate: ['Fansbuy Shipping Cost Estimate', 'https://fansbuy.com/estimates'],
  combine: ['Fansbuy consolidation guide', article(1054)],
  customs: ['Fansbuy customs and taxation guidance', article(1040)],
  insurance: ['Fansbuy insurance and compensation policy', article(1370)],
};

export const faq = [
  ['catalog', 'Finding the right item', [
    ['similar-listings', 'Two listings use the same photo. Which one should I open?', 'Check the Weidian ID and the seller URL on each detail page. Open the one that matches your original ID, then compare the color and size options on the seller’s listing.', 'catalog'],
    ['photo-only', 'I only have a screenshot. Where do I start?', 'Crop it to one item and upload the clearest view you have. Compare the result photos and options to your reference before you choose a seller.', 'image'],
    ['product-photos', 'How do I switch product photos or see a particular color?', 'Use the thumbnails or previous and next buttons below the main photo. Select a style option in the purchase panel to see its own image if the seller supplied one.'],
    ['copy-seller', 'Which link do I send to an agent?', 'Use Copy product link on the detail page to copy the original seller address. Include the exact size or option with the link when the agent asks for order details.'],
    ['other-agent', 'The other platform asks me to paste a link. What should I use?', 'Copy the seller link from the FansBuy Spreadsheet detail page, then paste it into that agent’s product search or order form. An entry marked Paste link opens the agent’s site for that step.'],
    ['who-handles-order', 'Where do I check out after finding an item in the spreadsheet?', 'Use Buy on Fansbuy on the product detail page and check the options in your FansBuy account. The spreadsheet carries reference prices and photos. FansBuy handles payment and order status.', 'guide'],
  ]],
  ['orders', 'Cart and order issues', [
    ['broken-link', 'The FansBuy item page will not load. Can I still order?', 'Copy the original seller link and try it in FansBuy search. If the listing still will not import, open DIY Order. Enter the seller URL, item name and exact option, size and quantity before reviewing the order line.', 'diy'],
    ['find-order', 'I registered through the spreadsheet. Where did my order go?', 'Sign in on FansBuy and open My Orders. Match the order by its number or original item link. After warehouse arrival, look for it in Packing Centre.', 'guide'],
    ['seller-change', 'The seller changed the price or sold out of my option. What now?', 'Open the order message and check exactly what the seller changed. If you want a substitute, confirm the new option and amount. For cancellation, ask FansBuy about that order before approving a change.', 'help'],
    ['two-sizes', 'I want two sizes of one item. How do I avoid mixing them up?', 'Add each size as its own cart line and check the quantity next to each option at checkout. Compare both lines again when the photos arrive in Packing Centre.', 'guide'],
    ['unclear-size', 'The cart only shows a short size or color code. How do I check it?', 'Compare the code and product photo with the selector on the original listing. If the match is unclear, save the seller’s option label and ask FansBuy to confirm it before the order is placed.', 'help'],
  ]],
  ['payments', 'Prices and payments', [
    ['second-charge', 'I paid for the item. Why is there another charge?', 'The order payment covers the item and any domestic delivery shown at checkout. The later parcel quote covers international shipping and any eligible services you select for the parcel.', 'guide'],
    ['currency-price', 'Why did the price in my currency change at checkout?', 'The spreadsheet converts its reference amount for browsing. Check FansBuy’s checkout currency, conversion rate, fees and final amount before confirming payment.', 'fees'],
    ['budget-total', 'Which prices should I use to budget for the whole order?', 'Record the item amount and seller-to-warehouse fee from checkout. Add a shipping estimate for your expected parcel. When the warehouse measures it, replace that estimate with the final quote and check any destination charges.', 'estimate'],
    ['missing-payment', 'My payment shows as complete with my provider, but not in FansBuy.', 'Check the FansBuy balance or order record first. Save the transaction reference and order number, then ask official support to reconcile them before trying another payment.', 'help'],
    ['coupon', 'Why did my coupon leave the total unchanged?', 'Check its expiry, minimum spend and the checkout stage it applies to. Compare the order or parcel total before and after applying it. Ask FansBuy about eligibility if the amount stays the same.', 'help'],
  ]],
  ['qc', 'Warehouse photos and decisions', [
    ['reference-qc', 'Can I check photos before placing my own order?', 'Look under Warehouse QC photos on the detail page or enter the Weidian ID in QC lookup. Check which option the photos show. They may come from an earlier order or a different variant.', 'qc'],
    ['qc-status', 'QC lookup says pending or shows no photos. What should I do?', 'For a pending result, try the same ID again later. If no photos are returned, confirm the ID and check the source listing. If you already ordered, open your own item in Packing Centre.', 'qc'],
    ['order-qc', 'How do I tell whether a QC photo shows my item?', 'Use Packing Centre in your signed-in FansBuy account. Open the warehouse line that matches your order number and selected size, color or model, then check the photos attached to that line.', 'guide'],
    ['request-closeup', 'The label or measurement is unreadable. Can I ask for another photo?', 'Send the item or order number and specify the view you need, such as the inside label or a tape measure across the chest. Check the availability and cost of extra photos first.', 'inspection'],
    ['wrong-color', 'My warehouse photos show the wrong color. Should I ship it?', 'Leave that item out of the parcel. Give FansBuy the order number, requested seller option and a photo showing the difference. Ask about an exchange or return while the item is still in the warehouse.', 'returns'],
    ['split-items', 'One item is ready, but I am still waiting for another. Can I ship now?', 'Select only the arrived items you want in this shipment. Check the storage deadline for each item you leave in Packing Centre, then decide when to send the rest.', 'storage'],
  ]],
  ['shipping', 'Packing, routes and tracking', [
    ['route-missing', 'Why did a shipping route disappear from the quote?', 'Recheck the destination, category, weight and dimensions you entered. A change in the measured parcel or item category can change which routes are eligible.', 'estimate'],
    ['light-price', 'My parcel is light. Why is shipping still expensive?', 'Check the dimensions and the route’s billing weight. A bulky box can cost more under a route that bills by volume. Compare eligible routes using the same measurements.', 'estimate'],
    ['submit', 'The items are ready in Packing Centre. What do I submit?', 'Select the items, choose Submit Shipping and verify the delivery details, route and declaration. Review any packaging or insurance choices together with the final amount before you pay.', 'guide'],
    ['declaration', 'The parcel form asks for a declaration. What information goes there?', 'Check the fields required for the route and destination. Use accurate item descriptions, quantities and values, and review any information entered on your behalf before submitting.', 'guide'],
    ['tracking-number', 'Where do I find the carrier tracking number?', 'Open My Packages in FansBuy, select your parcel and use Track shipping. Save the carrier number alongside the FansBuy parcel ID so support can locate the same shipment.', 'guide'],
  ]],
  ['support', 'Returns and delivery problems', [
    ['return-window', 'I changed my mind while the item is in the warehouse. Can I return it?', 'Ask FansBuy promptly using the order number. Confirm the seller’s eligibility, deadline and any domestic return cost before submitting the item for international shipping.', 'returns'],
    ['insurance', 'What should I check before adding parcel insurance?', 'Read what the route covers, when to report a problem and what proof the claim requires. Check the terms for your parcel before confirming the option.', 'insurance'],
    ['damaged-box', 'My box arrived damaged or an item is missing. What should I save?', 'Keep the packaging and shipping label. Photograph the damage and contents, keep the original opening video if available, and send the evidence with your parcel ID to FansBuy within the applicable deadline.', 'insurance'],
    ['tracking-stalled', 'Tracking has stopped updating. What should I send to support?', 'Check the carrier with the same tracking number, then note the last scan’s date and location. Give FansBuy the parcel ID, carrier number and scan history when you ask for an update.', 'help'],
    ['contact-order', 'What information helps support find my case?', 'Send the order number for a purchase issue or the parcel ID for a shipping issue. Add one sentence about what happened and the screenshot that shows it. Share account and payment details through official support.', 'help'],
  ]],
];

export const homeQuestionIds = ['broken-link', 'wrong-color', 'light-price'];
