import { sampleId, join, productPath } from './shared.js';

const bbdbuy = 'https://www.bbdbuy.com';
const help = (category, article) => bbdbuy + '/help?' + new URLSearchParams({ cat: category, article });
export const officialGuide = help('daigou-guide', 'beginner-guide');
const officialStep = (step) => officialGuide + '#help-beginner-guide-section-' + step;
const sampleSearch = '/products/?q=' + sampleId;
const sampleProduct = productPath(sampleId);
const qcExample = productPath('7405460467') + '#qc-photos';
const estimate = bbdbuy + '/estimation';

export const guide = [
  {
    id: 'search', title: 'Find the exact Weidian item',
    text: 'Enter a product name, original Weidian link or item ID in the homepage search. Try 7846389692 and open the matching result.',
    label: 'Try the sample search', href: sampleSearch,
    alt: 'The spreadsheet search box with the sample Weidian item number entered.', point: [17, 17],
  },
  {
    id: 'image', title: 'Search with a product photo',
    text: 'If you only have a photo, open Image Search and choose, paste or drop one clear image. Open a similar result and confirm the product and seller.',
    label: 'Open Image Search', href: '/image-search/',
    alt: 'The upload area on the spreadsheet image search page.', point: [49, 38],
  },
  {
    id: 'detail', title: 'Check the listing and open BBDBuy',
    text: 'Match the Weidian item ID and review the seller photos and reference price. Choose Buy on BBDBuy to continue to the agent.',
    label: 'View the sample product', href: sampleProduct,
    alt: 'The sample product detail with the reference price and Buy on BBDBuy button.', point: [39, 59],
  },
  {
    id: 'account', title: 'Sign in or join BBDBuy',
    text: 'If the product opens a sign-in page, sign in on the official site or use Join BBDBuy to register. Reopen the product link and check the item ID.',
    label: 'Join BBDBuy', href: join, origin: 'BBDBuy registration screen',
    alt: 'The blank official BBDBuy registration form with the invitation code field.', point: [31, 16],
  },
  {
    id: 'order', title: 'Choose options and submit the order',
    text: 'On BBDBuy, choose the size, color and quantity. Use Buy Now or add the item to your cart and check out. If BBDBuy opens a custom order form, enter the seller link and exact specifications there. Review the item cost and shipping within China before paying.',
    label: 'Official ordering instructions', href: officialStep(2), origin: 'BBDBuy Help Center screenshot',
    alt: 'Official help excerpt identifying the Add to Cart and Buy Now choices.', point: [43, 64],
  },
  {
    id: 'qc', title: 'Inspect warehouse QC photos',
    text: 'Once the order reaches the BBDBuy warehouse, check your order’s photos for the variant, size label, quantity and condition. Use the spreadsheet example to see what warehouse QC photos look like.',
    label: 'View the spreadsheet QC example', href: qcExample,
    alt: 'Archived Findspreadsheet warehouse inspection photos on a product detail page.', point: [25, 24],
  },
  {
    id: 'parcel', title: 'Submit a parcel and review shipping',
    text: 'In Warehouse, select the items to ship, use Submit Parcel, confirm the destination and pick an eligible route. Review the international shipping deposit and any optional services before paying.',
    label: 'Official parcel instructions', href: officialStep(6), origin: 'BBDBuy Help Center screenshot',
    alt: 'Official help excerpt pointing to the Submit Parcel action.', point: [49, 64],
  },
  {
    id: 'tracking', title: 'Track the parcel and confirm delivery',
    text: 'Once BBDBuy ships the parcel, open Package Details to follow its status. Check the parcel when it arrives, then confirm receipt in your BBDBuy account.',
    label: 'Official tracking instructions', href: officialStep(8), origin: 'BBDBuy Help Center screenshot',
    alt: 'Official help excerpt identifying the Package Details page for tracking.', point: [47, 64],
  },
];

export const faq = [
  {
    id: 'finding-products', title: 'BBDBuy spreadsheet and product search', entries: [
      ['What is the BBDBuy spreadsheet?', 'It is a Findspreadsheet catalog for browsing Weidian items by name, category, item ID or photo. Product pages show reference prices and link to BBDBuy, where the purchasing agent handles orders.', 'Browse the spreadsheet', '/products/'],
      ['How do I open a Weidian link on BBDBuy?', 'Paste the full Weidian link or its item ID into the spreadsheet search, open the matching item and select Buy on BBDBuy. If BBDBuy asks you to sign in, reopen the item link afterward and verify the ID.', 'Try the sample search', sampleSearch],
      ['How does BBDBuy image search work on this spreadsheet?', 'Upload, paste or drop one clear product picture. The browser compares it with the Findspreadsheet photo index and ranks similar products. Check the listing to confirm an exact match.', 'Open Image Search', '/image-search/'],
    ],
  },
  {
    id: 'orders-and-prices', title: 'BBDBuy ordering, prices and fees', entries: [
      ['What if a BBDBuy link opens a custom order form?', 'The official guide says some products require a manual order. Provide the original seller link and specify the exact variant, size and quantity. Review the details before submitting the order.', 'Official beginner guide', officialGuide],
      ['What does the BBDBuy spreadsheet price include?', 'The catalog shows a Findspreadsheet item reference price. Confirm the chosen variant and actual item price on BBDBuy. The item order can include domestic shipping in China, and international shipping is handled when you submit a parcel.'],
      ['Does changing the spreadsheet language change the currency?', 'Language and currency are independent. USD is the default. Other display currencies use reference conversions. Check the charge and payment currency at BBDBuy checkout.'],
    ],
  },
  {
    id: 'warehouse-qc', title: 'BBDBuy warehouse QC and returns', entries: [
      ['Where do I see BBDBuy QC photos?', 'After an item arrives at the BBDBuy warehouse, use the warehouse record in your account to inspect your order’s own photos. This spreadsheet shows archived Findspreadsheet QC photos when available.', 'View a QC example', qcExample],
      ['What if the spreadsheet shows product photos only?', 'Use the product photos to identify the listing. The QC section indicates when warehouse photos are unavailable. Check the photos for your specific variant after it reaches the warehouse.'],
      ['What if my BBDBuy QC photos show a problem?', 'Check the ordered size, color and quantity against the listing. If there is a discrepancy, contact BBDBuy through the order before submitting your parcel and ask which return or replacement options apply.', 'Official returns and refunds', help('daigou-guide', 'return-refund')],
    ],
  },
  {
    id: 'shipping-and-tracking', title: 'BBDBuy shipping and parcel tracking', entries: [
      ['How do I estimate BBDBuy international shipping?', 'Open the official shipping estimator and sign in if prompted. Check the destination, eligible routes, parcel weight and dimensions. The final amount can change after the warehouse packs and measures the parcel.', 'Open the official shipping estimator', estimate],
      ['Can I combine several orders in one BBDBuy parcel?', 'The official guide allows items already in the warehouse to be selected together for parcel submission. Route eligibility and the total depend on the destination, contents and package size.', 'Official parcel instructions', officialStep(6)],
      ['Where do I track a BBDBuy parcel?', 'After dispatch, open Package Details in your BBDBuy account to check the status. Confirm receipt once you have received and checked the package.', 'Official tracking instructions', officialStep(8)],
    ],
  },
];
