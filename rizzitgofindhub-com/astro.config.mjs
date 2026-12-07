import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE_URL || 'https://rizzitgofindhub-preview.zhoucanqiang35.chatgpt.site',
  output: 'static',
  trailingSlash: 'always',
});
