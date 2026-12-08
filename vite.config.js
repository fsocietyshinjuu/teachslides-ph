import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Renderer is loaded from file:// in production, so all asset paths must be relative.
export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    port: 5173,
    strictPort: true,
  },
  build: {
    outDir: 'renderer-dist',
    emptyOutDir: true,
    sourcemap: false,
    chunkSizeWarningLimit: 1200,
  },
});
