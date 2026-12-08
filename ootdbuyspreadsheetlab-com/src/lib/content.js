import { sampleId, buy, productPath } from './shared.js';

export const officialGuide = 'https://ootdbuy.com/notice/guide';
const sampleSearch = '/spreadsheet/?q=' + sampleId;
const qcExample = productPath('7405460467') + '#qc-photos';

export const guide = [
  { id: 'search', title: 'Find the exact Weidian item',
    text: 'Search this spreadsheet by name, original Weidian link, or item ID. Try 7846389692, then open the matching result. If you have only a photo, use Image Search from the top menu.',
    label: 'Try the sample search', href: sampleSearch, alt: 'The spreadsheet search results for Weidian item 7846389692' },
  { id: 'detail', title: 'Check the product and open OOTDBuy',
    text: 'Match the item number, compare seller photos and check the reference price. Select Buy on OOTDBuy to open the matching agent listing. Confirm the latest price and stock there.',
    label: 'View the sample product', href: productPath(sampleId), alt: 'The spreadsheet product detail with the Buy on OOTDBuy button' },
  { id: 'variants', title: 'Select color, size, and quantity',
    text: 'On OOTDBuy, select the exact color and size, then check the quantity. Add the selection to your cart if you plan to review several products together, or choose Buy Now to review this item on its own.',
    label: 'Open the item on OOTDBuy', href: buy(sampleId), official: true, alt: 'OOTDBuy variant controls and the Buy Now button' },
  { id: 'checkout', title: 'Review the purchase order',
    text: 'Check the item subtotal and domestic delivery charge. Add any purchase notes, confirm the destination country requested by OOTDBuy, and review the order total before choosing your payment method.',
    label: 'Open the official walkthrough', href: officialGuide, official: true, alt: 'OOTDBuy purchase checkout with order charges and payment action' },
  { id: 'qc', title: 'Inspect warehouse QC photos',
    text: 'Check the variant, label, quantity and visible condition before shipping. This spreadsheet shows archived QC when available. For your purchase, check your own warehouse record on OOTDBuy and raise discrepancies there before submitting a parcel.',
    label: 'View the spreadsheet QC example', href: qcExample, alt: 'Archived warehouse inspection photos shown on a spreadsheet product page' },
  { id: 'waybill', title: 'Combine warehouse items and create a waybill',
    text: 'In Warehouse, select the inspected items you want to send together. Enter your delivery address, compare the eligible routes, and review any packaging or insurance options before submitting the waybill.',
    label: 'Open the official walkthrough', href: officialGuide, official: true, alt: 'OOTDBuy waybill review with the Submit button highlighted' },
  { id: 'freight', title: 'Review the international shipping deposit',
    text: 'Check the estimated freight for the selected route and address. The amount shown at this point is a deposit. OOTDBuy calculates the final cost after the warehouse packs and measures your parcel.',
    label: 'Open the official walkthrough', href: officialGuide, official: true, alt: 'OOTDBuy international freight payment with an example total' },
  { id: 'confirm-freight', title: 'Confirm the final freight and track delivery',
    text: 'Compare the final freight with the prepaid amount and review any difference in your account. Once the parcel ships, check its status in OOTDBuy and use the carrier tracking number when available.',
    label: 'Open the official walkthrough', href: officialGuide, official: true, alt: 'OOTDBuy shipping summary comparing final cost with the prepaid amount' },
];

export const faq = [
  { id: 'finding-products', title: 'OOTDBuy spreadsheet, Weidian links and image search', entries: [
    ['How do I find shoes, hoodies, and other OOTDBuy finds?', 'Browse the Findspreadsheet catalog by category or search for a product name or Weidian item ID. Use the catalog filters to narrow the results and sort by date, popularity, or price.', 'Browse the OOTDBuy spreadsheet', '/spreadsheet/'],
    ['How do I open a Weidian product link in OOTDBuy?', 'Paste the original Weidian link or its item ID into the spreadsheet search. Open the result and choose Buy on OOTDBuy. Compare the listing photos and confirm the variant before placing your order.', 'Try the Weidian sample', sampleSearch],
    ['Can I use OOTDBuy image search with a photo?', 'Open Image Search and upload a clear reference photo. The spreadsheet compares it with indexed Findspreadsheet images and shows similar listings. Open a result to check the original product and seller.', 'Open Image Search', '/image-search/'],
  ] },
  { id: 'orders-and-prices', title: 'OOTDBuy orders, prices and currency', entries: [
    ['How do I order through the OOTDBuy spreadsheet?', 'Open a product and select Buy on OOTDBuy. On OOTDBuy, confirm the color, size, quantity, and item price. Review the domestic delivery charge and order total before paying.', 'Read the buying guide', '/how-to-buy/'],
    ['Does the spreadsheet price include OOTDBuy shipping fees?', 'The spreadsheet shows a Findspreadsheet reference price for the item. Check domestic delivery and any service charges at checkout. OOTDBuy quotes international shipping separately for the parcel.'],
    ['Does changing the spreadsheet language change the currency?', 'Language and currency are independent. USD is the default and the other currencies are reference conversions. OOTDBuy shows the payment currency and amount for the actual order.'],
  ] },
  { id: 'warehouse-qc', title: 'OOTDBuy warehouse QC photos', entries: [
    ['Where can I find QC photos for an OOTDBuy product?', 'Open the product here and scroll to QC Photos to see warehouse records where available in Findspreadsheet. For your own order, review the inspection photos in your OOTDBuy warehouse account.', 'View a QC example', qcExample],
    ['What should I check in OOTDBuy QC photos before shipping?', 'Compare the color, size label, quantity, and visible condition with the option you ordered. Raise any discrepancy with OOTDBuy while the item is still in the warehouse.', 'See the QC step', '/how-to-buy/#qc'],
    ['What if an OOTDBuy listing has no warehouse QC photos?', 'Use the separately labeled product photos to review the seller listing. For inspection photos of the item you ordered, check your own OOTDBuy warehouse after it arrives.'],
  ] },
  { id: 'shipping-and-tracking', title: 'OOTDBuy shipping calculator, warehouse parcels and tracking', entries: [
    ['How do I estimate OOTDBuy international shipping costs?', 'Use the Shipping Calculator on OOTDBuy with your destination and estimated parcel weight. Compare the eligible routes. The final cost depends on the packed parcel and the route you choose.', 'Open OOTDBuy', 'https://ootdbuy.com/'],
    ['Can I combine several OOTDBuy warehouse items into one parcel?', 'In Warehouse, select the items that have arrived and passed your photo check. Create a waybill, then check the destination address, eligible shipping routes, and packaging options.', 'See the waybill step', '/how-to-buy/#waybill'],
    ['How do I track an OOTDBuy parcel after shipping?', 'Open your parcel or waybill record in OOTDBuy to check its shipment status. Once a carrier tracking number appears, use it to look up updates directly with the carrier.', 'See freight and tracking', '/how-to-buy/#confirm-freight'],
  ] },
];
