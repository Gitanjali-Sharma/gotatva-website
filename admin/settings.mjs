// Settings for the admin dashboard (/admin/), read at build time and handed to the dashboard as the
// module `virtual:admin-settings`. Used by vite.config.js (`npm run dev`) and admin/vite.config.mjs
// (the production build of the dashboard).
//
// The dashboard saves every change as a commit in the site's GitHub repository, so it needs to know
// which one. That comes from the host's build settings (environment variables, or a .env file when
// working locally), not from this code:
//   CMS_GITHUB_REPO    required, owner/name of the repository, e.g. gotatva/website
//   CMS_GITHUB_BRANCH  optional, the branch the site is built from (default: the repository's default branch)
//   CMS_AUTH_URL       optional, a GitHub sign-in service, for a "Sign in with GitHub" button (see README)
// Without CMS_GITHUB_REPO the dashboard explains what to set instead of loading.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT } from '../scripts/blog-content.mjs'
import { SITE_URL } from '../scripts/site-url.mjs'

const REPO = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/
const BRANCH = /^[A-Za-z0-9._/-]+$/

/** Reads the dashboard settings from the environment. Returns { ok, problems, settings }. */
export function adminSettings(env, siteUrl = SITE_URL) {
  const repo = (env.CMS_GITHUB_REPO || '').trim()
  const branch = (env.CMS_GITHUB_BRANCH || '').trim()
  const authUrl = (env.CMS_AUTH_URL || '').trim().replace(/\/+$/, '')
  const problems = []
  if (!repo) problems.push('CMS_GITHUB_REPO is not set. Set it to the GitHub repository that holds this site, as owner/name.')
  else if (!REPO.test(repo)) problems.push(`CMS_GITHUB_REPO must look like owner/name, got "${repo}".`)
  if (branch && !BRANCH.test(branch)) problems.push(`CMS_GITHUB_BRANCH must be a branch name, got "${branch}".`)
  if (authUrl && !/^https:\/\/[^\s/]+/.test(authUrl)) problems.push(`CMS_AUTH_URL must be an https:// address, got "${authUrl}".`)
  return { ok: problems.length === 0, problems, settings: { repo, branch, authUrl, siteUrl } }
}

/**
 * Uploaded files the site's code uses directly (for example the Oracle logo in src/data/company.js).
 * The dashboard never deletes these when it tidies up pictures nothing else uses.
 */
export function uploadsUsedByCode(dir = join(ROOT, 'src')) {
  const found = new Set()
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const path = join(d, name)
      if (statSync(path).isDirectory()) walk(path)
      else if (/\.(jsx?|mjs|css|html)$/.test(name)) for (const m of readFileSync(path, 'utf8').matchAll(/\/uploads\/[A-Za-z0-9_./-]+\.[A-Za-z0-9]+/g)) found.add(m[0])
    }
  }
  walk(dir)
  return [...found].sort()
}

/** The Vite plugin that provides `virtual:admin-settings`. */
export function adminSettingsPlugin(env) {
  const ID = 'virtual:admin-settings'
  const RESOLVED = `\0${ID}`
  return {
    name: 'gotatva-admin-settings',
    resolveId: (id) => (id === ID ? RESOLVED : null),
    load(id) {
      if (id !== RESOLVED) return null
      const { problems, settings } = adminSettings(env)
      const value = { ...settings, problems, protectedUploads: uploadsUsedByCode() }
      return `export default ${JSON.stringify(value)}`
    },
  }
}
