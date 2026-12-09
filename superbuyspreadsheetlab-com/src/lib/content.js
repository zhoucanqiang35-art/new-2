import { joinUrl, productPath, qcSampleId, sampleId } from './catalog.js';

export const officialGuide = 'https://www.superbuy.com/en/page/noviceguide/';
export const officialAppGuide = 'https://www.superbuy.com/en/page/shopguidelines/';
export const officialHelp = 'https://www.superbuy.com/en/page/help/index.html';
export const officialFees = 'https://www.superbuy.com/en/page/guide/feecomposition/';

export const steps = [
  { title: 'Find the original listing', text: 'Search this spreadsheet by product name, Weidian link or item ID. Compare the seller photos and reference price, then open the matching product page.', link: '/spreadsheet/', label: 'Browse the spreadsheet', image: 'listing' },
  { title: 'Open Superbuy and choose a variant', text: 'Select Buy on Superbuy from the listing. Sign in and check the item, color, size and quantity before adding it to your cart.', link: productPath(sampleId), label: 'Open an example listing', image: 'shopping' },
  { title: 'Review the item checkout', text: 'Check the item total, seller-to-warehouse delivery and any applicable fees. Pay through the checkout in your Superbuy account.', link: joinUrl, label: 'Join Superbuy', image: 'item-payment', sponsored: true },
  { title: 'Check the warehouse photos', text: 'Once the item is stocked, open My Warehouse. Check the photos for color, labels and visible damage. Contact Superbuy about any issue before you ship.', link: '/qc/?id=' + qcSampleId, label: 'Open a real QC example', image: 'warehouse' },
  { title: 'Combine items and choose a shipping line', text: 'Select the stored items you want in the same parcel. Enter the delivery address, compare the available lines and review any packaging or insurance options.', link: officialAppGuide, label: 'View Superbuy app instructions', image: 'parcel' },
  { title: 'Review and pay the shipping deposit', text: 'Check the estimated international shipping charge before payment. The final charge can change once the package is measured and the carrier bills the shipment.', link: officialFees, label: 'See Superbuy fee breakdown', image: 'shipping-payment' },
  { title: 'Track the dispatched parcel', text: 'After dispatch, open My Parcel and use the tracking number or logistics view for updates. Keep the parcel number if you need to contact support.', link: officialGuide, label: 'See the official parcel instructions', image: 'parcel-tracking' },
  { title: 'Check delivery and report issues', text: 'Check the parcel and products when they arrive. If anything is missing or damaged, retain the packaging and contact Superbuy with your parcel information and photos.', link: officialHelp, label: 'Open the Superbuy Help Center', image: 'delivery-confirmation' },
];

export const questions = [
  ['What is the Superbuy Spreadsheet Lab?', 'It is an independent guide that lists products from Findspreadsheet. Use search, product photos and available QC references here, then complete the purchase in your Superbuy account.'],
  ['How do I order a Weidian item through Superbuy?', 'Search here with the product name, the original Weidian URL or its numeric item ID. Open the result, choose Buy on Superbuy, and verify the original listing, variant and quantity during checkout.'],
  ['Why can the price here differ from my Superbuy checkout?', 'Our price is the Findspreadsheet product reference in USD. Changes at the seller, your selected variant, domestic shipping and any applicable service charges can affect the amount shown on Superbuy. International shipping is billed at the parcel stage.'],
  ['Where can I see QC photos for my own order?', 'Open My Warehouse after Superbuy receives and stocks the item. The QC Finder here shows shared reference photos tied to a Weidian listing. Check your own order photos before shipping.'],
  ['How long can Superbuy store my items?', 'Superbuy describes a 90-day free storage period in its official guide. Check the deadline shown for each item in My Warehouse, especially if you are waiting for other items to arrive.'],
  ['Can I send several orders as one parcel?', 'Yes. Select the items already stored in My Warehouse and submit them for shipment together. Superbuy shows eligible lines and any additional options for the items and destination you selected.'],
  ['How does Superbuy calculate international shipping?', 'The parcel estimate uses factors such as destination, shipping line and estimated package weight. Charges may be adjusted after weighing and carrier billing. Check the final parcel breakdown for any adjustment.'],
  ['What should I do if the QC photos show the wrong variant or visible damage?', 'Compare the photos with your order details, then contact Superbuy from the order before sending the parcel. Include the order number, the affected variant and the relevant photos.'],
  ['Can I request a return or refund?', 'Use Superbuy’s order enquiry or after-sales support. Eligibility can depend on the seller, current order status and the applicable return window. Contact support promptly and provide your order or parcel number.'],
  ['How do I track a parcel after Superbuy ships it?', 'Open My Parcel in your Superbuy account to find the tracking information. If something arrives damaged or incomplete, keep the packaging and use the parcel number when contacting support.'],
  ['What if a product link is broken or a size is sold out?', 'Open the original Weidian listing and review current options. Search the item ID again or use Image Search to find a similar listing, then confirm the new seller and item before ordering.'],
  ['Can I search from a screenshot without a product link?', 'Yes. Upload a JPG, PNG, WebP or GIF in Image Search. Crop away unrelated text and borders so the item fills the picture. The tool compares your photo with the Findspreadsheet image index.'],
];
