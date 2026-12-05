export function imageVector(image) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0,0,64,64);
  const scale = Math.min(64 / image.naturalWidth, 64 / image.naturalHeight);
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  context.drawImage(image,(64-width)/2,(64-height)/2,width,height);

  const tiny = document.createElement('canvas');
  const sample = tiny.getContext('2d',{willReadFrequently:true});
  function pixels(size) {
    tiny.width = tiny.height = size;
    sample.drawImage(canvas,0,0,size,size);
    return sample.getImageData(0,0,size,size).data;
  }

  const gray = pixels(8);
  const color = pixels(4);
  const vector = [];
  for (let i=0; i<gray.length; i+=4) vector.push(Math.round(.299*gray[i]+.587*gray[i+1]+.114*gray[i+2]));
  for (let i=0; i<color.length; i+=4) vector.push(color[i],color[i+1],color[i+2]);
  return vector;
}

export function distance(encoded, target) {
  const bytes = atob(encoded);
  let bits = 0;
  let accumulator = 0;
  let index = 0;
  let gray = 0;
  let color = 0;
  for (let i=0;i<bytes.length;i++) {
    accumulator = (accumulator<<8)|bytes.charCodeAt(i);
    bits += 8;
    while (bits>=6) {
      bits -= 6;
      const delta = Math.abs((((accumulator>>bits)&63)*4+2)-target[index]);
      if (index<64) gray += delta;
      else color += delta;
      index++;
    }
  }
  return .55*gray/64 + .45*color/48;
}

export function rankRows(rows, target, ranked) {
  for (const [ids, encoded, url] of rows) {
    const score = distance(encoded, target);
    for (const id of ids) {
      if (!ranked.has(id) || score < ranked.get(id).score) ranked.set(id,{score,url});
    }
  }
}
