import { readdirSync, statSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { parsePost } from './scripts/blog-content.mjs'
import { companyContent, TEAM_DIR, JOBS_DIR, PARTNERS_FILE } from './scripts/company-content.mjs'
import { adminFiles } from './admin/files.mjs'
import { SITE_URL } from './scripts/site-url.mjs'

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

/** Serves the admin dashboard at /admin/ during `npm run dev`; the build writes the same files to dist/admin/. */
function adminDev() {
  return {
    name: 'gotatva-admin-dev',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = (req.url || '').split('?')[0]
        if (!path.startsWith('/admin')) return next()
        const name = path === '/admin' || path === '/admin/' ? 'index.html' : path.slice('/admin/'.length)
        const { files } = adminFiles(process.env, `http://localhost:${server.config.server.port || 5173}`)
        if (!files[name]) return next()
        const type = { html: 'text/html', yml: 'application/yaml', css: 'text/css' }[name.split('.').pop()]
        res.setHeader('Content-Type', `${type}; charset=utf-8`)
        res.end(files[name])
      })
    },
  }
}

export default defineConfig({
  plugins: [blog(), company(), adminDev(), react()],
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
})
