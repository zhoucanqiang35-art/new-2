const landings = [
  ['shoes', 'Shoes', 'Check each size chart, seller photo and outsole before comparing similar shoes.'],
  ['hoodies-sweaters', 'Hoodies & sweaters', 'Compare chest width and length, then check cuffs, hem and the selected color.'],
  ['jackets', 'Jackets', 'Check shoulders and sleeve length, and plan for the room you need for layering.'],
  ['t-shirts', 'T-shirts', 'Look at the neckline and print placement, and compare body length with a shirt you own.'],
  ['pants-shorts', 'Pants & shorts', 'Compare flat waist, rise and inseam with the measurements of a pair that fits.'],
  ['accessories', 'Accessories', 'Confirm the dimensions and what the seller includes with the selected option.'],
  ['jersey', 'Jerseys', 'Match the season and player or fan cut. Check if the listing includes shorts or printing.'],
  ['headwear', 'Headwear', 'Check circumference, adjustment and brim shape for the chosen variant.'],
  ['ShortSets', 'Sets', 'Confirm every piece included in the selected option and whether the sizes can be mixed.'],
  ['electronics', 'Electronics', 'Check the exact model, connector and included accessories before comparing delivery routes.'],
  ['other-stuff', 'Other finds', 'Confirm the material, measurements and contents with the seller.'],
];

export const categoryLandings = landings.map(([key, label, check]) => ({
  key, label, check, slug: key === 'ShortSets' ? 'short-sets' : key,
}));
export const categoryPath = key => '/categories/' + (key === 'ShortSets' ? 'short-sets' : key) + '/';
