import { lookup, officialHelp, officialProcess } from './shopping-content.js';

const freight = 'https://service.loongbuy.com/en/content/freight';
const retention = 'https://service.loongbuy.com/en/content/retention';
const inspection = 'https://service.loongbuy.com/cn/content/inspection';
const payment = 'https://service.loongbuy.com/en/content/zxzf';
const receipt = 'https://service.loongbuy.com/en/content/receipt';
const officialSite = 'https://www.loongbuy.com/';

export const faqPage = {
  title: 'LoongBuy FAQ | Spreadsheet, QC Photos, Shipping and Returns',
  description: 'Detailed answers about finding Weidian products, ordering through LoongBuy, checking QC photos, comparing shipping quotes, tracking parcels and requesting after-sales help.',
  heading: 'LoongBuy FAQ',
  intro: 'From finding a Weidian listing to receiving a parcel, get answers about product search, ordering, payment, QC photos, warehouse storage, international shipping and returns.',
  homeIntro: 'Find answers about Weidian links, ordering, warehouse photos and shipping estimates.',
  topicsLabel: 'FAQ topics'
};

export const faqGroups = [
  {
    id: 'find-products', title: 'Spreadsheet, Weidian links and image search', items: [
      {
        id: 'spreadsheet', q: 'What is the LoongBuy Spreadsheet Lab?',
        a: 'It is an independent catalog of FindSpreadsheet listings. Browse by category, search a product name or Weidian item ID, and open a product to compare photos, reference prices and buying links. LoongBuy handles the purchase, payment, warehouse inspection and shipment after you continue on its platform.',
        short: 'Browse FindSpreadsheet products by category, name or Weidian ID, then open the matching listing on LoongBuy.',
        href: '/spreadsheet/', label: 'Browse the spreadsheet'
      },
      {
        id: 'weidian-links', q: 'How do I search by Weidian link or item ID?',
        a: 'Paste the original Weidian product URL or the digits after itemID in its query string. For example, search for 7708957409 and compare the item ID on the result with the original listing. If you copied a link from a shopping agent, open the original seller listing first so you can copy its Weidian ID.',
        short: 'Paste a Weidian product link or the numeric item ID, then check the ID on the result.',
        href: '/guides/#find', label: 'See the product search example'
      },
      {
        id: 'no-product', q: 'Why does my product search return no matches?',
        a: 'Clear any active category filter, check for a mistyped item ID, and try a short product term such as hoodie or jersey. The spreadsheet searches its own catalog, so a listing may still be available on the marketplace even if it has not been added here. If you already have that seller URL, try it directly on LoongBuy.',
        href: '/spreadsheet/', label: 'Browse the spreadsheet'
      },
      {
        id: 'image-search', q: 'How does LoongBuy image search work on this site?',
        a: 'Upload one clear JPG, PNG or WebP product photo up to 15 MB. Crop out unrelated objects, borders and text when possible. The browser compares the image to indexed catalog photos and returns visually similar results. Compare the original listing, details and item ID before you order.',
        short: 'Upload a clear JPG, PNG or WebP up to 15 MB to compare visually similar products.',
        href: '/image-search/', label: 'Try Image Search'
      },
      {
        id: 'image-mismatch', q: 'Why can image search show the wrong model or color?',
        a: 'Two products can share a silhouette, background or color even when the sellers and variants differ. Try a closer crop or another angle, then open several results and compare the listing photos and product IDs. For an exact match, search the Weidian ID if you have it.'
      }
    ]
  },
  {
    id: 'orders-and-prices', title: 'Registration, orders and variants', items: [
      {
        id: 'register', q: 'Do I need a LoongBuy account, and how do I register?',
        a: 'You can browse this spreadsheet, search photos and look up available QC images without an account here. Create an account on LoongBuy to place and manage an order. Use the official registration page and complete its email verification. Use the password reset option on LoongBuy if you cannot sign in.',
        href: officialHelp, label: 'Read account help'
      },
      {
        id: 'buy-on-loongbuy', q: 'How do I place my first Weidian order through LoongBuy?',
        a: 'Open your product, select Buy on LoongBuy and verify the seller and listing. Select the style, size and quantity, then review the item amount and any domestic freight in checkout. After payment, track the product order while the seller sends it to LoongBuy’s warehouse. Review its QC photos before arranging the international parcel.',
        short: 'Open the listing on LoongBuy, choose the variant, review checkout and check QC after warehouse arrival.',
        href: '/guides/#agents', label: 'See the buying steps'
      },
      {
        id: 'manual-order', q: 'What is Fill & Buy, and when should I use it?',
        a: 'LoongBuy’s shopping instructions describe manual ordering for a seller link that cannot be read automatically. Give LoongBuy the original link and product name, then specify the exact color, size, model and quantity in the order remarks. Ask support to confirm anything unclear before paying.',
        href: officialProcess, label: 'Read the manual ordering instructions'
      },
      {
        id: 'color-and-size', q: 'How do I confirm the right color, size or bundle?',
        a: 'Preview the pictured option under Colors & styles, then select the matching variant on LoongBuy. Check the seller’s measurements and unit, compare them with an item you own, and confirm what is included in the selected bundle. Add a clear order note if the listing uses a code or the option names are ambiguous.',
        href: '/guides/#options', label: 'See the color selection example'
      },
      {
        id: 'order-status', q: 'How do I tell whether the seller has shipped my item?',
        a: 'Open the order in LoongBuy’s Member Center. The product order follows the seller-to-warehouse trip. Once the warehouse processes the item, check the order for inspection photos. A separate parcel record appears when you submit the international shipment, so check that record for the second trip.',
        href: officialHelp, label: 'Find orders in the LoongBuy help center'
      },
      {
        id: 'compare-agents', q: 'Can I open the same Weidian item on another agent?',
        a: 'Open Other purchasing platforms on the product detail page. Verify that the same seller listing and variant are available on both agents, then compare the checkout total, eligible routes, inspection options and after-sales terms for the same package. An agent link by itself does not confirm availability.',
        href: '/guides/#agents', label: 'See how to compare agent links'
      }
    ]
  },
  {
    id: 'payment', title: 'Prices, payment and shipping coupons', items: [
      {
        id: 'price-and-currency', q: 'Does the LoongBuy spreadsheet price include shipping?',
        a: 'It shows the FindSpreadsheet catalog price for the item. The actual seller price can vary with the chosen variant or quantity. At LoongBuy checkout, review the item subtotal and any seller-to-warehouse charge. Check the international parcel quote separately for transport, optional packing and other services.'
      },
      {
        id: 'exchange-rates', q: 'Why is the checkout amount different from the displayed USD price?',
        a: 'The catalog is a reference for browsing. LoongBuy’s checkout may use a different conversion rate and add fees for the selected payment method. Check the final payable amount, its currency and itemized fees before paying. Switching the spreadsheet’s display currency does not set the currency used by LoongBuy.',
        href: payment, label: 'Read the official payment notes'
      },
      {
        id: 'payment-methods', q: 'Which payment methods and top-up fees does LoongBuy offer?',
        a: 'Check the methods shown in your signed-in checkout or balance top-up screen. Availability and charges may differ by country, currency and provider. LoongBuy’s payment help says the commission shown during checkout is the applicable figure, so review the current total rather than relying on an old fee table.',
        href: payment, label: 'Read the official payment notes'
      },
      {
        id: 'payment-pending', q: 'What if I was charged but the order still shows unpaid?',
        a: 'Check the payment confirmation, order number and balance history in LoongBuy before retrying. If the charge appears with your payment provider but not in the order, contact official support with the transaction reference, amount, currency and time. Keep your full card details and verification codes private.',
        href: officialHelp, label: 'Open the LoongBuy help center'
      },
      {
        id: 'coupons', q: 'Can I use a LoongBuy shipping coupon on the item price?',
        a: 'The official shopping guide says freight coupons apply to the international freight portion, with one eligible coupon per parcel. Check the expiration date, shipment eligibility and minimum charge in your account, then verify that the deduction appears in the parcel checkout summary.',
        href: officialProcess, label: 'Read the official parcel checkout steps'
      }
    ]
  },
  {
    id: 'warehouse-qc', title: 'Warehouse QC photos, inspection and storage', items: [
      {
        id: 'qc-finder', q: 'How do I find QC photos by Weidian item ID?',
        a: 'Open QC Photos and paste the Weidian listing URL or item ID to see warehouse images available in FindSpreadsheet. Try 7869721801 as an example. Check that the item ID and visible variant match what you are considering. To review the unit you actually ordered, open the warehouse photos in your own LoongBuy account.',
        short: 'Search by Weidian item ID or listing link to see the FindSpreadsheet warehouse photos available for that item.',
        href: '/qc/', label: 'Open the QC finder'
      },
      {
        id: 'missing-qc', q: 'Why does a product show seller photos instead of QC photos?',
        a: 'This means the catalog has no warehouse photos to show for that item. The product gallery can still show the seller’s listing images for reference. Warehouse photos document what was received in a specific order, so use your LoongBuy order for the inspection of your own item.'
      },
      {
        id: 'own-qc', q: 'Where are the QC photos for my own LoongBuy order?',
        a: 'After warehouse receipt and inspection, open the relevant item in the Member Center’s order area. Review the photos against your selected color, size and quantity before submitting the parcel. If an important detail is missing or hard to see, ask LoongBuy about that detail while the item is still in the warehouse.',
        href: officialHelp, label: 'Find warehouse photos in the official help center'
      },
      {
        id: 'qc-checklist', q: 'What should I look for when checking warehouse photos?',
        a: 'Start with the item code, variant and quantity you ordered. Then look at visible stitching, stains, scuffs, labels, accessories and visible measurements. Compare any tape measure photo with the same point on the seller’s size chart. If you spot a mismatch, save the relevant image and contact LoongBuy before submitting the parcel.'
      },
      {
        id: 'qc-limits', q: 'Does LoongBuy QC authenticate items or test electronics?',
        a: 'LoongBuy describes standard QC as a visual inspection of items received at the warehouse. Its published inspection rules exclude specialist electronics testing and authenticity checks, and sealed packaging can limit what staff can see. Ask the agent what inspection is possible for a specific item before you rely on the result.',
        href: inspection, label: 'Read the official inspection rules'
      },
      {
        id: 'warehouse-storage', q: 'How long can I store items in the LoongBuy warehouse?',
        a: 'LoongBuy’s published retention policy describes 90 days of free storage from stock-in for ordinary goods. Check the deadline on each warehouse item because items arrive on different dates. If you need more time, ask support before that date about availability, fees and what happens if an item expires.',
        href: retention, label: 'Read the official warehouse retention policy'
      }
    ]
  },
  {
    id: 'delivery', title: 'International shipping quotes, packaging and customs', items: [
      {
        id: 'shipping-estimate', q: 'How do I use the LoongBuy shipping calculator?',
        a: 'Open LoongBuy Estimation, choose the destination and enter the expected packed weight in grams and the outer dimensions in centimeters. Compare the offered routes using the same inputs. Recalculate when you have the real packed measurements, because a different carton size or packing option can change the final charge.',
        short: 'Enter your destination, packed weight and parcel dimensions, then compare the available LoongBuy routes.',
        href: lookup, label: 'Open the official estimator'
      },
      {
        id: 'volumetric-weight', q: 'What is volumetric weight, and why does packaging affect the quote?',
        a: 'Some shipping lines use box dimensions to calculate a volume-based weight. A large light carton can therefore cost more than the scale weight suggests. Read the route’s charging rule, including any minimum charge and rounding steps. Compare the same carton size and contents when comparing routes.',
        href: freight, label: 'Read the official freight guidance'
      },
      {
        id: 'consolidation', q: 'Can I combine items from several orders into one parcel?',
        a: 'Yes. In My Warehouse, select the inspected items you want to ship together and create a parcel. Compare a combined quote with separate parcels if the box becomes large or different products have incompatible routes. Check what any optional repacking would remove before approving it.',
        href: officialProcess, label: 'Read the official parcel submission steps'
      },
      {
        id: 'final-freight', q: 'Why does final freight differ from the original shipping estimate?',
        a: 'The initial quote uses estimated parcel data. The final amount depends on measured size and weight, the route and the selected services. Look for the final measurements, charge and any adjustment in the LoongBuy parcel record. If the quote is unclear, ask LoongBuy to explain the charge for that parcel.',
        href: officialProcess, label: 'See how LoongBuy reviews freight'
      },
      {
        id: 'route-availability', q: 'What if LoongBuy shows no route for my parcel?',
        a: 'Confirm the destination, parcel measurements and contents. Each route can have weight, size and item restrictions. Ask LoongBuy which options accept the actual contents and whether different packaging or separate parcels would make an eligible route available.',
        href: freight, label: 'Read the official freight guidance'
      },
      {
        id: 'customs', q: 'How should I prepare for customs and possible import charges?',
        a: 'Provide an accurate address and describe the parcel contents and value truthfully in the shipping form. Keep the item invoice and parcel record. Check the destination customs authority and the selected route for applicable import rules, taxes and carrier charges, since they can differ by shipment.'
      },
      {
        id: 'shipping-time', q: 'How long does LoongBuy shipping take?',
        a: 'Allow time for the seller’s delivery, warehouse processing and international transport. Review the estimate for your selected route and destination using your parcel details. Once it ships, follow the current carrier scans for progress. Customs, holidays and local delivery can affect timing.',
        href: lookup, label: 'Compare current shipping estimates'
      }
    ]
  },
  {
    id: 'parcel-and-returns', title: 'Parcel tracking, damaged deliveries and returns', items: [
      {
        id: 'parcel-tracking', q: 'Where can I track my international LoongBuy parcel?',
        a: 'Sign in to LoongBuy and open the parcel record in the Member Center. Select the parcel number to view its tracking events after dispatch. Save the tracking number and use the carrier shown there. If the carrier hands it over to a local delivery partner, check the latest scan for that reference.',
        href: officialProcess, label: 'Read the official parcel instructions'
      },
      {
        id: 'tracking-stalled', q: 'What should I do if tracking has stopped updating?',
        a: 'Record the parcel number, route, last visible scan and date. Check whether the carrier shows a customs request, delivery attempt or new tracking reference. If the expected tracking update has passed, send those details to LoongBuy support through the parcel or account help area.',
        href: officialHelp, label: 'Open the LoongBuy help center'
      },
      {
        id: 'damaged-parcel', q: 'What should I do if a parcel is damaged or missing items?',
        a: 'Photograph the shipping label, outer carton, seals and affected contents. Keep the packing materials and document any issue with the courier when possible. Contact LoongBuy promptly with the parcel ID, photos and item list. Check its receipt instructions and the selected route’s claim deadlines.',
        href: receipt, label: 'Read the official delivery and claim instructions'
      },
      {
        id: 'cancel-order', q: 'Can I cancel an order or change the variant after paying?',
        a: 'Open the affected order and ask LoongBuy whether the seller has already received or shipped it. Send the exact order number and requested change. Your available options depend on the order stage and seller terms. Confirm the change in the order record before arranging shipment.',
        href: officialHelp, label: 'Open the LoongBuy help center'
      },
      {
        id: 'return-in-warehouse', q: 'How do I request a return or exchange before international shipping?',
        a: 'Open the affected order and contact LoongBuy from the order or help area. Include the expected variant, the issue and the relevant QC photo. Ask whether the seller will accept the request, what deadline applies, and whether return postage or a price difference applies. Wait for instructions before dispatching the item.',
        href: officialSite, label: 'Find Returns and Refunds on LoongBuy'
      },
      {
        id: 'refund-status', q: 'How do I follow up on a LoongBuy refund request?',
        a: 'Check the status in the original order and look for the agent’s message. Keep the order number, requested amount and date. Ask LoongBuy to confirm where the refund will be credited and which step is pending if it has not appeared. For a parcel claim, include the parcel number as well.',
        href: officialSite, label: 'Find Returns and Refunds on LoongBuy'
      }
    ]
  },
  {
    id: 'site-and-support', title: 'Languages, privacy and support', items: [
      {
        id: 'site-language', q: 'Can I change the language without changing the currency?',
        a: 'Yes. Use the Language menu at the top of the page. The spreadsheet opens in English on a first visit, then remembers your selection in the browser. Use the separate Currency menu to change how catalog prices are displayed. The external agent has its own language and checkout settings.'
      },
      {
        id: 'photo-privacy', q: 'Does my uploaded image leave my browser?',
        a: 'Our image search reads the selected photo in your browser and downloads the catalog’s image index for comparison. The browser does not upload your chosen photo to a search server. Use a product-only crop to make the search more useful.',
        href: '/image-search/', label: 'Try Image Search'
      },
      {
        id: 'order-help', q: 'Who can help with an order, payment or shipment?',
        a: 'Use official LoongBuy support for account access, payments, QC requests, parcels and refunds. Give the order or parcel reference and the exact question. The Spreadsheet Lab can help you find a catalog listing or use its search tools, but it cannot access or change private LoongBuy orders.',
        href: officialHelp, label: 'Open the LoongBuy help center'
      }
    ]
  }
];

const homeIds = ['spreadsheet', 'weidian-links', 'image-search', 'buy-on-loongbuy', 'qc-finder', 'shipping-estimate'];
const allFaq = faqGroups.flatMap(group => group.items);
export const homeFaq = homeIds.map(id => {
  const item = allFaq.find(entry => entry.id === id);
  return { ...item, a: item.short };
});
