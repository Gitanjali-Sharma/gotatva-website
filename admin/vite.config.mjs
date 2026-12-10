// Builds the admin dashboard into dist/admin/, served at /admin/ in the site's folder (SITE_URL). Run by
// `npm run build` after the site itself; `npm run dev` serves the dashboard from vite.config.js instead.
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { adminSettingsPlugin } from './settings.mjs'
import { SITE_BASE } from '../scripts/site-url.mjs'

const root = fileURLToPath(new URL('.', import.meta.url))
const project = fileURLToPath(new URL('..', import.meta.url))

export default defineConfig(({ mode }) => ({
  root,
  base: `${SITE_BASE}admin/`,
  publicDir: false,
  plugins: [adminSettingsPlugin({ ...loadEnv(mode, project, 'CMS_'), ...process.env }), react()],
  build: {
    outDir: fileURLToPath(new URL('../dist/admin', import.meta.url)),
    emptyOutDir: true,
    target: 'es2022',
    // One file: the editor bundles the site's stylesheet for its previews, plus YAML and Markdown.
    // Only people signing in to edit download it.
    chunkSizeWarningLimit: 900,
  },
}))
