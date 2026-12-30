// Match original titles so translated names do not change the result set.
export const brands = [
  ['Nike', /\bnike\b/i],
  ['Adidas', /\badidas\b/i],
  ['Jordan', /\bjordan\b/i],
  ['New Balance', /\b(?:new[ -]?balance|nb(?=\s*\d))/i],
  ['ASICS', /\basics\b/i],
  ['Balenciaga', /\bbalenciaga\b/i],
  ['Supreme', /\bsupreme\b/i],
  ['Stüssy', /\bst[uü]ssy\b/i],
  ['Stone Island', /\bstone[ -]island\b/i],
  ['Carhartt', /\bcarhartt\b/i],
  ['The North Face', /\b(?:the north face|tnf)\b/i],
  ['BAPE', /\b(?:bape|a bathing ape)\b/i]
].map(([name,pattern])=>({
  name, slug:name.toLowerCase().replace('ü','u').replaceAll(' ','-'),
  matches: item=>pattern.test(item.t)
}))

export const brandText={
  en:['Shop by brand','Reset'], zh:['按品牌选购','重置'],
  de:['Nach Marke shoppen','Zurücksetzen'],fr:['Acheter par marque','Réinitialiser'],
  es:['Comprar por marca','Restablecer'],it:['Acquista per marchio','Reimposta'],
  pt:['Comprar por marca','Redefinir'],nl:['Winkelen per merk','Wissen'],
  pl:['Kupuj według marki','Wyczyść'],sv:['Handla efter märke','Återställ'],
  fi:['Selaa tuotemerkeittäin','Tyhjennä'],da:['Køb efter mærke','Nulstil'],
  no:['Handle etter merke','Nullstill'],ro:['Cumpără după marcă','Resetează'],
  cs:['Nakupovat podle značky','Zrušit filtry'],hu:['Vásárlás márka szerint','Alaphelyzet'],
  el:['Αγορές ανά μάρκα','Επαναφορά'],tr:['Markaya göre alışveriş','Sıfırla'],
  uk:['За брендом','Скинути'],ja:['ブランドから探す','リセット'],
  ko:['브랜드별 쇼핑','초기화'],ar:['تسوّق حسب العلامة التجارية','إعادة ضبط']
}

export function brandWall(items, lang){
  const heading=brandText[lang][0]
  const links=brands.map(b=>{
    const count=items.filter(b.matches).length
    return count ? `<a href="/shop/?brand=${b.slug}"><b dir="ltr">${b.name}</b><span>${count.toLocaleString(lang)}</span></a>` : ''
  })
  return `<section class="brandWall" dir="${lang==='ar'?'rtl':'ltr'}"><h2>${heading}</h2><nav aria-label="${heading}">${links.join('')}</nav></section>`
}
