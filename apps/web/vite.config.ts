import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Mirrors the Firebase Hosting rewrite: /api/** → API service.
    proxy: {
      '/api': 'http://localhost:8080',
      // The book-a-demo email service (apps/contact).
      '/contact': { target: 'http://localhost:8090', rewrite: (p) => p.replace(/^\/contact/, '') },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    testTimeout: 30_000,
  },
});
