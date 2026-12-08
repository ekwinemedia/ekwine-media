// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://ekwinemedia.com',
  devToolbar: { enabled: false },
  // The site's CSS is small, so it goes straight into each page: the first
  // paint doesn't wait for a separate stylesheet download.
  build: { inlineStylesheets: 'always' },
});
