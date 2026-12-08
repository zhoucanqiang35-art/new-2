import { defineConfig } from 'astro/config';

process.env.SITE_PREVIEW ??= process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== 'main' ? '1' : '0';

export default defineConfig({
  site: process.env.SITE_URL || 'https://orientdigfindhub.com',
  output: 'static',
  trailingSlash: 'always',
});
