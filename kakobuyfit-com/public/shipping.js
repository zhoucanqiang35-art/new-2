import {regions} from './regions.js'
const el=id=>document.getElementById(id)
const dest=el('toCountry'),form=el('rateForm'),params=new URLSearchParams(location.search)
for(const [label,code] of regions)dest.add(new Option(label,code))
dest.value=params.get('to')||''
if(/^\d{1,7}$/.test(params.get('g')))el('charge').value=params.get('g')
for(const x of document.querySelectorAll('.payCode'))x.textContent=unit
// Keep the draft on this history entry only. Never reinterpret a fee in another currency.
const fields=['toCountry','shipLine','charge','baseMass','extraMass','baseFee','extraFee']
const draft=history.state?.fitShipping
if(draft)for(const key of fields){
 if(typeof draft[key]==='string'&&(!key.endsWith('Fee')||draft.unit===unit))el(key).value=draft[key]
}
function saveDraft(){
 const fitShipping={unit}
 for(const key of fields)fitShipping[key]=el(key).value
 history.replaceState({...history.state,fitShipping},'',location.href)
}
function recalc(){
 const mass=el('charge').valueAsNumber,base=el('baseMass').valueAsNumber,fee=el('baseFee').valueAsNumber
 const more=mass>base
 for(const id of ['extraMass','extraFee'])el(id).required=more
 const ready=form.matches(':valid')
 const steps=more?Math.ceil((mass-base)/el('extraMass').valueAsNumber):0
 const extra=steps?el('extraFee').valueAsNumber:0
 const amount=(Math.round(fee*100)+steps*Math.round(extra*100))/100
 el('totalCost').textContent=ready&&Number.isFinite(amount)?fmt.format(amount):'—'
 el('math').textContent=ready?fmt.format(fee)+(steps?' + '+steps+' × '+fmt.format(extra):''):''
}
dest.onchange=()=>{for(const id of ['shipLine','baseMass','baseFee','extraMass','extraFee'])el(id).value='';recalc()}
form.oninput=recalc
form.onchange=saveDraft
form.onreset=()=>requestAnimationFrame(()=>{recalc();saveDraft()})
form.onsubmit=e=>e.preventDefault()
recalc()
function change(official){
 el('officialRates').setAttribute('aria-pressed',String(official))
 el('ownRates').setAttribute('aria-pressed',String(!official))
 el('officialRate').hidden=!official
 el('localRate').hidden=official
 if(official&&!el('kakoEstimate').hasAttribute('src'))el('kakoEstimate').src='https://www.kakobuy.com/tools/estimate'
}
el('officialRates').onclick=()=>change(true)
el('ownRates').onclick=()=>change(false)
