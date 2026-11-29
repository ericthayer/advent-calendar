// Build for hosting as a Claude Artifact: relative URLs and no service worker.
// Usage: ARTIFACT_OUT=/some/dir ARTIFACT_ENTRY=ledger.html npx vite build -c vite.artifact.config.js
// ARTIFACT_ENTRY picks the page (index.html for the Tower, ledger.html for the Ledger).
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const out = process.env.ARTIFACT_OUT || 'dist-artifact'
const entry = process.env.ARTIFACT_ENTRY || 'index.html'

export default defineConfig({
  base: './',
  build: { outDir: out, emptyOutDir: true, modulePreload: false, rollupOptions: { input: entry } },
  plugins: [
    react(),
    {
      name: 'artifact-shims',
      enforce: 'pre',
      resolveId(id) {
        if (id === 'virtual:pwa-register') return '\0pwa-stub'
      },
      load(id) {
        if (id === '\0pwa-stub') return 'export const registerSW = () => () => {}'
      },
      transform(code, id) {
        if (id.endsWith('calendarData.js')) return code.replaceAll('`/assets/day', '`assets/day')
      },
    },
  ],
})
