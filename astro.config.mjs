import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://aiedtech.forum',
  output: 'static',
  build: {
    format: 'file',
  },
});
