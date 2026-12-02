import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Bei Go-live: SITE_URL in Netlify auf die echte Domain setzen (z. B. https://ivt-hv.at)
const site = process.env.SITE_URL || process.env.URL || 'https://ivt-hv.at';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  integrations: [sitemap({ filter: (p) => !/\/(danke|404)\//.test(p) })],
});
