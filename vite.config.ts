import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    // `pnpm dev` talks to the auth server (node server/server.mjs) on :8090
    proxy: { '/api': 'http://localhost:8090' },
  },
});
