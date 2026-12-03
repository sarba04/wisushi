// @ts-check
import { defineConfig } from 'astro/config';

// Domaine [À FOURNIR] : renseigner PUBLIC_SITE_URL (ex. https://witisushi.ma) dans Netlify.
const site = process.env.PUBLIC_SITE_URL || 'https://witisushi.netlify.app';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'never',
  // CSS (~10 Ko gzip) intégré au HTML : supprime les requêtes bloquantes et accélère le LCP mobile.
  build: { format: 'file', inlineStylesheets: 'always' },
  compressHTML: true,
  prefetch: false,
});
