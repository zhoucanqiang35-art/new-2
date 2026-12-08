import { buy } from '../lib/shared.js';

export const officialGuide = 'https://orientdig.com/help-center';
export const freight = 'https://orientdig.com/estimation';
export const support = officialGuide;

const sampleId = '7321418559';
const sample = '/products/' + sampleId + '/';
const search = '/spreadsheet/?q=' + sampleId;
const qcSample = sample + '#warehouse-qc';
const screens = {
  search: ['search', 21, 17, 'Search products'],
  image: ['image-search', 52, 68, 'Upload an image'],
  buy: ['buy', 81, 60, 'Buy on OrientDig'],
  qc: ['qc', 22, 46, 'Warehouse QC photos'],
  payment: ['help-center', 8, 40, 'Orders and payment'],
  shipping: ['shipping', 41, 37, 'Official Freight Calculator'],
  support: ['help-center', 34, 7, 'OrientDig Help Center'],
};

export const guideStages = [
  ['find-and-order', 'Find and order', [
    ['find', 'Find the exact item', 'Search this spreadsheet by product name or Weidian item ID. Open a result and compare its seller photos, reference price, and item number. Use Image Search when you have a photo and no useful keywords.', search, 'Try this search', screens.search],
    ['image', 'Find OrientDig products by image', 'Open Image Search and upload, paste, or drop a reference picture. Similar products appear by visual match. Use the listing and its options to confirm the exact item. Your query photo is processed in your browser.', '/image-search/', 'Image Search', screens.image],
    ['compare', 'Check public QC', 'Open QC Photos and enter the Weidian item ID to look for archived warehouse photos. You can also check the QC section on a product page. Item 7321418559 is an example with archived photos.', qcSample, 'Open the QC sample', screens.qc],
    ['order', 'Choose a variant on OrientDig', 'Open the item in FindHub and select Buy on OrientDig. On the agent page, verify the seller and item, choose your variant and quantity, then review the order total before paying. OrientDig purchases the item from the seller and receives it at its warehouse.', buy(sampleId), 'Open OrientDig example', screens.buy],
  ]],
  ['payment-and-qc', 'Pay and inspect', [
    ['pay', 'Review checkout and payment', 'Review the item total, applicable delivery within China, and available payment methods at checkout. Save the order number. International shipping is quoted when you prepare a parcel.', officialGuide, 'OrientDig Help Center', screens.payment],
    ['inspect', 'Inspect warehouse photos', 'Go to User Center → Warehouse in OrientDig after your items arrive. Compare the pictured variant, label, measurements, and condition. Request an additional photo or contact the agent before submitting the parcel if you see a problem.', qcSample, 'Open the QC sample', screens.qc],
  ]],
  ['shipping-and-delivery', 'Shipping and delivery', [
    ['ship', 'Estimate shipping and prepare a parcel', 'Check the destination, actual weight, package dimensions, and product restrictions in the Freight Calculator. In Warehouse, select the items you want to consolidate, enter your address, choose an available route, and review the estimated deposit.', freight, 'Shipping calculator', screens.shipping],
    ['receive', 'Confirm receipt or request help', 'Compare the goods received with your order and warehouse photos. Confirm receipt in Parcels when you have checked the delivery. Use the parcel’s after-sales option if you need help with missing or damaged items.', support, 'Contact OrientDig support', screens.support],
  ]],
];

export const faqTitle = 'OrientDig Spreadsheet FAQ';

export const faqs = [
  ['spreadsheet', 'OrientDig spreadsheet and product search', [
    ['What is the OrientDig spreadsheet?', 'It is an independent Findspreadsheet catalog for finding products and comparing buying links. OrientDig handles the account, order, warehouse, payment, and shipping after you open its site.', ['View spreadsheet', '/spreadsheet/']],
    ['How do I search by Weidian item ID?', 'Paste the original Weidian product link or its itemID into the spreadsheet search bar. Product names and supported OrientDig product URLs work too. If the listing is absent, search the exact ID once, then try the original link on OrientDig.', ['Try this search', search]],
    ['How does OrientDig image search work on FindHub?', 'Open Image Search and upload, paste, or drop a reference picture. Similar products appear by visual match. Use the listing and its options to confirm the exact item. Your query photo is processed in your browser.', ['Image Search', '/image-search/']],
    ['Can I find Taobao, Tmall or 1688 items in this OrientDig spreadsheet?', 'This FindHub catalog indexes Weidian items. OrientDig also accepts supported Taobao, Tmall and 1688 product links on its own platform. Paste those original seller links directly into OrientDig.', ['OrientDig Help Center', officialGuide]],
  ]],
  ['warehouse-qc', 'OrientDig QC photos and warehouse inspection', [
    ['How do I find OrientDig QC photos by Weidian item ID?', 'Open QC Photos and enter the Weidian item ID to look for archived warehouse photos. You can also check the QC section on a product page. Item 7321418559 is an example with archived photos.', ['QC Photos', '/qc-photos/']],
    ['How do seller photos and warehouse QC differ?', 'Seller photos show the listing. Warehouse QC photos record an actual inspection, sometimes for another order of the same product. Review your own warehouse record for the exact item that arrived.', ['Open the QC sample', qcSample]],
    ['What should I inspect in QC photos?', 'Compare the variant and size label, count the pieces, and look for visible damage or mismatched details. Ask for a close-up or measurements through the order when the available views leave an important question open.', ['Buying Guide', '/how-to-buy/#step-inspect']],
    ['What if the OrientDig QC finder shows no photos?', 'The current archive may not contain inspection photos for that listing. Use the seller gallery to review the advertised item. If you place an order, check its own warehouse photos before submitting the parcel.', ['Buying Guide', '/how-to-buy/#step-inspect']],
  ]],
  ['price-payment', 'OrientDig ordering, USD prices and payment', [
    ['How do I order Weidian finds through OrientDig?', 'Open the item in FindHub and select Buy on OrientDig. On the agent page, verify the seller and item, choose your variant and quantity, then review the order total before paying. OrientDig purchases the item from the seller and receives it at its warehouse.', ['Full buying guide', '/how-to-buy/#step-order']],
    ['What if the seller is out of stock or changes the price?', 'Open the item order and use Order Enquiry to ask the agent about the change. Confirm any replacement style, size, or revised total before agreeing to it.', ['OrientDig Help Center', officialGuide]],
    ['Does the OrientDig spreadsheet price include international shipping?', 'The spreadsheet converts the catalog item price from CNY using a dated reference rate. Domestic delivery, payment fees, international shipping, packaging services, and any applicable taxes may add to your total.', ['Shipping calculator', freight]],
    ['Can I change the spreadsheet currency without changing the language?', 'Yes. The currency selector changes the displayed price conversion, while the language selector controls supported interface text. Both selections are saved separately in your browser.'],
    ['Can I open the same Weidian item with another shopping agent?', 'Open Other purchasing platforms on the product detail page and choose a supported agent. Compare the same Weidian item ID and confirm each agent’s current price, variant availability and shipping options.', ['View spreadsheet', '/spreadsheet/']],
  ]],
  ['shipping', 'OrientDig shipping calculator, parcels and tracking', [
    ['How do I use the OrientDig shipping calculator?', 'Open the OrientDig Freight Calculator and enter your destination and estimated package details. Use those route quotes for planning. The warehouse measures the finished parcel before the final charge is confirmed.', ['Shipping calculator', freight]],
    ['What is chargeable weight?', 'A route can bill by actual weight, volumetric weight based on dimensions, or a route-specific rule. Compare the billing mode and minimum weight in the freight quote. A large light package can still cost more than expected.', ['Official Freight Calculator', freight]],
    ['Can I consolidate multiple orders into one OrientDig parcel?', 'When the items are available in Warehouse, select the ones you want in the same parcel. Compare the new chargeable weight and route restrictions before paying the parcel deposit.', ['Buying Guide', '/how-to-buy/#step-ship']],
    ['Can I ship an item with batteries or other restrictions?', 'Enter the actual item type in the freight calculator and check the routes offered for that destination. Restrictions and requirements vary by route. Confirm eligibility with OrientDig before purchasing if you cannot identify an eligible route.', ['Shipping calculator', freight]],
    ['Where do I track a OrientDig parcel after dispatch?', 'Open Parcels in your OrientDig account and select the shipment to find its current status and tracking details. If the route shows a carrier tracking number, you can also check that carrier’s tracking page.', ['OrientDig Help Center', officialGuide]],
  ]],
];
