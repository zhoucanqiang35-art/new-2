let exchange
async function getRates(){
 if(!exchange||Date.now()-exchange.at>3600000){
  try{
   const r=await fetch('https://open.er-api.com/v6/latest/CNY',{signal:AbortSignal.timeout(6500)})
   const out=await r.json()
   if(out.result==='success'&&out.base_code==='CNY'&&out.rates?.CNY===1&&out.rates.USD>0)
    exchange={at:Date.now(),date:out.time_last_update_unix,rates:out.rates}
  }catch{}
 }
 return json(exchange||__RATES__)
}
