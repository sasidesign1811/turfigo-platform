import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src/app'),
      '@assets': path.resolve(__dirname, './assets'),
      'figma:asset': path.resolve(__dirname, './assets'),
    },
  },
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('recharts') || id.includes('d3-')) return 'charts'
          if (id.includes('motion') || id.includes('framer')) return 'motion'
          if (id.includes('@radix-ui')) return 'radix'
          if (id.includes('@mui') || id.includes('@emotion')) return 'mui'
          if (id.includes('react-dom') || id.includes('/react/') || id.includes('react-router')) return 'react'
        },
      },
    },
  },
  server: {
    port: 3000,
    host: true,
    strictPort: true,
  },
  preview: {
    port: 3000,
    host: true,
  },
})
