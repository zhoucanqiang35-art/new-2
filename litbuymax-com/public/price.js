import {CNY_PER_USD} from './list-rate.js'
// Mirror Findspreadsheet's All Products rounding before applying USD budgets.
let rate=CNY_PER_USD
export function setRate(n){rate=n}
export const usd=d=>Number((d.p/rate).toFixed(2))
export const usdLabel=d=>'$'+usd(d).toFixed(2)
export const under=(d,limit)=>usd(d)<limit
export const converted=(d,code,rates)=>code==='USD'?usd(d):code==='CNY'?d.p:d.p/rate*rates[code]
