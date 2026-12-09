import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const origin = 'https://itaobuyspreadsheetlab-preview.zhoucanqiang35.chatgpt.site';
const manifest = JSON.parse(await readFile('assets/public-files.json', 'utf8'));
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const entries = Object.entries(manifest);

async function restoreAsset([path, expected]) {
  if (!/^(?:[\w.-]+\/)*[\w.-]+$/.test(path) || path.split('/').includes('..')) {
    throw new Error(`Invalid public asset path: ${path}`);
  }
  const output = 'public/' + path;
  const local = await readFile(output).catch(() => null);
  if (local && sha256(local) === expected) return;
  const url = new URL('/' + path, origin);
  url.searchParams.set('asset', expected.slice(0, 16));
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(25000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      if (sha256(bytes) !== expected) throw new Error('SHA-256 mismatch');
      await mkdir(dirname(output), { recursive: true });
      await writeFile(output, bytes);
      return;
    } catch (error) {
      if (attempt === 3) throw new Error(`Could not restore ${path}: ${error.message}`, { cause: error });
      await new Promise((resolve) => setTimeout(resolve, 300 * attempt));
    }
  }
}

for (let start = 0; start < entries.length; start += 12) {
  await Promise.all(entries.slice(start, start + 12).map(restoreAsset));
}
