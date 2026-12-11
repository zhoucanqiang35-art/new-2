const profile = (brand, sources, faq) => ({ brand, sources, faq });

export const hipobuy = profile('HipoBuy', {
  guide: ['Official HipoBuy shopping guide', 'https://hipobuy.com/notice/1902974843402932226'],
  order: ['Official HipoBuy Custom Order', 'https://hipobuy.com/diy-order'],
  shipping: ['Official HipoBuy estimator', 'https://hipobuy.com/estimation'],
}, [
  ['How do I check which HipoBuy result matches a seller URL?', 'Open the result and compare the marketplace, numeric seller item ID and selected option. Save the original link in case you need to ask the buyer to confirm a detail.', 'guide'],
  ['How do I describe an ambiguous option in HipoBuy Custom Order?', 'Enter the original URL and the exact seller option, size and quantity. Use a marked reference photo if available. Ask the buyer to confirm before substituting another option.', 'order'],
  ['Where do I look when a HipoBuy seller sends my order in two packages?', 'Record a domestic tracking number for each package if the seller supplies them. Follow the individual purchase order and match each warehouse receipt to the expected items.', 'guide'],
  ['What should I ask HipoBuy to photograph for a size question?', 'Ask for the size tag and a flat measurement with both endpoints visible. Use the same measurement points as the seller’s size chart or a similar garment you already own.', 'guide'],
  ['Which packing measurements should I put in HipoBuy’s estimate?', 'Use the total gross weight and outside dimensions of the intended carton. Once the warehouse packs it, rerun the quote using those measured values and compare the same destination and eligible line.', 'shipping'],
  ['How should I describe the parcel if one item affects eligibility?', 'Enter the actual contents in the shipping flow, then check which routes will take the whole parcel. If the results are unclear, confirm the item category and permitted options with HipoBuy support.', 'shipping'],
]);

export const itao = profile('iTaoBuy', {
  help: ['Official iTaoBuy Help Center', 'https://www.itaobuy.com/help/center'],
  estimate: ['Official iTaoBuy freight estimator', 'https://www.itaobuy.com/freight-estimate'],
}, [
  ['Which iTaoBuy record do I check if only part of a seller shipment arrived?', 'Start with the purchase order and compare expected quantities with the warehouse intake. Check the domestic tracking for any split shipment and provide each number when asking the agent to identify a missing unit.', 'help'],
  ['How should I compare iTaoBuy quotes before and after removing packaging?', 'Use the same destination and item types. Compare the possible gross weight, outside dimensions and eligible routes for each configuration, then run the estimate again when you have the actual warehouse measurements.', 'estimate'],
]);

export const litbuy = profile('Litbuy', {
  help: ['Official Litbuy Help Center', 'https://litbuy.com/help'],
}, [
  ['What should I check on Litbuy if two listings use the same product picture?', 'Look at the original seller URLs, item IDs, current options and selected price. Keep each listing separate in your notes so you can find the exact one in order or warehouse records later.', 'help'],
  ['How do I specify a color or size if Litbuy shows the seller’s original label?', 'Copy the option as displayed and match the associated photo. Use the seller’s measurements for your chosen size. Save the option and picture before you place the order.', 'help'],
  ['How do I check whether a Litbuy order has reached the warehouse?', 'Open your order on Litbuy and read its current status. Check for seller domestic tracking and an actual warehouse receipt entry before expecting inspection pictures.', 'help'],
  ['What if only some units of my Litbuy order appear in the warehouse?', 'Compare the order quantity with the receipt and ask whether the seller split the order. Give support the order and any domestic tracking references, and point to the received quantity in the warehouse record.', 'help'],
  ['How do I ask for a Litbuy warehouse label close-up?', 'Use the relevant purchase order, name the label or mark you need, and identify the area of the existing photo. Confirm whether extra photos are available and what the service costs for that order.', 'help'],
  ['Can I use a seller photo to compare the item while waiting for QC?', 'Yes. Match the specific Weidian item and option. After intake, use your own Litbuy record to check the product that actually arrived, including the condition and visible tags.', 'help'],
  ['What should I collect before raising a Litbuy after-sales question?', 'Save the selected seller option, purchase number, inspection photos and reason for the request. Use Litbuy’s return or exchange service rules to confirm eligibility and applicable costs.', 'help'],
  ['What is the right way to compare two Litbuy parcels?', 'Estimate the same destination with each parcel’s own contents, gross weight and external dimensions. Compare eligible routes and total charges, including any packaging service, before finalizing the shipment.', 'help'],
  ['How can I trace the international part of a Litbuy order?', 'Open the international shipment record and use its carrier tracking number. Keep the seller’s domestic number for the earlier delivery leg and save the last scan if you ask Litbuy support to review a delay.', 'help'],
  ['How should I document a Litbuy delivery that arrives damaged?', 'Keep the parcel label, carton and delivery record. Photograph the condition and affected items, then send the parcel number and evidence through the official after-sales process and confirm the applicable deadline.', 'help'],
]);

export const lovegobuy = profile('LoveGoBuy', {
  order: ['Official LoveGoBuy shopping workflow', 'https://www.lovegobuy.com/article/index?article_id=10003'],
  estimate: ['Official LoveGoBuy shipping estimate', 'https://m.lovegobuy.com/shipping/estimation/index'],
}, [
  ['What should I record if LoveGoBuy imports a listing with unclear options?', 'Save the original seller URL, the exact option and its picture. Check the active variant price and quantity in LoveGoBuy before reviewing the cart, and ask for clarification if the pictures disagree.', 'order'],
  ['How do I compare the effects of LoveGoBuy rehearsal packing?', 'Save the original route and provisional dimensions. When the warehouse returns measured dimensions, use them in the same destination and item category to find out which eligible lines or charges changed.', 'estimate'],
  ['Where do I match the LoveGoBuy domestic and overseas tracking references?', 'Follow the purchase order for the seller’s delivery to the warehouse, then use the international parcel record after dispatch. Give official support the reference for the stage you are asking about.', 'order'],
  ['Where can I confirm that a LoveGoBuy order reached the warehouse?', 'Open User Center and choose Warehouse. Match the arrived item to the purchase record and selected option before including it in a shipment.', 'order'],
  ['Should I compare LoveGoBuy shipping quotes before or after the parcel is packed?', 'Use an early estimate to compare options, then check the same destination again after the warehouse measures your actual packed box. Record any service costs separately so you can explain the difference.', 'estimate'],
  ['What should I record when a LoveGoBuy shipment stops updating?', 'Open Parcels and copy the current tracking reference, last scan and its date. If the local carrier assigned a second number, include both numbers when contacting support.', 'order'],
]);

export const oopbuy = profile('OopBuy', {
  order: ['Official Oopbuy beginner guide', 'https://oopbuy.com/notice/1740653409764216834'],
  estimate: ['Official Oopbuy shipping estimate', 'https://oopbuy.com/estimation'],
}, [
  ['What if two OopBuy results show an identical photo?', 'Open the original seller links and compare item IDs and variants. Look at the actual option picture and seller terms before putting either one in the Oopbuy cart.', 'order'],
  ['How should I compare OopBuy prices for different seller options?', 'Select the intended style, size and quantity before comparing. Review the product amount, delivery to the warehouse and any selected order service as separate entries.', 'order'],
  ['Where can I follow the seller’s delivery to OopBuy?', 'Use View order and select the purchase order. Review the seller’s dispatch and warehouse receipt status there. Use the parcel record for the separate international shipment.', 'order'],
  ['Which OopBuy orders can I put in a single waybill?', 'Start in My Warehouse and choose the arrived items that you want in the parcel. Check that the selected pieces are accounted for and that the available carrier line accepts the contents and dimensions.', 'order'],
  ['What if one item is still on its way to the OopBuy warehouse?', 'Check its purchase order and any domestic tracking. Compare waiting for it with sending the cleared items now, using actual storage dates and an estimate for each planned parcel.', 'order'],
  ['What if OopBuy photos do not show a size tag or a specific seam?', 'Identify the exact order and request that view through the available support or service controls. Keep the order in the warehouse until there is enough evidence to choose whether to ship it.', 'order'],
  ['How can I check whether a large carton changes the OopBuy route?', 'Run the shipping estimate with realistic gross weight and all three carton dimensions. Compare eligible lines for each available packing option and rerun when the warehouse measures the box.', 'estimate'],
  ['Where does OopBuy show the final freight amount?', 'Open My Shipments after the warehouse prepares the parcel. Match the final packed weight and services to the estimate entered when the waybill was created and review the difference shown for that shipment.', 'order'],
  ['How do I respond to an OopBuy freight adjustment?', 'Review the current amount against the shipment number, measured carton and selected line. Ask support to explain the difference if you cannot reconcile the amounts in My Shipments.', 'order'],
  ['Which reference should I send for a missing local delivery update?', 'Send the overseas shipment reference and carrier tracking number. Include the last known scan and any separate last-mile number if a local carrier took over.', 'order'],
  ['How do I document an OopBuy warehouse exchange?', 'Save the seller variant, your order and the inspection photo showing the discrepancy. Open the relevant order to confirm the seller’s return or exchange decision, charges and timing before sending the item abroad.', 'order'],
  ['Where can I review OopBuy purchase, storage and returns instructions?', 'Use the official beginner guide and the linked Storage or Returns and Refunds topics. Confirm the applicable condition for the order in your account before making a parcel or requesting a return.', 'order'],
]);

export const sugargoo = profile('Sugargoo', {
  returns: ['Official Sugargoo returns and refunds guide', 'https://blog.sugargoo.com/sugargoo-returns-refunds-guide/'],
  cancel: ['Official Sugargoo order cancellation guide', 'https://blog.sugargoo.com/how-to-cancel-order-on-sugargoo/'],
}, [
  ['What is the first thing to check before cancelling a Sugargoo order?', 'Open the order and read its current status. The available action can change as the seller processes or dispatches the item. Use the official workflow for that stage.', 'cancel'],
  ['What information should I include if the seller sent the wrong Sugargoo variant?', 'Show the exact option you selected, the order reference and the inspection photo that shows the difference. Request the applicable return or exchange while the item is still in the warehouse.', 'returns'],
  ['What should I confirm about the cost of a Sugargoo warehouse return?', 'Check the seller’s eligibility and the case-specific freight or service charges shown in your order. Confirm the amount expected back before approving the request.', 'returns'],
  ['Where do I look after Sugargoo accepts a cancellation or return?', 'Follow the order for the seller’s response and the platform’s refund or balance status. Keep the confirmation and contact support with that order if the amount or stage is unclear.', 'returns'],
  ['Can I keep shopping while a Sugargoo return is open?', 'Keep the affected order outside the overseas parcel. Check the state of unrelated purchases independently and review whether you want to ship them together or separately.', 'returns'],
]);

export const usfans = profile('USFans', {
  services: ['Official USFans service overview', 'https://usfans.com/page/about'],
  guide: ['Official USFans beginner guide', 'https://usfans.com/beginner-guide'],
  terms: ['Official USFans service agreement', 'https://www.usfans.com/page/serviceAgreement'],
}, [
  ['What can I ask USFans to check when a tag is hidden in a QC photo?', 'Name the purchase order, label and location on the garment. Check whether USFans offers the additional view and what it costs. Wait for the specific evidence if it affects a shipping decision.', 'services'],
  ['How do I compare a USFans carton with repacking against the original box?', 'Use the same destination and contents for both estimates. Record the exterior dimensions, weight and charge for packing services. Recheck the shipping quote once the warehouse measures the finished parcel.', 'guide'],
  ['Where should I confirm the service terms for an individual USFans order?', 'Review the current agreement and the conditions presented on the relevant checkout or order screen. Ask about the specific service, seller or parcel rather than applying another customer’s experience to your order.', 'terms'],
]);

export const vigor = profile('VigorBuy', {
  guide: ['Official VigorBuy beginner guide', 'https://vigorbuy.com/beginner-guide'],
  estimate: ['Official VigorBuy estimator', 'https://vigorbuy.com/estimation'],
}, [
  ['How do I verify a VigorBuy seller variant after the item is imported?', 'Match the numeric item ID and select the size and color from the original seller options. Save the selected label and gallery view with your order so you can compare them with the warehouse record.', 'guide'],
  ['How can I compare VigorBuy shipping quotes for two box sizes?', 'Set the destination and contents consistently. Enter the gross weight and exterior dimensions for each box, then review the eligible routes and final measurements for the packed parcel.', 'estimate'],
]);
