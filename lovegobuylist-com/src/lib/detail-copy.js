export function optionText(x,lang,dict,t){
 if(lang==='en'||/^(?:[0-9. -]+|[0-9]*X*[SML]|XXL|XS|XL|XXS|OS)$/i.test(x))return x
 const v=t(x==='Gray'?'Grey':x)
 if(v!==x&&v!=='Grey')return v
 return x.replace(/[A-Za-z]+/g,w=>dict['@'+w.toLowerCase()]||dict[w[0].toUpperCase()+w.slice(1).toLowerCase()]||w)
}
const labels=[
 'Tops|Watches|Outerwear','上衣|手表|外套','Partes de arriba|Relojes|Abrigos','Hauts|Montres|Vestes','Oberteile|Uhren|Jacken','Maglie|Orologi|Giacche','Blusas|Relógios|Casacos','トップス|腕時計|アウター','상의|손목시계|아우터','Tops|Horloges|Jassen','Góra|Zegarki|Kurtki','Üst giyim|Saatler|Dış giyim','Atasan|Jam tangan|Jaket','Baju|Jam tangan|Jaket','เสื้อ|นาฬิกาข้อมือ|เสื้อคลุม','टॉप्स|घड़ियाँ|जैकेट','Toppar|Klockor|Jackor','Overdele|Ure|Jakker','Overdeler|Klokker|Jakker','Topy|Hodinky|Bundy','Felsők|Karórák|Kabátok','Bluze|Ceasuri|Jachete'
]
export const departments=Object.fromEntries('en zh-Hans es fr de it pt-BR ja ko nl pl tr id ms th hi sv da nb cs hu ro'.split(' ').map((l,i)=>[l,Object.fromEntries(labels[i].split('|').map((s,j)=>[labels[0].split('|')[j],s]))]))
