import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import { parseApiOrigin } from './src/lib/api-origin.ts'

export default defineConfig(({ mode }) => {
  const { API_PORT, VITE_API_BASE_URL, VITE_STATIC_ONLY } = loadEnv(mode, process.cwd(), [
    'API_PORT',
    'VITE_API_BASE_URL',
    'VITE_STATIC_ONLY',
  ])
  if (VITE_STATIC_ONLY !== '1') parseApiOrigin(VITE_API_BASE_URL)
  const proxy = { '/api': { target: 'http://127.0.0.1:' + (API_PORT || 8787) } }
  return {
    base: '/',
    plugins: [react(), tailwindcss()],
    server: { port: 5173, strictPort: true, proxy },
    preview: { port: 4173, strictPort: true, proxy },
  }
})
