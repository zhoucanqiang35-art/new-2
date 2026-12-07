export const officialGuide = 'https://www.lolobuy.com/helpCenter/1242296499766165';
export const freight = 'https://www.lolobuy.com/estimate';
export const refundHelp = 'https://www.lolobuy.com/helpCenter/1242297000395937';
const example = '/product/7770650193/';

export const steps = [
  {
    title: 'Find the exact Weidian item',
    text: 'On LoloBuy Findsheet, paste the seller URL, enter a Weidian item ID, or search by name. For example, search 7770650193. Open the result and compare the item ID and product photos with your original listing.',
    shot: 'search', alt: 'Findsheet homepage with a Weidian item ID in the search box',
    caption: 'Findsheet · Enter the ID, then select Search.',
    marks: [[43,57]], href: '/search/?q=7770650193', link: 'Try the sample search',
  },
  {
    title: 'Compare the product gallery and options',
    text: 'Use the thumbnails under the main image to inspect the listing. If FindSpreadsheet provides styles or sizes, select one to preview its label or image. Copy product link copies the original Weidian URL. Keep that link when comparing the same item across agents.',
    shot: 'detail', alt: 'Findsheet detail page showing the gallery and LoloBuy purchase button',
    caption: 'Findsheet · Check the seller photos and item ID before continuing.',
    marks: [[72,29]], href: example, link: 'Open the sample product',
  },
  {
    title: 'Continue to LoloBuy and choose the variant',
    text: 'Select Buy on LoloBuy on the Findsheet product page. Check that the title, images and seller link match. Select the exact style, size and quantity on LoloBuy again and read the current stock and pricing. If a direct link opens with no product details, copy the original Weidian link and search for it on LoloBuy.',
    shot: 'official-product', alt: 'Public LoloBuy listing showing product options, domestic shipping and buying controls',
    caption: 'LoloBuy · Public listing example showing the product and options.',
    marks: [[54,72]], href: 'https://www.lolobuy.com/', link: 'Go to LoloBuy',
  },
  {
    title: 'Review the first payment',
    text: 'In your LoloBuy account, review the item price, shipping from the seller to the China warehouse, and any fees shown at checkout. Confirm the quantity and variant before paying. The international parcel has a separate payment stage. Use the payment methods actually offered for your order.',
    shot: 'payment', alt: 'Official LoloBuy product page distinguishing item payment from international shipping',
    caption: 'LoloBuy product page · Item payment precedes international parcel payment.',
    marks: [[29,20]], href: officialGuide, link: 'Read the official purchase guide',
  },
  {
    title: 'Check warehouse QC before shipping',
    text: 'Once your item arrives, open My Warehouse in your LoloBuy account and review the photos for your order. Match the color, size label, quantity and visible condition. If the photos show a discrepancy, contact LoloBuy before submitting the parcel. The Findsheet photos below show an example from a previously inspected item.',
    shot: 'qc', alt: 'Findsheet warehouse inspection photographs for a real item',
    caption: 'Findsheet · Example warehouse photos. Use your own order’s QC for the shipping decision.',
    marks: [[29,34]], href: example+'#warehouse-qc', link: 'See the QC example',
  },
  {
    title: 'Estimate international shipping',
    text: 'Open LoloBuy’s Shipping Fee Estimation tool. Select a destination, enter the parcel weight in grams, choose the relevant category and add packed dimensions in centimeters when known. Compare eligible routes and restrictions before you submit the parcel.',
    shot: 'freight', alt: 'Official LoloBuy freight estimator with destination, weight and dimensions',
    caption: 'LoloBuy · Use destination, weight and dimensions to compare routes.',
    marks: [[51,43]], href: freight, link: 'Open the official freight estimator',
  },
  {
    title: 'Select the items and submit a parcel',
    text: 'From My Warehouse, select the items that will travel together and confirm the destination address. Review the route, restrictions, packaging options and insurance choices. Check the projected cost again if you remove a shoe box, add protection or consolidate several purchases.',
    shot: 'parcel', alt: 'Official LoloBuy instructions for submitting a parcel from My Warehouse',
    caption: 'LoloBuy Help Center · Official parcel submission instructions.',
    marks: [], href: officialGuide, link: 'Read official parcel instructions',
  },
  {
    title: 'Review the international shipping payment',
    text: 'Review the parcel total and any deposit or adjustment in the submitted bill. The estimate can change once the packed parcel is weighed and measured. Check the recorded parcel weight and dimensions when the final charge differs from the estimate.',
    shot: 'deposit', alt: 'Official LoloBuy documentation about the international shipping deposit',
    caption: 'LoloBuy Help Center · Official explanation of shipping deposits.',
    marks: [], href: officialGuide, link: 'Read how the deposit is handled',
  },
  {
    title: 'Track and inspect the delivery',
    text: 'After dispatch, open Parcels in My LoloBuy and use the tracking number to follow the shipment. When it arrives, check the package condition and contents before confirming receipt. If there is a problem, keep photos of the outer label, packaging and items for the after-sales request.',
    shot: 'tracking', alt: 'Official LoloBuy help explaining tracking and receipt confirmation',
    caption: 'LoloBuy Help Center · Official tracking and delivery instructions.',
    marks: [], href: officialGuide, link: 'Read official delivery guidance',
  },
];

export const faqTopics = [
  {
    id: 'spreadsheet-and-search',
    title: 'LoloBuy spreadsheet and product search',
    items: [
      ['What is the LoloBuy Spreadsheet?', 'LoloBuy Findsheet is an independent FindSpreadsheet catalog for finding Weidian listings that can be opened through an agent. Each product page brings together the original item ID, reference price, seller images, available warehouse photos and purchase links. Registration, payment and order management take place on LoloBuy.'],
      ['How do I search the LoloBuy spreadsheet by Weidian link or item ID?', 'Paste the full Weidian URL into the search box or enter the numeric itemID on its own. Open the matching result and compare the ID with the original listing. If the preview has no match, use the original seller URL on LoloBuy and check the product details before proceeding.'],
      ['How can I find shoes, hoodies and accessories by keyword?', 'Start with the product type, then add distinctive features such as zip, low-top, color or material. Use the category and sort controls to narrow the results. Compare multiple listings by item ID and pictures when the product names are similar.'],
      ['How do I use LoloBuy image search for a Weidian product?', 'Open Image search and upload a sharply cropped product photo or screenshot. A single item against a simple background usually gives more useful suggestions. The preview compares catalog cover images in your browser, and a visually similar result may be a different seller, batch or color.'],
      ['Why does a Weidian item or link show no result?', 'The preview has a limited catalog snapshot. The item may be outside it, removed by the seller, or listed only under another URL. Check the numeric ID, try a product name or image, and open the original seller link if you still have it.'],
      ['How often does the spreadsheet update?', 'This preview uses a snapshot from FindSpreadsheet. Product photos and the recorded reference price reflect the snapshot, while stock, variants and checkout totals can change on the seller or agent site. Verify the current listing before ordering.'],
    ],
  },
  {
    id: 'ordering-and-payment',
    title: 'How to buy with LoloBuy',
    items: [
      ['How do I order a Weidian item through LoloBuy?', 'Open the Findsheet product, confirm its Weidian ID and click Buy on LoloBuy. Sign in on the official site, confirm the size, style and quantity, and review the current item and domestic-delivery charges. After warehouse intake, review QC and submit the parcel separately for international delivery.'],
      ['Does the style or size I choose on Findsheet carry over to LoloBuy?', 'The Findsheet controls preview the available product options returned by FindSpreadsheet. Select the desired variant again on LoloBuy and check the agent’s current stock and listing. Use the size chart rather than assuming a size label matches the same size from another seller.'],
      ['How do I choose the right size for shoes or clothing?', 'Match the seller’s measurement units and compare a similar item you own. For tops or jackets, compare chest width, shoulder width and length. For shoes, check whether the chart uses foot length, insole length or regional size numbers and confirm the selected variant before paying.'],
      ['Why is the LoloBuy price different from the spreadsheet price?', 'The spreadsheet shows a catalog reference price from FindSpreadsheet. A seller update, different size or variant, currency conversion, local delivery or a displayed fee can change the final total. Compare the amounts for the exact variant at checkout.'],
      ['What do I pay before the item arrives at the warehouse?', 'The first stage normally involves the selected item and applicable China domestic delivery. Review each amount shown in your checkout. International shipping is quoted for the later parcel stage and may depend on the final package dimensions and route.', officialGuide],
      ['Which payment methods does LoloBuy accept?', 'The official guide lists several payment channels, but what appears can depend on the bill, currency and account context. Open your live checkout to compare available methods, any fee and the final amount before choosing.', officialGuide],
      ['What should I do when the LoloBuy product page is blank or shows zero?', 'Check the original marketplace link and item ID first. Try pasting the same source URL in LoloBuy’s own search box and wait for the correct item details. If the listing still does not resolve, use LoloBuy’s support or manual-order instructions before paying.'],
      ['Can I compare other shopping agents for the same product?', 'Yes. Open Other shopping agents on the Findsheet detail page to see alternate links for the same Weidian item. Check that the original ID, size choices and total match your needs. Each agent manages its own payments, warehouse, support and shipping.'],
    ],
  },
  {
    id: 'warehouse-qc',
    title: 'Warehouse QC photos and storage',
    items: [
      ['What are LoloBuy QC photos?', 'QC photos document an item inspected in the warehouse. On Findsheet, the Warehouse QC section is separate from seller product photos. Use public examples as visual references and check the inspection photos of your own order before approving shipment.'],
      ['Why does my product have photos but no warehouse QC gallery?', 'The seller’s listing photos can exist even when no matching warehouse inspection photos are available in the preview. Seller images show how the item is advertised. Once your own order reaches the LoloBuy warehouse, check its inspection status from My Warehouse.', officialGuide],
      ['Which details should I review in warehouse QC photos?', 'Compare the selected color, size label, quantity, visible stitching, logos or print placement and obvious damage. For pairs or sets, check that all pieces are present. If a detail is unclear or an image is missing, ask support about an additional check before submitting the parcel.'],
      ['Can a QC photo confirm product authenticity or fit?', 'A photo can help you notice visible differences and verify an apparent variant label. It cannot independently prove authenticity, fit, inner materials or performance. Ask for specific measurements or seller documentation when those details matter.'],
      ['How long can I keep items in the LoloBuy warehouse?', 'Check the storage countdown or deadline attached to each item in My Warehouse. Plan consolidation around the earliest deadline. Read any displayed extension or disposal terms in your account before leaving items in storage.', officialGuide],
      ['What if the item looks wrong in the inspection photos?', 'Save the relevant photo, original listing, variant and order number. Explain the mismatch to LoloBuy and ask about the options available for that order before submitting it for international shipping. Return and exchange eligibility vary with the seller and order status.', refundHelp],
    ],
  },
  {
    id: 'shipping-and-parcels',
    title: 'LoloBuy shipping cost, consolidation and tracking',
    items: [
      ['How do I use the LoloBuy shipping calculator?', 'Choose the destination country or region and enter weight in grams. Where possible, enter packed length, width and height in centimeters and select the relevant product category. Review route availability and restrictions. Use the packed parcel data for the closest estimate.', freight],
      ['What is the difference between actual weight and volumetric weight?', 'Actual weight is the measured parcel weight. Volumetric weight is calculated from the package dimensions according to the route’s rules. Confirm how the displayed route determines billable weight. A bulky, light package can cost more than weight alone suggests.', freight],
      ['Can I combine several Weidian orders into one LoloBuy parcel?', 'Once eligible items are stored, choose the items to submit together from My Warehouse. Check that every item fits the destination and route restrictions, and compare the packed weight and size. Combining items can change the available routes and pricing.', officialGuide],
      ['How do packaging choices affect shipping cost?', 'Keeping original boxes, adding reinforcement or combining orders can change parcel size and weight. Compare the projected shipping cost with the protection you need. Review the packaging options and any fees in the submission form before confirming.', officialGuide],
      ['Why can the final parcel charge differ from the estimate?', 'The final bill can depend on measured weight, packed dimensions, the chosen route and services. Check the actual parcel information against the estimate. If LoloBuy shows a deposit or adjustment, verify its breakdown in your account.', officialGuide],
      ['How long does LoloBuy take to ship internationally?', 'Compare the transit range displayed for your current destination and shipping line. Add time for seller dispatch, China domestic delivery, warehouse processing and packing before international transit begins. Customs and carrier handoffs can change delivery timing.'],
      ['How do I track a LoloBuy package?', 'After dispatch, open Parcels in My LoloBuy and find the relevant parcel and tracking number. Compare the agent’s status with the carrier updates where available. Keep the last status and tracking number handy if you contact support.', officialGuide],
    ],
  },
  {
    id: 'returns-and-support',
    title: 'LoloBuy returns, refunds and support',
    items: [
      ['Can I cancel an order or return a warehouse item?', 'Check the order’s current stage and the seller’s return window in LoloBuy. If the seller has already sent the item or it has left the warehouse, the available options may change. Submit any request promptly and read the displayed conditions and potential fees before agreeing.', refundHelp],
      ['What should I document if a parcel arrives damaged or incomplete?', 'Photograph the outside of the parcel, shipping label, packaging and items. Keep the order number and tracking number, and compare the delivered items with the parcel contents recorded in LoloBuy. Contact the official after-sales channel from the affected parcel.', officialGuide],
      ['How do I verify which site is handling my payment and order?', 'Check that you are on lolobuy.com before signing in or entering payment information. Findsheet takes you to the official site through its purchase and registration links. Use the official account, order and parcel screens for changes or after-sales requests.'],
      ['Where can I find current shipping, payment and support rules?', 'Use the official Help Center for the documented workflow, the official freight estimator for route discovery, and your account’s current order or parcel screen for actual amounts and conditions. Public examples can illustrate the process while details vary with the item, route and destination.', officialGuide],
    ],
  },
];
export const faq = faqTopics.flatMap(topic => topic.items);
