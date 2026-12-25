import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2022',
    // Keep the WebGL layer separate. The reader stays usable if WebGL is absent.
    rollupOptions: {
      output: { manualChunks: { theatre: ['three'] } },
    },
    chunkSizeWarningLimit: 650,
  },
})
