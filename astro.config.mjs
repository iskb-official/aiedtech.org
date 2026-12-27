import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://aiedtech.org',
  output: 'static',
  build: {
    format: 'file',
  },
});
