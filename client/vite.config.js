import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Where the API runs while you develop:
//   Node server (default): http://localhost:4000
//   PHP dev server:        set API_TARGET=http://localhost:8000   (see README, "dev:php")
const API = process.env.API_TARGET || 'http://localhost:4000'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': API,
      '/media': API
    }
  },
  build: { outDir: 'dist' }
})
