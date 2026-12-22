import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// VITE_BASE: awalan alamat untuk GitHub Pages (mis. /nama-repo/). Default: /
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE || '/',
  server: {
    proxy: {
      '/api': 'http://localhost:8000',
      '/media': 'http://localhost:8000',
    },
  },
})
