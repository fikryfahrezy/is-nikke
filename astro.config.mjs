import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Change this if the final address is different.
  site: 'https://is-nikke.openfiles.workers.dev',
  integrations: [sitemap()],
});
