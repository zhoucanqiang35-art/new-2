export const isShoeListing = x => x.c === 'shoes' || x.s?.startsWith('/shoes/')
export const families = {
 'shoes-qc': ['Shoes QC', x => isShoeListing(x) && x.q.length > 0],
 watches: ['Watches', x => /\b(?:watch(?:es)?|smartwatch(?:es)?)\b/i.test(x.t) && !/\b(?:repair|protector|replacement)\b/i.test(x.t)],
 glasses: ['Glasses', x => /\b(?:sunglasses|glasses|eyeglasses|eyewear)\b/i.test(x.t)]
}
