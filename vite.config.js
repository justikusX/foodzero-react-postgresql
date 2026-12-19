import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Все файлы проекта — обычные .js (с разметкой JSX внутри)
export default defineConfig({
  plugins: [react()],
  esbuild: {
    loader: 'jsx',
    include: /src\/.*\.js$/,
    exclude: [],
  },
  optimizeDeps: {
    esbuildOptions: {
      loader: { '.js': 'jsx' },
    },
  },
  server: {
    port: 3000,
    open: true,
    // Запросы /api уходят на сервер Express (server/index.js), который работает с PostgreSQL
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
