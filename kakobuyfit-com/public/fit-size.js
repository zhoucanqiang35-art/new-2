// Size guide text stays local. No measurements are saved or transmitted.
const labels={
en:'Estimate size|Usual size|Closer fit|Regular|Looser fit|Foot length|Weight|Waist|Estimate only. Check the seller’s chart.|No matching size|Select|Measurements',
zh:'估算尺码|常穿尺码|合身偏紧|常规|宽松|脚长|体重|腰围|仅供参考，请核对卖家尺码表。|没有匹配的尺码|选择|尺寸换算',
fr:'Estimer la taille|Taille habituelle|Ajusté|Standard|Ample|Longueur du pied|Poids|Tour de taille|Estimation à vérifier sur le guide du vendeur.|Aucune taille correspondante|Choisir|Mesures',
de:'Größe schätzen|Übliche Größe|Enger|Normal|Weiter|Fußlänge|Gewicht|Taillenumfang|Schätzung. Bitte die Größentabelle des Verkäufers prüfen.|Keine passende Größe|Auswählen|Maße',
es:'Estimar talla|Talla habitual|Ajustado|Normal|Holgado|Longitud del pie|Peso|Cintura|Estimación orientativa. Consulta la tabla del vendedor.|Sin talla coincidente|Elegir|Medidas',
it:'Stima la taglia|Taglia abituale|Aderente|Normale|Ampio|Lunghezza del piede|Peso|Vita|Stima indicativa. Verifica la tabella del venditore.|Nessuna taglia corrispondente|Scegli|Misure',
pt:'Estimar tamanho|Tamanho habitual|Justo|Normal|Largo|Comprimento do pé|Peso|Cintura|Estimativa. Confira a tabela do vendedor.|Nenhum tamanho correspondente|Selecionar|Medidas',
nl:'Maat schatten|Gebruikelijke maat|Strakker|Normaal|Ruimer|Voetlengte|Gewicht|Taille|Schatting. Controleer de maattabel van de verkoper.|Geen passende maat|Kiezen|Afmetingen',
pl:'Oszacuj rozmiar|Zwykły rozmiar|Dopasowany|Standardowy|Luźny|Długość stopy|Waga|Obwód talii|Szacunek. Sprawdź tabelę sprzedawcy.|Brak pasującego rozmiaru|Wybierz|Wymiary',
sv:'Beräkna storlek|Vanlig storlek|Tajtare|Normal|Rymligare|Fotlängd|Vikt|Midja|Uppskattning. Kontrollera säljarens storlekstabell.|Ingen passande storlek|Välj|Mått',
fi:'Arvioi koko|Tavallinen koko|Ihonmyötäinen|Normaali|Väljä|Jalan pituus|Paino|Vyötärö|Arvio. Tarkista myyjän kokotaulukko.|Ei sopivaa kokoa|Valitse|Mitat',
da:'Beregn størrelse|Normal størrelse|Tættere|Normal|Løsere|Fodlængde|Vægt|Talje|Skøn. Tjek sælgerens størrelsesguide.|Ingen passende størrelse|Vælg|Mål',
no:'Anslå størrelse|Vanlig størrelse|Tettere|Normal|Videre|Fotlengde|Vekt|Midje|Anslag. Sjekk selgerens størrelsestabell.|Ingen passende størrelse|Velg|Mål',
ro:'Estimează mărimea|Mărime obișnuită|Strâmt|Normal|Lejer|Lungimea piciorului|Greutate|Talie|Estimare. Verifică tabelul vânzătorului.|Nicio mărime potrivită|Alege|Dimensiuni',
cs:'Odhad velikosti|Obvyklá velikost|Přiléhavé|Běžné|Volnější|Délka chodidla|Hmotnost|Obvod pasu|Odhad. Ověřte tabulku prodejce.|Žádná odpovídající velikost|Vybrat|Rozměry',
hu:'Méretbecslés|Szokásos méret|Szűkebb|Normál|Bővebb|Lábhossz|Testsúly|Derékbőség|Becslés. Ellenőrizze az eladó mérettáblázatát.|Nincs megfelelő méret|Kiválasztás|Méretek',
el:'Εκτίμηση μεγέθους|Συνήθες μέγεθος|Στενό|Κανονικό|Άνετο|Μήκος πέλματος|Βάρος|Μέση|Εκτίμηση. Ελέγξτε τον πίνακα του πωλητή.|Δεν υπάρχει αντίστοιχο μέγεθος|Επιλογή|Διαστάσεις',
tr:'Beden tahmini|Normal beden|Dar|Normal|Bol|Ayak uzunluğu|Kilo|Bel çevresi|Tahminidir. Satıcının beden tablosuna bakın.|Uygun beden yok|Seç|Ölçüler',
uk:'Оцінити розмір|Звичний розмір|Обтислий|Звичайний|Вільний|Довжина стопи|Вага|Обхват талії|Приблизно. Звіртеся з таблицею продавця.|Немає відповідного розміру|Вибрати|Виміри',
ja:'サイズを推定|普段のサイズ|タイト|標準|ゆったり|足の長さ|体重|ウエスト|目安です。販売者のサイズ表をご確認ください。|該当サイズなし|選択|寸法換算',
ko:'사이즈 추정|평소 사이즈|슬림핏|기본핏|루즈핏|발 길이|체중|허리둘레|참고용입니다. 판매자 사이즈표를 확인하세요.|일치하는 사이즈 없음|선택|치수 변환',
ar:'تقدير المقاس|المقاس المعتاد|أضيق|عادي|أوسع|طول القدم|الوزن|محيط الخصر|تقدير تقريبي. راجع جدول مقاسات البائع.|لا يوجد مقاس مطابق|اختيار|تحويل القياسات'
}
const sizes=['XXXS','XXS','XS','S','M','L','XL','2XL','3XL','4XL','5XL','6XL','7XL','8XL']
function rank(raw){
 const str=raw.trim().toUpperCase()
 const code=str.match(/^(?:(?:ADULT|SIZE)[# :]*)([2-8]?X{0,3}[SL]|M)(?=$|[\s(（])|^([2-8]?X{0,3}[SL]|M)(?=[\s(（])|[（(]([2-8]?X{0,3}[SL]|M)[）)]$/)
 const v=(code?.slice(1).find(Boolean)||str).replace(/^([X]{2,8})L$/,(_,x)=>x.length+'XL')
 return sizes.indexOf(v)
}
export function sizing(category,values){
 const rows=values.map((s,i)=>({i,s:s.trim()}))
 const weight=[]
 for(const {i,s} of rows){
  const m=s.match(/(?:^|\D)(\d{2,3}(?:\.\d+)?)\s*(?:kg)?\s*[-–~—]\s*(\d{2,3}(?:\.\d+)?)\s*(kg|jin|half a kilogram)\b/i)
  if(m&&+m[1]<+m[2]){
   const factor=m[3].toLowerCase()==='kg'?1:0.5
   weight.push({i,min:+m[1]*factor,max:+m[2]*factor})
  }
 }
 if(weight.length&&category!=='shoes')return {type:6,match:n=>weight.filter(r=>n>=r.min&&n<=r.max).map(r=>r.i)}
 if(category==='headwear'||category==='shoes'||(category==='accessories'&&rows.every(({s})=>/^(?:[SML]|XL)\s*\d{2}[-–]\d{2}$/i.test(s)))){
  const caps=category==='headwear'
  const ranges=[]
  for(const {i,s} of rows){
   const m=s.match(caps?/(\d{2})\s*(?:cm)?\s*[-~–]\s*(\d{2})\s*cm/i:/(?:^|[^\d.])(\d{2})\s*[-~–]\s*(\d{2})(?![\d.]|\s*(?:kg|cm))/i)
   if(m&&+m[1]>=(caps?44:33)&&+m[2]<=(caps?70:52)&&+m[2]>+m[1])ranges.push({i,min:+m[1],max:+m[2]})
  }
  if(ranges.length===rows.length&&rows.length)return {type:caps?12:13,match:n=>ranges.filter(r=>n>=r.min&&n<=r.max).map(r=>r.i)}
 }
 if(category==='shoes'||category==='pants-shorts'){
  const shoe=category==='shoes'
  const nums=rows.map(({s,i})=>{
   const m=s.match(shoe?/^(?:EUR?\s*)?(\d{2}(?:[.,]\d+)?)\s*(?:$|=|EU\b|[(（]US\b|[(（]US\d)/i:/^W\s*(\d{2})$/i)
   return {i,n:m?Number(m[1].replace(',','.')):0}
  }).filter(x=>x.n>=(shoe?34:22)&&x.n<=(shoe?52:54))
  if(nums.length)return {type:shoe?5:7,match:cm=>{
   const target=shoe?(cm+1.5)*1.5:cm/2.54
   const nearest=nums.slice().sort((a,b)=>Math.abs(a.n-target)-Math.abs(b.n-target)||b.n-a.n)[0]
   return Math.abs(nearest.n-target)<=(shoe ? .75 : 1)?[nearest.i]:[]
  }}
 }
 if(rows.length===1&&/^(one size(?: fits (?:all|most adults)|, adjustable)?|free size|OS)$/i.test(rows[0].s))return {type:0,match:()=>[0]}
 if(rows.some(r=>rank(r.s)>=0))return {type:1,match:(n,delta=0)=>rows.filter(r=>rank(r.s)>=0&&rank(r.s)===n+delta).map(r=>r.i)}
 return {type:11,match:()=>[]}
}
export function addSizeGuide(category,buttons,heading){
 const t=(labels[lang]||labels.en).split('|')
 t.push(({en:'Head circumference',zh:'头围',fr:'Tour de tête',de:'Kopfumfang',es:'Contorno de cabeza',it:'Circonferenza testa',pt:'Circunferência da cabeça',nl:'Hoofdomtrek',pl:'Obwód głowy',sv:'Huvudomfång',fi:'Päänympärys',da:'Hovedomkreds',no:'Hodeomkrets',ro:'Circumferința capului',cs:'Obvod hlavy',hu:'Fejkörfogat',el:'Περίμετρος κεφαλιού',tr:'Baş çevresi',uk:'Обхват голови',ja:'頭囲',ko:'머리둘레',ar:'محيط الرأس'})[lang],tr('Size'))
 const {type,match}=sizing(category,buttons.map(b=>b.original))
 const make=(tag,text,host)=>{const el=document.createElement(tag);el.textContent=text;host.append(el);return el}
 const trigger=make('button',t[0],heading||document.getElementById('options'))
 trigger.className='sizeGuide';trigger.type='button';trigger.setAttribute('aria-haspopup','dialog')
 if(!heading)trigger.parentNode.prepend(trigger)
 const dialog=make('dialog','',document.body)
 dialog.className='sizeModal';dialog.setAttribute('aria-labelledby','sizeHeading')
 const top=make('div','',dialog)
 make('h2',t[0],top).id='sizeHeading'
 const close=make('button','×',top);close.setAttribute('aria-label',tr('Close'))
 close.onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog&&e.target.getBoundingClientRect().width&&
  (e.clientX<dialog.getBoundingClientRect().left||e.clientX>dialog.getBoundingClientRect().right||e.clientY<dialog.getBoundingClientRect().top||e.clientY>dialog.getBoundingClientRect().bottom))dialog.close()}
 const select=(label,options)=>{
  const el=make('select','',make('label',label,dialog))
  options.forEach(([value,name])=>el.add(new Option(name,value)))
  return el
 }
 let input,fit
 if(type===1){
  input=select(t[1],[['','—'],...sizes.map((s,i)=>[i,s])])
  fit=select(tr('Style'),[[-1,t[2]],[0,t[3]],[1,t[4]]]);fit.value='0'
 }else if(type){
  input=make('input','',make('label',t[type]+(type===6?' (kg)':type===13?' (EU)':' (cm)'),dialog))
  input.type='number';input.inputMode='decimal';input.min='0.1';input.max='999';input.step='any';input.autocomplete='off'
 }
 const output=make('div','',dialog);output.setAttribute('aria-live','polite')
 make('p',t[8],dialog)
 const check=make('a',tr('Check options on KakoBuy')+' ↗',dialog)
 check.href=document.querySelector('.purchase .btn').href;check.rel='sponsored nofollow noopener';check.target='_blank'
 function render(){
  output.replaceChildren()
  if(input&&(!input.value||!input.validity.valid))return
  const value=Number(input?.value)
  if(type===11){output.textContent='≈ '+Number((value/2.54).toFixed(2))+' in';return}
  const ids=match(value,Number(fit?.value||0))
  if(!ids.length){output.textContent=t[9];return}
  for(const i of ids){
   const b=buttons[i].b
   const pick=make('button',t[10]+' · '+b.title,output);pick.className='btn'
   pick.onclick=()=>{dialog.close();b.click();b.focus({preventScroll:true});b.scrollIntoView({block:'nearest',inline:'nearest'})}
  }
 }
 if(input)input.oninput=render
 if(fit)fit.onchange=render
 trigger.onclick=()=>{render();dialog.showModal();input?.focus()}
}
