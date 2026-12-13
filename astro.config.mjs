// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://fleasion.github.io',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  prefetch: { prefetchAll: true },
});
