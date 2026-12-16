import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {constants, gunzipSync} from 'node:zlib';

function readParts(directory, prefix) {
  const filenames = readdirSync(directory).filter(name=>name.startsWith(prefix)).sort();
  return Buffer.concat(filenames.map(name=>readFileSync(directory+'/'+name)));
}

const digest = data => createHash('sha256').update(data).digest('hex');
const assetBundle = readParts('assets','pikobuy-data.tar.gz.part-');
const photos = readParts('assets/visual-photos','part-');

if (digest(assetBundle)!=='a67d6e544eac7997f33e6ca1d164cc4ab5d341acb9ee9f8e6f4c38ac9d8a4a34') {
  throw new Error('The catalog asset bundle is incomplete.');
}
if (digest(photos)!=='e9aa162040fac52c207ed902f4c0e1113437cd905f7a8bf4c5224954fcb9784e') {
  throw new Error('The public image manifest is incomplete.');
}

// The final tar entry is stored separately as readable JSON in this repository.
const contents = gunzipSync(assetBundle,{finishFlush:constants.Z_SYNC_FLUSH});
const tar = Buffer.concat([contents.subarray(0,34529792),Buffer.alloc(1024)]);
execFileSync('tar',['-xf','-'],{input:tar,stdio:['pipe','inherit','inherit']});
writeFileSync('src/data/image-index/visual-photos.json',photos);
