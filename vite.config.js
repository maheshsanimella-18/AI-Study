import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration with proxy for Node Express backend API
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
