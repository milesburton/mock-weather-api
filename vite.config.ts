import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  root: './src/client',
  resolve: {
    alias: {
      '@client': path.resolve(__dirname, './src/client'),
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: '../../dist',
    emptyOutDir: true,
  },
});
