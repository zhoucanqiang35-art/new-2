// Each thumbnail has 3 planes of 64 samples. Predict green from its
// left neighbor, and red and blue from green. Differences wrap mod 256.
export function unpack(buffer) {
  const data = new Uint8Array(buffer);
  const rows = new DataView(buffer).getUint32(0,true);
  if (!rows || rows > 500000) throw Error('Bad row count');
  const out = new Uint8Array(rows*194);
  let bit = 32;
  function read(n) {
    const i = bit >>> 3, shift = bit & 7;
    bit += n;
    if (bit > data.length*8) throw Error('Truncated index');
    return ((data[i] | data[i+1]<<8) >>> shift) & ((1<<n)-1);
  }
  for(let off=0;off<out.length;off+=194){
    out[off]=read(8);
    out[off+1]=read(8);
    for(const c of [1,0,2]){
      const k=read(3);
      for(let i=off+2;i<off+194;i+=3){
        let q=0;
        if(k<7) while(!read(1)) if(++q>255) throw Error('Invalid code');
        const z=k===7?read(8):(q<<k)|read(k);
        const pred=c===1?(i===off+2?0:out[i-2]):out[i+1];
        out[i+c]=pred+((z>>>1)^-(z&1));
      }
    }
  }
  return out.buffer;
}
