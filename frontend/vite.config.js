import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    headers: {
      // Required for Google OAuth popup flows
      'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
      // NOTE: Do NOT add Cross-Origin-Embedder-Policy here.
      // It breaks Firebase Storage cross-origin workers and causes
      // Chrome to abort the page load (chrome-error://chromewebdata).
    },
  },
})
