import { build } from 'esbuild';
await build({
  entryPoints: ['src/lib/worker.mjs'],
  bundle: true,
  format: 'esm',
  platform: 'browser',
  minify: true,
  outfile: 'dist/_worker.js',
});
