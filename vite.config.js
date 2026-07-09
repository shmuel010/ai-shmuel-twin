import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy /api → the local dev API server (scripts/dev-api.mjs on :3001),
    // so the client's fetch('/api/ask') hits the real RAG brain in dev.
    proxy: {
      '/api': `http://localhost:${process.env.DEV_API_PORT || 3001}`,
    },
  },
});
