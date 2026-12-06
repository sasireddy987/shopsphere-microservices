
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  devtools: {
    apply: 'serve',
  },
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api/auth': {
        target: 'http://localhost:8085',
        changeOrigin: true,
      },
      '/api/products': {
        target: 'http://localhost:8086',
        changeOrigin: true,
      },
    },
  },
});

