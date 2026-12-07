import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE_URL || 'https://lovegobuyfindhub-preview.zhoucanqiang35.chatgpt.site',
  output: 'static',
  trailingSlash: 'always',
});
