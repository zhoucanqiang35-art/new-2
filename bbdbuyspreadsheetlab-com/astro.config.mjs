import { defineConfig } from 'astro/config';
import { siteOrigin } from './site-origin.js';

export default defineConfig({
  site: siteOrigin,
  trailingSlash: 'always',
  build: { format: 'directory' },
  server: { host: '0.0.0.0' },
});
