import { sampleId, buy, productPath } from './shared.js';

export const officialGuide = 'https://oopbuy.com/notice/1740653409764216834';
export const shippingEstimate = 'https://oopbuy.com/estimation';
const sampleSearch = '/spreadsheet/?q=' + sampleId;
const qcExample = productPath('7405460467') + '#qc-photos';

export const guide = [
  {
    id: 'search', title: 'Find the exact Weidian item',
    text: 'Search this spreadsheet by name, original Weidian link, or item ID. Try 7846203039, then open the matching result. If you have only a photo, use Image Search from the top menu.',
    label: 'Try the sample search', href: sampleSearch,
    alt: 'Search field filled with the Weidian item ID and the matching spreadsheet result',
    points: [[20, 23]], own: true,
  },
  {
    id: 'detail', title: 'Check the product and open Oopbuy',
    text: 'Match the item number, compare seller photos and check the reference price. Select Buy on Oopbuy to open the matching agent listing. Confirm the latest price and stock there.',
    label: 'View the sample product', href: productPath(sampleId),
    alt: 'Spreadsheet product detail with the Buy on Oopbuy button beside the product photos',
    points: [[76, 37]], own: true,
  },
  {
    id: 'variants', title: 'Select style, size and quantity',
    text: 'Sign in or use Join Oopbuy to register. On the Oopbuy product page, confirm color or style, size and quantity. Review any seller notes before adding the item to your cart or starting checkout.',
    label: 'Open the Oopbuy listing', href: buy(sampleId),
    alt: 'Oopbuy product page with official markings for style, size and Buy Now',
    points: [[52, 41]],
  },
  {
    id: 'order', title: 'Pay for the items and view your order',
    text: 'Review the item subtotal, domestic delivery and any fees displayed at checkout. After completing payment on Oopbuy, select View Order to follow the purchase and the seller’s delivery to the warehouse.',
    label: 'See the official order walkthrough', href: officialGuide,
    alt: 'Oopbuy payment success page with Continue Shopping and View Order actions',
    points: [[29, 64]],
  },
  {
    id: 'qc', title: 'Inspect warehouse QC photos',
    text: 'Check the variant, label, quantity and visible condition before shipping. This spreadsheet shows archived QC when available. For your purchase, check your own warehouse record on Oopbuy and raise discrepancies there before submitting a parcel.',
    label: 'View the spreadsheet QC example', href: qcExample,
    alt: 'Actual spreadsheet detail section showing warehouse QC images for a knit sweater',
    points: [[12, 16]], own: true,
  },
  {
    id: 'warehouse', title: 'Select items in My Warehouse',
    text: 'Wait for the items you want to combine to arrive. In My Warehouse, select those items together and start a waybill. Leave anything you want to ship separately unchecked.',
    label: 'See the official warehouse walkthrough', href: officialGuide,
    alt: 'Oopbuy My Warehouse list with item selection and the parcel creation action',
    points: [[32, 41], [70, 87]],
  },
  {
    id: 'parcel', title: 'Create the waybill and review packaging',
    text: 'Check the delivery address before submitting. Compare the available routes and any packing or insurance options. For an estimate before ordering, use the Oopbuy shipping calculator with your destination, product type, weight and dimensions.',
    label: 'Open the Oopbuy shipping calculator', href: shippingEstimate,
    alt: 'Official Oopbuy waybill screen with packaging, insurance and Submit Parcel controls',
    points: [[39, 35], [76, 78]],
  },
  {
    id: 'freight', title: 'Review estimated and final freight',
    text: 'Review the estimated international freight before approving payment. Once Oopbuy packs and measures the parcel, check My Shipments for the final amount and any balance due or credit.',
    label: 'See the official freight walkthrough', href: officialGuide,
    alt: 'Official Oopbuy freight checkout with the total and payment action',
    points: [[69, 79]],
  },
  {
    id: 'tracking', title: 'Track the dispatched parcel',
    text: 'After dispatch, open the parcel or waybill record to find its tracking history. Keep the tracking number and use the carrier’s updates if the shipment is handed off to a local delivery service.',
    label: 'See the official shipment walkthrough', href: officialGuide,
    alt: 'Official Oopbuy shipment list with parcel status and the tracking action',
    points: [[77, 45]],
  },
];

export const faq = [
  {
    id: 'finding-products', title: 'Oopbuy spreadsheet and product search',
    entries: [
      ['What is an Oopbuy spreadsheet and how do I use it?', 'It is a catalog for finding items by category, product name, photo or Weidian ID before opening them on Oopbuy. Browse a category such as Shoes or Hoodies & sweaters, compare the pictures and prices, then use Buy on Oopbuy from the product page.'],
      ['How do I open a Weidian link on Oopbuy?', 'Paste the Weidian listing URL or the digits after itemID= into Search Products. Open the matching result and choose Buy on Oopbuy. Check the same ID on both pages before selecting a variant.', 'Try the Weidian sample', sampleSearch],
      ['How does Oopbuy image search work on this spreadsheet?', 'Upload, paste or drop one clear product photo on Image Search. The preview compares it with the Findspreadsheet photo index and ranks similar results. Crop out labels, collages and other products. Confirm the item and seller from the listing.', 'Open Image Search', '/image-search/'],
      ['Can I browse Oopbuy shoes, hoodies and jackets by category?', 'Yes. Open a category from the homepage or spreadsheet. You can combine a category with a keyword and sort by newest, popularity, or price.', 'Browse shoes', '/categories/shoes/'],
    ],
  },
  {
    id: 'orders-and-prices', title: 'Oopbuy ordering, prices and fees',
    entries: [
      ['How do I buy from Oopbuy and check my order?', 'Open the item on Oopbuy, sign in, choose the exact color, size and quantity, then review the checkout total. After payment, use View Order to follow the agent purchase and warehouse delivery.', 'See the illustrated buying guide', '/how-to-buy/#order'],
      ['Are Oopbuy spreadsheet prices live?', 'This preview displays Findspreadsheet reference prices. Variants, stock, domestic shipping and exchange rates can change. Review the selected product’s current price and any applicable fees in Oopbuy checkout.'],
      ['Does the Oopbuy spreadsheet price include international shipping?', 'Treat the displayed amount as a reference item price. Check domestic delivery and other charges at checkout. International freight is quoted separately when you prepare a parcel from your warehouse items.'],
      ['Does changing the spreadsheet language change the currency?', 'Language and currency are independent. USD is the default and the other currencies are reference conversions. Oopbuy shows the payment currency and amount for the actual order.'],
    ],
  },
  {
    id: 'warehouse-qc', title: 'Oopbuy QC photos and warehouse checks',
    entries: [
      ['Where can I find Oopbuy warehouse QC photos?', 'Open My Warehouse in Oopbuy and select the item from your order. The spreadsheet’s QC Photos panel displays available historical records. The warehouse record in your account shows the item received for your purchase.', 'View a QC example', qcExample],
      ['What should I check in an Oopbuy QC photo?', 'Confirm the color, size label, quantity and condition. Compare the warehouse images with your ordered variant and the seller listing. If something is wrong or unclear, contact Oopbuy about the order before adding the item to a parcel.'],
      ['Why are QC photos missing from an Oopbuy spreadsheet listing?', 'The preview may have no QC record for that specific seller item, or the lookup may still be pending. Seller photos show the listing. Warehouse photos show the item that was inspected. Use your own warehouse record to confirm what arrived.'],
    ],
  },
  {
    id: 'shipping-and-tracking', title: 'Oopbuy shipping calculator, parcels and tracking',
    entries: [
      ['How do I estimate Oopbuy shipping costs to the USA or another country?', 'Open Shipping Estimation. Select the destination and product type, enter the estimated weight in grams and dimensions in centimeters, then compare available routes. The final quote depends on the packed parcel and selected route.', 'Open Oopbuy Shipping Estimation', shippingEstimate],
      ['How do I consolidate several Oopbuy items into one parcel?', 'Wait for all selected items to reach the warehouse. In My Warehouse, select the ones to ship together, start a waybill and review the address, route and packing options before submitting.', 'See the warehouse step', '/how-to-buy/#warehouse'],
      ['Why can the final Oopbuy shipping charge differ from the estimate?', 'The first freight payment is based on the estimate. The packed weight, dimensions and route determine the final charge. Review My Shipments for any balance due or excess payment returned to your account.'],
      ['How do I track my Oopbuy parcel?', 'After dispatch, open the shipment or waybill in your Oopbuy account to see its tracking number and logistics history. Carrier updates may take time during international handoffs.', 'See the illustrated tracking step', '/how-to-buy/#tracking'],
    ],
  },
];
