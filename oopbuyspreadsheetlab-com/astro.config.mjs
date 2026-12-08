import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://oopbuyspreadsheetlab.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
