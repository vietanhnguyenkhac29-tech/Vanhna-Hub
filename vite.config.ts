import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Base tương đối './' để chạy đồng nhất trên GitHub Pages, Electron (file:// hoặc protocol riêng) và Capacitor
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: false
  },
  preview: {
    host: '127.0.0.1',
    port: 4173
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    target: 'es2020'
  }
});
