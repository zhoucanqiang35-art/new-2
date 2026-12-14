import * as published from './platform-articles.mjs';
import companionGuides from './site-guides.mjs';
import topics from './research/topics.mjs';
import { addCatalogCase } from './catalog-cases.mjs';

const read = {
  joyagoo: ['joyagoofindlist.com', 'Keep the seller item ID next to your saved Findsheet row when comparing a replacement.', 'Before you combine a parcel, compare the order status and the selected item with the JoyaGoo warehouse record.'],
  oopbuy: ['oopbuyspreadsheetlab.com', 'If the rendered OopBuy page looks empty, use the copy control on the Findsheet detail page to recover the Weidian item link. Paste it into the official search and match the listing ID before continuing.', 'When you compare packing choices, record which pieces will keep their seller boxes. This makes the final My Shipments adjustment easier to explain.'],
  litbuy: ['litbuyqcfinds.com', 'Check the numeric seller ID on an archived Findsheet item before comparing it with a new offer. Save both links when the seller has moved its listing.', 'Use the paid order and its inspection record to resolve unclear photos. The same image can appear on several rows of a catalog.'],
  usfans: ['usfanssheetlab.com', 'Save the current seller option before proceeding from a USFans Findsheet result. If a photo covers multiple sizes or versions, keep the label for the item you selected.', 'Separate the seller tracking number, the warehouse item number and the international waybill in your notes. Support needs a different reference at each step.'],
  lovegobuy: ['lovegobuyfindhub.com', 'Compare a seller link and selected option against the original listing if an English translation omits color or pack size.', 'In the Warehouse screen, select items only after the product records agree with your actual order. Save the selected list with your parcel quote.'],
  sugargoo: ['sugargoospreadsheetlab.com', 'When a Findsheet result opens a seller page, check that its current option and seller ID are the ones you intended before paying.', 'Write down the quantities being packed before asking about rehearsal, freight or carrier restrictions. This keeps two quotes comparable.'],
  superbuy: ['superbuyspreadsheetlab.com', 'Keep the exact seller URL and the variant label together so the regular purchasing flow or Expert Service has the same reference.', 'For a multi-item parcel, measure one plan with the original seller boxes and one with the proposed protection. Check the eligible routes for both.'],
  hipobuy: ['hipobuyspreadsheetlab.com', 'Use the original seller link when the catalog title looks similar to another listing. Match the ID and selected option in HipoBuy.', 'Keep purchase orders and parcels you sent yourself in separate records. Give support the identifier for the relevant entry.'],
  eastmallbuy: ['eastmallbuyfindhub.com', 'The EastMallBuy Findsheet catalog covers one Weidian shop. Compare the source shop and numeric item ID when a marketplace search returns a similar item.', 'For a warehouse question, write down the exact order line and include the photo showing the issue. For a parcel question, include its waybill instead.'],
  lolobuy: ['lolobuyfindsheet.com', 'Open the seller listing linked from the Findsheet before proceeding. Match the style and color after the agent has loaded the actual options.', 'Estimate with the packed box dimensions and current delivery region, then compare the result with the parcel prepared in your account.'],
  ootdbuy: ['ootdbuyspreadsheetlab.com', 'If an older Findsheet URL opens a replacement route, confirm the seller ID on the page before transferring the item to OOTDBuy.', 'Keep the selected warehouse items, the measured box and the final waybill together when you compare rehearsal and direct parcel submission.'],
  itao: ['itaobuyspreadsheetlab.com', 'If a pasted result and the saved iTaoBuy Findsheet result look alike, compare their marketplace IDs and the variant label before paying.', 'When the platform shows changed freight, keep the weight, carton size and route next to that parcel reference.'],
};

const topicsByFocus = [
  ['spreadsheet-link-check', 'listing', 'Spreadsheet Links: Match the Seller and Item ID'],
  ['ordering-vs-forwarding', 'order', 'Shopping Agent Orders and Forwarded Purchases'],
  ['warehouse-qc-photos', 'qc', 'Warehouse QC Photos: Check Size, Color and Quantity'],
  ['seller-to-warehouse', 'receipt', 'Follow a Seller Shipment to the Warehouse'],
  ['first-order-total', 'cost', 'First Order Cost: Item and Domestic Shipping'],
  ['parcel-route-quote', 'route', 'International Shipping Quotes: Compare Eligible Routes'],
  ['consolidate-warehouse-items', 'packing', 'Consolidate Warehouse Items Into a Parcel'],
  ['parcel-tracking-numbers', 'tracking', 'Track a Parcel Using the Correct Reference'],
  ['missing-item-evidence', 'claim', 'Missing or Mismatched Item: Prepare a Support Request'],
];

const ponyEvidence = [
  'PonyBuy describes ordering by submitting a link to the product you want to buy.',
  'The platform accepts orders from different sellers and describes delivery to its warehouse in China. The product order and its international parcel are separate records.',
  'PonyBuy describes quality inspection when items arrive at its warehouse.',
  'PonyBuy describes delivery from sellers to its warehouse before international shipping.',
  'PonyBuy coordinates the purchase and delivery to its warehouse before you arrange international shipping.',
  'The official service page describes warehouse consolidation followed by international shipping. Review current route eligibility for the parcel in your account.',
  'PonyBuy lists parcel consolidation after warehouse intake.',
  'PonyBuy describes international dispatch from consolidated warehouse inventory.',
  'The official inspection and after-sales links are the starting points for product and parcel enquiries.',
];
const vigorEvidence = [
  'VigorBuy presents a marketplace link as the starting point for a shopping-agent order.',
  'VigorBuy describes collecting goods from multiple sellers at its warehouse. Keep the purchase and dispatch records distinct.',
  'VigorBuy presents warehouse quality control as a separate stage after the seller sends the goods.',
  'The official order workflow shows delivery to the warehouse before international shipping.',
  'The first payment covers the purchase stage. Check the actual order for the product amount and domestic delivery before paying.',
  'The official estimator asks for destination and parcel inputs. Recheck eligible routes with the warehouse measurements.',
  'The official workflow allows warehouse goods from different sellers to be consolidated.',
  'VigorBuy separates shopping from parcel dispatch in its beginner guide.',
  'VigorBuy lists warehouse and after-sales help in its official Help Center.',
];
const ponyCases = [
  'When a jersey appears in two seller results, match the numeric ID and the set contents. A shirt listing and a shirt-plus-shorts listing can use the same image.',
  'If you bought socks directly and still need PonyBuy to purchase a belt, keep the domestic tracking number separate from the new belt purchase request.',
  'For a three-piece accessory set, ask for a photo showing all pieces in one frame and a separate view of the size marking.',
  'If two small orders from one shop share a tracking number, check each order line against the arrival record before treating the second as missing.',
  'For two identical caps in different colors, compare both order lines after changing quantity. Keep domestic delivery separate when you record the first amount.',
  'Compare a parcel with an empty shoe box retained against the same contents with smaller protective packaging. Enter the updated weight and all carton dimensions for each plan.',
  'If the last accessory would require an extra carton insert, compare waiting with the option of shipping the cleared items now. Check whether both routes accept the combined contents.',
  'For a seller order marked delivered but still absent from your inventory, provide the domestic tracking number and seller information. Use the international carrier number only once a parcel has shipped.',
  'If the delivered package has only one of two matching pieces, keep the outer label, inner bags and the parcel inventory together. Point to the missing line in your request.',
];
const vigorCases = [
  'When two marketplace results show the same jacket, compare the numeric listing ID and the seller chart rather than relying on the translated title.',
  'If a cap is already paid for on the seller site and VigorBuy still needs to buy a second one, keep the domestic tracking reference distinct from the new order line.',
  'If a black item shows a gray label in the warehouse photo, compare the option and ask for a frame that includes both the item and the size tag.',
  'A seller may ship the trousers and belt separately. Match each domestic tracking number to the order before requesting a combined parcel.',
  'For a three-item purchase from two shops, record item amounts and domestic charges per shop before comparing the total.',
  'A box that is 36 × 28 × 18 cm may have different eligible routes from a larger carton. Use the same destination and contents when you compare the two packing choices.',
  'Wait for a missing component to be checked before adding an otherwise complete set to a parcel. Save the cleared warehouse item list with your estimate.',
  'If the parcel label exists but no carrier scan appears, retain its issue time and any platform handoff record. Ask support which stage is pending.',
  'If the packing list names a different size from the delivered garment, attach the paid order option, clear tag photo and parcel ID together.',
];
const standalone = {
  ponybuy: {
    evidence: ponyEvidence,
    cases: ponyCases,
    refs: [['Official PonyBuy shopping service', 'https://www.ponybuy.com/']],
  },
  vigor: {
    evidence: vigorEvidence,
    cases: vigorCases,
    refs: [['Official VigorBuy shopping service', 'https://vigorbuy.com/'], ['Official VigorBuy estimator', 'https://vigorbuy.com/estimation']],
  },
};

function extraArticles(key, brand) {
  if (read[key]) {
    const [companion, listingNote, parcelNote] = read[key];
    return companionGuides[companion].slice(0, 9).map((article, index) => {
      const sections = article.sections.map(section => [...section]);
      const next = sections.at(-1);
      next.push(index < 4 ? listingNote : parcelNote);
      return { ...article, sections };
    });
  }
  const { evidence, cases, refs } = standalone[key];
  return topicsByFocus.map(([slug, topic, title], index) => ({
    slug,
    title: brand + ' ' + title,
    description: cases[index].split('. ')[0].replace(/[.]$/, '') + '.',
    sources: refs,
    sections: [
      ['Using the official ' + brand + ' workflow', evidence[index]],
      topics[topic][0],
      ['A practical example', cases[index]],
      topics[topic][1],
    ],
  }));
}

function collection(key) {
  const profile = published[key];
  const articles = [...profile.articles, ...extraArticles(key, profile.brand)];
  if (articles.length !== 10 || new Set(articles.map(({slug}) => slug)).size !== 10) {
    throw Error('Expected ten distinct article URLs for ' + key);
  }
  return addCatalogCase(key, {
    ...profile,
    articles: articles.map((article, i) => ({
      ...article,
      related: [articles[(i + 1) % articles.length].slug, articles[(i + 3) % articles.length].slug],
    })),
  });
}

export const eastmallbuy = collection('eastmallbuy');
export const hipobuy = collection('hipobuy');
export const itao = collection('itao');
export const joyagoo = collection('joyagoo');
export const litbuy = collection('litbuy');
export const lolobuy = collection('lolobuy');
export const lovegobuy = collection('lovegobuy');
export const oopbuy = collection('oopbuy');
export const ootdbuy = collection('ootdbuy');
export const ponybuy = collection('ponybuy');
export const sugargoo = collection('sugargoo');
export const superbuy = collection('superbuy');
export const usfans = collection('usfans');
export const vigor = collection('vigor');
