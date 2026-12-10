function collection(brand, sourceLabel, sourceUrl, faqPath, article) {
  return {
    brand,
    faqPath,
    sources: { official: [sourceLabel, sourceUrl] },
    articles: [{ ...article, sources: ['official'] }],
  };
}

export const eastmallbuy = collection('EastMallBuy', 'Official EastMallBuy Help Center', 'https://www.eastmallbuy.com/index/help/index.html', '/faq/', {
  slug: 'verify-our-weidian-store-listings',
  title: 'Verify an EastMallBuy Find Against the Original Weidian Store',
  description: 'Check the store, seller link and current option when using this catalog of one Weidian shop.',
  links: [['Browse the Weidian store catalog', '/spreadsheet/'], ['See the illustrated ordering steps', '/guides/how-to-buy/']],
  sections: [
    ['Start with the store and the listing ID', 'This Findsheet catalog is drawn from one Weidian shop. Find the intended item here, copy its seller link and note the item ID. When EastMallBuy opens the product, compare the seller, gallery and numeric ID before choosing a variant. A similar marketplace result may come from another shop.'],
    ['Compare the exact order line', 'Select the desired color, size and quantity and verify the size chart shown for that seller listing. Check the amount at EastMallBuy after the option is active. Save a screenshot of the current item and selected option. If the agent offers another listing, confirm where it comes from before approving a change.'],
    ['Match warehouse photos to the purchase', 'Some listing photos are useful for recognizing the fabric or placement of a design. Once your purchase reaches the warehouse, use the inspection record for that order, including the visible size tag and quantity. If the record does not match the original option, give EastMallBuy the item ID, purchase order and the relevant images before consolidating.'],
  ],
});

export const lolobuy = collection('LoloBuy', 'Official LoloBuy shipping estimator', 'https://www.lolobuy.com/estimate', '/faq/', {
  slug: 'compare-destination-routes',
  title: 'Compare LoloBuy Shipping Routes for the Same Destination',
  description: 'Start with country or region, then compare routes at the same weight and box size.',
  links: [['Follow a LoloBuy parcel through the buying guide', '/guides/how-to-buy/']],
  sections: [
    ['Choose your destination before browsing lines', 'Open LoloBuy’s Shipping Fee Estimation page and select your country or region. The options shown apply to that destination and the data entered. Save the result under the actual delivery country so it stays distinct from rates you may have seen quoted for another destination.'],
    ['Record the package in the same way on two quotes', 'Where the estimator requests measurements, use gross weight and the outside carton dimensions. If you are comparing boots in a retained box and boots with replacement protection, record the size and weight of each setup. Compare both against the same contents and delivery destination.'],
    ['Recheck the eligible choices once your parcel is ready', 'Use the packed measurements and the route options in your LoloBuy account. Review the billed weight, service conditions and any added packaging shown in the parcel. If an option disappears, ask support whether the package size or an item restriction affected eligibility and include the measured carton in the request.'],
  ],
});

export const ootdbuy = collection('OOTDBuy', 'Official OOTDBuy packaging guidance', 'https://ootdbuy.com/notice/details?id=1740661986205732866', '/help/', {
  slug: 'waybill-or-rehearsal-packing',
  title: 'Choose OOTDBuy Rehearsal Packing or a Direct Waybill',
  description: 'Compare a measured rehearsal parcel with prepaid freight when a carton is difficult to estimate.',
  links: [['See the OOTDBuy shipping walkthrough', '/guides/shipping/']],
  sections: [
    ['Estimate what may change when the warehouse packs', 'List the cleared warehouse items and the physical box you expect to need. Shoes in boxes, thick jackets and products that require reinforcement can change carton volume. If two plausible carton sizes produce different eligible lines, the final measurements are worth checking before committing.'],
    ['Compare the steps for each approach', 'OOTDBuy’s illustrated workflow shows rehearsal packing as an option for obtaining a packed quote. It also shows submitting a waybill with prepaid freight and checking the amount after packing. Review the availability and cost of the service for the parcel you actually plan to send.'],
    ['Record the packed numbers and reconcile the charge', 'Save the carton dimensions, measured weight, line and any service costs. Check the actual rate and compare with your first estimate. If a shortfall or credit appears, use the specific parcel ID and the recorded measurements to ask which charge changed.'],
  ],
});

export const hipobuy = collection('HipoBuy', 'Official HipoBuy Custom Order', 'https://hipobuy.com/diy-order', '/faq/', {
  slug: 'choose-search-or-custom-order',
  title: 'When to Use HipoBuy Search or Custom Order',
  description: 'Start with an original product URL and account for seller options if the automatic import is incomplete.',
  links: [['See how to buy through HipoBuy', '/how-to-buy/'], ['Search saved Weidian finds', '/spreadsheet/']],
  sections: [
    ['Search for the source listing first', 'HipoBuy’s homepage accepts a product link, name or HipoBuy order number. If you are starting with a Findsheet result, take the original marketplace link and use it in HipoBuy. Compare the title, market and seller item ID with the source before you choose an option.'],
    ['Use the custom form for a specific import problem', 'If the listing opens at the seller but the import omits your size or color, save the missing seller option and its associated picture. Enter the link, price and requested quantity in the fields available through Custom Order. If the seller has removed the item, ask for availability before submitting.'],
    ['Keep the record distinct from a forwarding request', 'For a custom purchase you are asking the agent to buy from the seller. If you already ordered the goods yourself, start with HipoBuy’s Forwarding Order workflow and its receiving instructions. In either case, retain the identifiers that let you match the goods to the warehouse record.'],
  ],
});

export const itao = collection('iTaoBuy', 'Official iTaoBuy freight estimate', 'https://www.itaobuy.com/freight-estimate', '/faq/', {
  slug: 'measure-before-comparing-freight',
  title: 'Measure an iTaoBuy Parcel Before Comparing Freight Quotes',
  description: 'Use gross weight and exterior box dimensions to compare like-for-like routes in the iTaoBuy estimator.',
  links: [['Read the iTaoBuy buying guide', '/guides/how-to-buy/']],
  sections: [
    ['Separate product and parcel measurements', 'Write down which items are going together and whether they will keep their original boxes. The listing dimensions can describe an individual item. Estimate the entire parcel, including the outer carton and protection, when you use iTaoBuy’s freight estimate.'],
    ['Save two plausible layouts for bulky goods', 'For example, compare a pair of shoes in its own box with the same pair protected in a smaller carton. Keep the destination and accurately described contents constant. Record the weight and size estimate for each layout and compare the route choices and total price.'],
    ['Use the measured box when the warehouse prepares it', 'Update the estimator with gross weight and outside dimensions in the requested units. Check the available routes and included services. If a line changes, provide iTaoBuy support the new carton measurements and selected item types so it can verify eligibility.'],
  ],
});

export const litbuy = collection('Litbuy', 'Official Litbuy Help Center', 'https://litbuy.com/help', '/faq/', {
  slug: 'replace-an-outdated-listing',
  title: 'Find a Current Litbuy Listing When an Archived Weidian Link Stops Working',
  description: 'Recover the original item ID, compare a replacement and confirm current terms before buying through Litbuy.',
  links: [['Read the Litbuy shopping guide', '/guide/']],
  sections: [
    ['Check what the original link still provides', 'The Sheet Lab catalog uses a historical catalog snapshot. Copy the saved Weidian ID and open the seller URL. A current listing may show an unavailable option or a changed price. Save the source photos and style information you can use to look for alternatives.'],
    ['Make a second record for any replacement', 'Search the product name, a distinct detail or a cropped image. Check the new seller’s size chart and currently available options. Keep the new item ID and listing separate from the archived one, then open the replacement on Litbuy and recalculate the product and domestic delivery amounts.'],
    ['Recheck the warehouse and returns steps for the replacement', 'Use Litbuy’s Help Center to confirm the ordering and after-sales workflow. After receiving inspection photos for the new order, check the correct option or ask about a missing view. Use the actual packed dimensions when you are ready for the shipping quote.'],
  ],
});

export const lovegobuy = collection('LoveGoBuy', 'Official LoveGoBuy shipping estimator', 'https://m.lovegobuy.com/shipping/estimation/index', '/faq/', {
  slug: 'compare-rehearsal-parcel-quotes',
  title: 'Compare a LoveGoBuy Rehearsal Parcel With the Original Estimate',
  description: 'Use the destination, product type and measured box to explain differences between LoveGoBuy freight quotes.',
  links: [['Follow the LoveGoBuy buying guide', '/guide/how-to-buy/']],
  sections: [
    ['Create a baseline before the warehouse packs', 'Use LoveGoBuy’s estimator with the intended country or region, product categories, exterior dimensions in centimeters and weight in kilograms. Save the eligible lines next to the inputs. If you are comparing two packing options, use two complete sets of inputs rather than combining the best parts of both.'],
    ['Use Rehearsal Parcel for a measurement that affects your choice', 'If a bulky item could change the eligible route, check the availability and cost of rehearsal packing in the account. Compare the resulting packed box with the earlier assumptions. Protect fragile parts even when a smaller carton could reduce the estimate.'],
    ['Reconcile the final line on the same basis', 'Run the measured values through the same destination and contents. Compare the billed weight, route restrictions and any packaging costs in the parcel record. If the amount differs, attach the parcel ID and both measurement sets to a question for LoveGoBuy support.'],
  ],
});

export const oopbuy = collection('OopBuy', 'Official Oopbuy beginner guide', 'https://oopbuy.com/notice/1740653409764216834', '/faq/', {
  slug: 'reconcile-my-shipments-freight',
  title: 'Reconcile an OopBuy Waybill Estimate With My Shipments',
  description: 'Follow a parcel from My Warehouse to its final freight in My Shipments and compare both amounts.',
  sections: [
    ['Prepare the waybill from the warehouse', 'Check View order for seller shipments still in transit and open My Warehouse for the received items. Choose the ones you have inspected and want to combine. Review their contents and packing requirements before entering the estimated freight and creating the waybill.'],
    ['Check the final weight and rate in My Shipments', 'After warehouse packing, open the corresponding shipment and note the actual size, weight, route and any fees. Compare those figures with the original estimate. A larger box can change the billed weight or line even when the purchase orders in the box are the same.'],
    ['Match the adjustment to the correct parcel', 'If your account shows a difference, compare the amounts in My Shipments using the waybill reference. Give Oopbuy support the original deposit, final freight and the measured figures if you need an explanation. Keep the parcel reference for tracking after dispatch.'],
  ],
});

export const sugargoo = collection('Sugargoo', 'Official Sugargoo return and refund guidance', 'https://blog.sugargoo.com/sugargoo-returns-refunds-guide/', '/faq/', {
  slug: 'resolve-an-order-at-the-right-stage',
  title: 'Choose the Sugargoo Cancellation or Return Step for Your Order',
  description: 'Identify whether a purchase is unprocessed, with its seller, or in the warehouse before asking for a resolution.',
  links: [['Read the Sugargoo buying guide', '/guide/']],
  sections: [
    ['Read the live order status first', 'Find the purchase order in Sugargoo and note the most recent status and seller update. An order awaiting a purchase can show different actions from goods the seller has already dispatched. Follow the current order screen and support guidance before trying to cancel.'],
    ['If the item is in the warehouse, document the condition', 'Compare the size, color and details shown in its inspection pictures with the seller option you approved. If an item arrived wrong, attach the receipt record and a clear comparison to the request. Check eligibility and any seller postage in the return or refund process.'],
    ['Follow the resolution through the same order', 'Save the approved next step, any cost and the expected refund or replacement action. Keep the item out of international shipping while the case is open. Confirm any replacement’s label and visible condition when it reaches the warehouse.'],
  ],
});

export const usfans = collection('USFans', 'Official USFans service overview', 'https://usfans.com/page/about', '/faq/', {
  slug: 'request-warehouse-photos-before-repacking',
  title: 'Check Your USFans Warehouse Photos Before Choosing Repacking',
  description: 'Identify which labels and protective packaging you want checked before combining USFans orders.',
  links: [['Follow the illustrated USFans shopping steps', '/guides/how-to-buy/']],
  sections: [
    ['Start with the pictures for your order', 'Find the item in your USFans account and compare its size label, selected option and visible condition with the listing. The Findsheet can show reference photos for the same product, while your order record identifies the particular item received.'],
    ['Ask about protection as well as appearance', 'For footwear or fragile contents, check whether the original packaging appears in the pictures. Ask USFans what kind of photo or reassurance is available if a component is hidden. Specify the order number and which feature matters to your decision to keep or replace the box.'],
    ['Use repacking choices to prepare the consolidation', 'USFans describes shipment consolidation and repacking in its service overview. Compare the size and weight of the combined carton and available protection, then check route restrictions and total fees for the exact items you want to include. Resolve any damage question before submitting.'],
  ],
});

export const vigor = collection('VigorBuy', 'Official VigorBuy route estimator', 'https://vigorbuy.com/estimation', '/faq/', {
  slug: 'compare-eligible-vigorbuy-routes',
  title: 'Compare Eligible VigorBuy Shipping Routes for a Mixed Parcel',
  description: 'Choose routes based on destination, weight and which products can travel together.',
  links: [['Read the illustrated VigorBuy guide', '/guides/how-to-buy/']],
  sections: [
    ['Build one accurate description of the box', 'Write down the destination, intended items and gross weight. Include container characteristics that can affect the selected route. Use the VigorBuy estimator for preliminary comparisons, then confirm the exact contents in the warehouse submission.'],
    ['Check line eligibility before comparing prices', 'Compare the route offered by country, shipment weight and package size where required. If one item changes the acceptable routes, check with VigorBuy about the permitted combined package or a separate parcel. Compare the cost of both valid configurations.'],
    ['Update the quote after measurement', 'Use the actual amount of packaging and warehouse dimensions when you have them. Record what the chosen line includes and check the amount in the parcel before paying. A smaller eligible parcel can be worth comparing, especially when the items have different protection needs.'],
  ],
});

export const ponybuy = collection('PonyBuy', 'Official PonyBuy shopping service', 'https://www.ponybuy.com/', '/faq/', {
  slug: 'track-two-legs-of-ponybuy-shipping',
  title: 'Track the Two Delivery Legs of a PonyBuy Order',
  description: 'Follow seller-to-warehouse receipt separately from the international parcel sent by PonyBuy.',
  links: [['Read the illustrated PonyBuy buying guide', '/guides/how-to-buy/']],
  sections: [
    ['Follow the purchase from each seller', 'PonyBuy’s shopping service starts from a product link and sends the purchase to its warehouse. Use the individual seller order and domestic tracking details to check what the seller dispatched. If you bought from several stores, record each item ID and expected quantity with its own order.'],
    ['Match received contents before combining orders', 'Check the warehouse inspection record once the product arrives. Reconcile the option and quantity against the placed order. If there is a mismatch, ask PonyBuy about inspection and after-sales support before selecting the international shipment.'],
    ['Use the parcel record for delivery to your address', 'PonyBuy describes selecting warehouse goods and consolidating them into a single shipment. After dispatch, follow the parcel’s carrier tracking number and note any later local carrier reference. If a seller delivery is still in transit, keep its domestic reference outside the international parcel tracking record.'],
  ],
});

export const superbuy = collection('Superbuy', 'Official Superbuy shopping guide', 'https://www.superbuy.com/en/page/shopguidelines/', '/faq/', {
  slug: 'confirm-the-two-superbuy-payments',
  title: 'Confirm the Two Superbuy Payments From a Weidian Listing to a Parcel',
  description: 'Use a live Findsheet product to match the seller item, initial order and international shipping charges.',
  links: [['Open the Weidian listing example for item 7854168607', '/products/7854168607/'], ['Follow the illustrated Superbuy buying guide', '/guide/']],
  sections: [
    ['Confirm the exact item on the first order', 'Open item 7854168607 in the catalog and save the original Weidian link. Follow its Superbuy purchase link and verify the item ID, size, color and quantity. Check the seller price for that option and domestic delivery to the warehouse. Keep the Superbuy order number with the seller reference.'],
    ['Decide what to ship after warehouse QC', 'Use My Warehouse to check the pictures for the order and compare the received option with the original seller choice. If the label or quantity is uncertain, ask for clarification while it is stored. If you want to combine cleared items, check the applicable packing choices for the combined carton.'],
    ['Review the international payment with a parcel reference', 'Check the destination and compare eligible lines using gross weight and outside carton size. Record the shipping charge, services and parcel ID separately from what you paid when placing the seller order. After dispatch, use the carrier information for that parcel to track the overseas leg.'],
  ],
});

export const joyagoo = collection('Joyagoo', 'Official Joyagoo shopping guidance', 'https://mapi.joyagoo.com/help-center/shopping-assistant-guidance/', '/faq/', {
  slug: 'read-joyagoo-order-and-parcel-status',
  title: 'Read Joyagoo Order Status From Processing to Overseas Dispatch',
  description: 'Use the correct record for Joyagoo seller purchases, warehouse receipt and international freight.',
  links: [['Follow the illustrated Joyagoo shopping guide', '/how-to-buy/'], ['Check warehouse and parcel questions', '/faq/']],
  sections: [
    ['Follow the purchase order until the warehouse receives it', 'Open the order and check the latest status. Joyagoo’s official guide distinguishes Order Processing from Purchased. A purchased item still needs to be sent by the seller and received at the warehouse. Retain the original seller link and variant so you can confirm any question from the buyer.'],
    ['Compare the warehouse record with the seller order', 'When the item arrives, compare available inspection photos, quantity and visible options with the order. When several separate purchases are ready, check which ones you want in this shipment. Keep an item with a missing label photo or an unresolved discrepancy outside the parcel until you can act on it.'],
    ['Match a shipping charge to the parcel after packing', 'Select a destination and eligible route, then save the parcel ID and any initial freight shown at submission. Check the parcel record for the packed weight and final amount. If a deposit adjustment is unclear, ask Joyagoo support using both amounts, the selected route and the measured box.'],
  ],
});
