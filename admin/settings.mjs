// Settings for the admin dashboard (/admin/), read at build time and handed to the dashboard as the
// module `virtual:admin-settings`. Used by vite.config.js (`npm run dev`) and admin/vite.config.mjs
// (the production build of the dashboard).
//
// The dashboard saves every change as a commit in the site's GitHub repository, so it needs to know
// which one. That comes from the host's build settings (environment variables, or a .env file when
// working locally), not from this code:
//   CMS_GITHUB_REPO    owner/name of the repository, e.g. gotatva/website. When it is not set, the
//                      repository is read from GITHUB_REPOSITORY (set in GitHub Actions builds) or from
//                      this folder's git remote "origin" when that is on GitHub (see findRepo).
//   CMS_GITHUB_BRANCH  optional, the branch the site is built from (default: the repository's default branch)
//   CMS_AUTH_URL       optional, a GitHub sign-in service, for a "Sign in with GitHub" button (see README)
// When no repository can be found the dashboard explains what to set instead of loading.
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT } from '../scripts/blog-content.mjs'
import { SITE_URL } from '../scripts/site-url.mjs'

const REPO = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/
const BRANCH = /^[A-Za-z0-9._/-]+$/

/** owner/name from the address of a GitHub repository (https or ssh), or '' for any other address. */
export function repoFromRemote(url) {
  const m = String(url || '').trim().match(/^(?:https:\/\/(?:[^@/\s]+@)?github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+?)(?:\.git)?\/?$/)
  return m ? m[1] : ''
}

/**
 * The repository the dashboard saves to: CMS_GITHUB_REPO when it is set; otherwise GITHUB_REPOSITORY,
 * which GitHub Actions sets to the repository being built; otherwise the git remote "origin" of this
 * folder when it is on GitHub, so `npm run dev` in a clone works without settings.
 * Returns { repo, from }, with repo '' when none is found.
 */
export function findRepo(env, cwd = ROOT) {
  const set = (env.CMS_GITHUB_REPO || '').trim()
  if (set) return { repo: set, from: 'CMS_GITHUB_REPO' }
  const actions = (env.GITHUB_REPOSITORY || '').trim()
  if (actions) return { repo: actions, from: 'GITHUB_REPOSITORY' }
  let remote = ''
  try {
    remote = execFileSync('git', ['remote', 'get-url', 'origin'], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  } catch {
    // not a git checkout, or no remote called origin
  }
  const repo = repoFromRemote(remote)
  return repo ? { repo, from: 'the git remote "origin"' } : { repo: '', from: '' }
}

/** Reads the dashboard settings from the environment. Returns { ok, problems, settings }. */
export function adminSettings(env, siteUrl = SITE_URL) {
  const repo = (env.CMS_GITHUB_REPO || '').trim()
  const branch = (env.CMS_GITHUB_BRANCH || '').trim()
  const authUrl = (env.CMS_AUTH_URL || '').trim().replace(/\/+$/, '')
  const problems = []
  if (!repo) problems.push('CMS_GITHUB_REPO is not set, and this folder has no GitHub remote to read it from. Set it to the GitHub repository that holds this site, as owner/name.')
  else if (!REPO.test(repo)) problems.push(`CMS_GITHUB_REPO must look like owner/name, got "${repo}".`)
  if (branch && !BRANCH.test(branch)) problems.push(`CMS_GITHUB_BRANCH must be a branch name, got "${branch}".`)
  if (authUrl && !/^https:\/\/[^\s/]+/.test(authUrl)) problems.push(`CMS_AUTH_URL must be an https:// address, got "${authUrl}".`)
  // The folder the website is served from, for addresses such as the logo: '/' or '/<folder>/'.
  const siteBase = new URL(siteUrl).pathname.replace(/\/*$/, '/')
  return { ok: problems.length === 0, problems, settings: { repo, branch, authUrl, siteUrl, siteBase } }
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
  const found = findRepo(env)
  return {
    name: 'gotatva-admin-settings',
    configResolved(config) {
      if (found.repo && found.from !== 'CMS_GITHUB_REPO') config.logger.info(`Website dashboard: saves to ${found.repo} (from ${found.from}; set CMS_GITHUB_REPO to choose another repository)`)
    },
    resolveId: (id) => (id === ID ? RESOLVED : null),
    load(id) {
      if (id !== RESOLVED) return null
      const { problems, settings } = adminSettings({ ...env, CMS_GITHUB_REPO: found.repo })
      const value = { ...settings, problems, protectedUploads: uploadsUsedByCode() }
      return `export default ${JSON.stringify(value)}`
    },
  }
}
