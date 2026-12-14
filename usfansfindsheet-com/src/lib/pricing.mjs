export function mainCatalogUsd(yuan) {
 const amount=Number(yuan);
 return Number.isFinite(amount)&&amount>0?Number((amount/7.26).toFixed(2)):null;
}

export function dollarLabel(amount) {
 return amount===null?'USD price unavailable':'$'+amount.toFixed(2)+' USD';
}
