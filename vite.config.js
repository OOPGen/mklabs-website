import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

/* public/theme.js is not fingerprinted by Vite (it must stay a plain, blocking
   script), so its URL gets a hash of its contents instead: every release that
   changes it reaches every browser at once, never an old cached copy beside
   new pages and styles. */
const themeScriptVersion = () => ({
  name: 'theme-script-version',
  transformIndexHtml(html) {
    const hash = createHash('sha256').update(readFileSync('public/theme.js')).digest('hex').slice(0, 10)
    return html.replace('<script src="/theme.js"></script>', `<script src="/theme.js?v=${hash}"></script>`)
  },
})

export default defineConfig({
  plugins: [react(), tailwindcss(), themeScriptVersion()],
  server: {
    port: Number(process.env.PORT) || 5173,
  },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 2048,
  },
})
