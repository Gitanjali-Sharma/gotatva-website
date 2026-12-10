import { readdirSync, statSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { parsePost } from './scripts/blog-content.mjs'
import { companyContent, TEAM_DIR, JOBS_DIR, PARTNERS_FILE } from './scripts/company-content.mjs'
import { adminSettingsPlugin } from './admin/settings.mjs'
import { SITE_BASE, SITE_URL } from './scripts/site-url.mjs'

// Sizes of the brochure PDFs, shown next to each download link.
const dir = 'public/downloads/brochures'
const sizes = Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith('.pdf')).map((f) => [`/downloads/brochures/${f}`, statSync(`${dir}/${f}`).size]))

/**
 * Blog posts in content/blog/*.md become two modules each:
 *   post.md?meta  the fields (title, date, summary, cover...), bundled with every page for lists and links
 *   post.md?body  the article HTML, a separate file the browser loads only for that post
 * A post with a missing or wrong field stops the build with the file and field named.
 */
function blog() {
  let build = false
  return {
    name: 'gotatva-blog',
    enforce: 'pre',
    configResolved(config) {
      build = config.command === 'build'
    },
    async load(id) {
      const [file, query = ''] = id.split('?')
      if (!file.endsWith('.md') || !/[\\/]content[\\/]blog[\\/]/.test(file)) return null
      const want = new URLSearchParams(query)
      if (!want.has('meta') && !want.has('body')) return null
      this.addWatchFile(file)
      // Resized WebP copies only in the production build, where scripts/prerender.mjs writes them.
      const { html, images, ...meta } = parsePost(await readFile(file, 'utf8'), file, { variants: build })
      // A draft is not on the site yet; src/blog.js leaves it out.
      if (meta.draft) return 'export default null'
      if (want.has('body')) return `export default ${JSON.stringify(html)}`
      if (meta.cover) {
        this.addWatchFile(meta.cover.file)
        delete meta.cover.file // a path on the build machine; the page only needs the public address
      }
      return `export default ${JSON.stringify(meta)}`
    },
  }
}

/**
 * Team members, open positions and partner logos (content/team, content/jobs, content/partners.yml)
 * become one module, `virtual:company`, holding only the entries marked "show". A missing or wrong
 * field stops the build with the file and field named. In `npm run dev` a change to those files
 * reloads the page.
 */
function company() {
  const ID = 'virtual:company'
  const RESOLVED = `\0${ID}`
  let build = false
  return {
    name: 'gotatva-company',
    configResolved(config) {
      build = config.command === 'build'
    },
    resolveId(id) {
      return id === ID ? RESOLVED : null
    },
    async load(id) {
      if (id !== RESOLVED) return null
      const { team, jobs, partners, photos } = await companyContent({ build })
      return `export const TEAM = ${JSON.stringify(team)}\nexport const JOBS = ${JSON.stringify(jobs)}\nexport const PARTNERS = ${JSON.stringify(partners)}\nexport const PARTNER_PHOTOS = ${JSON.stringify(photos)}\n`
    },
    configureServer(server) {
      const ours = (f) => f.startsWith(TEAM_DIR) || f.startsWith(JOBS_DIR) || f === PARTNERS_FILE
      server.watcher.add([TEAM_DIR, JOBS_DIR, PARTNERS_FILE])
      const reload = (f) => {
        if (!ours(f)) return
        const mod = server.moduleGraph.getModuleById(RESOLVED)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      for (const event of ['add', 'change', 'unlink']) server.watcher.on(event, reload)
    },
  }
}

/** In `npm run dev`, /admin without the closing slash opens the dashboard, as most hosts do. */
function adminAddress() {
  return {
    name: 'gotatva-admin-address',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const [path, query] = req.url.split('?')
        if (path !== `${SITE_BASE}admin`) return next()
        res.statusCode = 302
        res.setHeader('Location', `${SITE_BASE}admin/${query ? `?${query}` : ''}`)
        res.end()
      })
    },
  }
}

// `npm run dev` also serves the admin dashboard (admin/index.html) at /admin/. The production build
// of the dashboard is a separate step: admin/vite.config.mjs.
// `base` is the folder in SITE_URL ('/' unless the site is served from a folder; see src/base.js).
export default defineConfig(({ mode }) => ({
  base: SITE_BASE,
  plugins: [blog(), company(), adminAddress(), adminSettingsPlugin({ ...loadEnv(mode, process.cwd(), 'CMS_'), ...process.env }), react()],
  define: {
    // Fixed at build time so the server-rendered HTML and the browser agree on the footer year.
    __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
    __FILE_SIZES__: JSON.stringify(sizes),
    // The public address, so share links in the prerendered HTML and in the browser are the same.
    __SITE_URL__: JSON.stringify(SITE_URL),
  },
  build: {
    target: 'es2022',
    cssCodeSplit: false,
  },
}))
