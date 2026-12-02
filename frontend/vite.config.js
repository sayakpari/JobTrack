import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // During development, requests to /api are forwarded to the Express server.
    // The browser only ever talks to localhost:5173, so no CORS issues locally.
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
  build: {
    // The charting library makes the bundle ~220 kB gzipped – fine for this app.
    chunkSizeWarningLimit: 1000,
  },
});
