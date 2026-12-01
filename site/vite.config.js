import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `base: './'` keeps asset and data paths relative, so the built site works
// on GitHub Pages project URLs, Cloudflare Pages, Netlify or any static host.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { chunkSizeWarningLimit: 700 },
});
