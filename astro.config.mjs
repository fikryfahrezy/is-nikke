import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Change this if the final Cloudflare Pages name or domain is different.
  site: 'https://is-nikke.pages.dev',
  integrations: [sitemap()],
});
