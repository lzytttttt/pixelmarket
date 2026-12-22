import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base keeps the production build portable under any sub-path or static host.
  base: './',
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    sourcemap: false,
  },
});
