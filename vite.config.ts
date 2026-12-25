import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  root: 'app',
  publicDir: '../public',
  base: './',
  plugins: [react()],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    target: 'es2022',
    // Keep the WebGL layer separate. The reader stays usable if WebGL is absent.
    rollupOptions: {
      output: { manualChunks: { theatre: ['three'] } },
    },
    chunkSizeWarningLimit: 650,
  },
})
