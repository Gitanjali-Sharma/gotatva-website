// Shares new blog posts on the GoTatva LinkedIn company page, once each.
//
// Run by .github/workflows/linkedin.yml after a post is published, or by hand:
//   node scripts/linkedin-publish.mjs              share every new post
//   node scripts/linkedin-publish.mjs --dry-run    show what would be shared; nothing is sent to LinkedIn
//   node scripts/linkedin-publish.mjs --mark-existing
//                                                  record every current post as already handled, without
//                                                  sharing, when switching this on for a blog that has posts
//
// Every setting comes from the environment. A missing or malformed one stops the run before anything
// is sent, with the setting named; nothing has a made-up default.
//
// What it does for each post that is published, has "Share on LinkedIn" on, and is not yet in
// content/linkedin-shared.json:
//   1. waits until the post's page is live on SITE_URL (the host may still be deploying)
//   2. uploads the cover image to LinkedIn, if the post has one, for the link preview
//   3. creates an article post authored by the organization, linking to the page
//   4. records the LinkedIn post id in content/linkedin-shared.json straight away, so it is never posted twice
//
// LinkedIn API: Posts API (POST /rest/posts) and Images API (POST /rest/images?action=initializeUpload),
// Community Management API product, permission w_organization_social.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { extname, join } from 'node:path'
import { readPosts, ROOT } from './blog-content.mjs'

export const LEDGER_FILE = join(ROOT, 'content', 'linkedin-shared.json')
const API = 'https://api.linkedin.com/rest'
const TOKEN_URL = 'https://www.linkedin.com/oauth/v2/accessToken'
const COMMENTARY_LIMIT = 3000
const IMAGE_TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif' }
// How often to look again while waiting for the site or for LinkedIn to finish processing an image.
const LIVE_POLL_MS = 15_000
const IMAGE_POLL_MS = 3_000
const IMAGE_WAIT_MS = 120_000

export class ConfigError extends Error {
  constructor(problems) {
    super(`LinkedIn sharing is not set up correctly:\n  - ${problems.join('\n  - ')}`)
    this.name = 'ConfigError'
    this.problems = problems
  }
}

/** Reads and checks every setting. Credentials are only required when posts will really be sent. */
export function readConfig(env, { needCredentials = true } = {}) {
  const problems = []
  const get = (k) => (env[k] ?? '').trim()

  const siteUrl = get('SITE_URL').replace(/\/+$/, '')
  if (!siteUrl) problems.push('SITE_URL is not set: the public address of the site, e.g. https://gotatva.com')
  else if (!/^https:\/\/[^\s/]+$/.test(siteUrl)) problems.push(`SITE_URL must be an https:// address with no path, got "${siteUrl}"`)

  const org = get('LINKEDIN_ORGANIZATION_ID')
  if (!org) problems.push('LINKEDIN_ORGANIZATION_ID is not set: the number in the company page admin address, linkedin.com/company/<number>/admin/')
  else if (!/^\d+$/.test(org)) problems.push(`LINKEDIN_ORGANIZATION_ID must be digits only, got "${org}"`)

  const version = get('LINKEDIN_API_VERSION')
  if (!version) problems.push('LINKEDIN_API_VERSION is not set: an active LinkedIn Marketing API version in YYYYMM form, from LinkedIn\'s versioning page')
  else if (!/^\d{6}$/.test(version)) problems.push(`LINKEDIN_API_VERSION must be YYYYMM, e.g. 202611, got "${version}"`)

  const timeout = get('LIVE_CHECK_TIMEOUT_SECONDS')
  if (!timeout) problems.push('LIVE_CHECK_TIMEOUT_SECONDS is not set: how long to wait for a new post to appear on the site, e.g. 900')
  else if (!/^\d+$/.test(timeout) || +timeout < 1) problems.push(`LIVE_CHECK_TIMEOUT_SECONDS must be a whole number of seconds, got "${timeout}"`)

  let auth = null
  const access = get('LINKEDIN_ACCESS_TOKEN')
  const refresh = { token: get('LINKEDIN_REFRESH_TOKEN'), clientId: get('LINKEDIN_CLIENT_ID'), clientSecret: get('LINKEDIN_CLIENT_SECRET') }
  const refreshParts = Object.entries({ LINKEDIN_REFRESH_TOKEN: refresh.token, LINKEDIN_CLIENT_ID: refresh.clientId, LINKEDIN_CLIENT_SECRET: refresh.clientSecret })
  const refreshSet = refreshParts.filter(([, v]) => v)
  if (refreshSet.length === 3) auth = { kind: 'refresh', ...refresh }
  else if (refreshSet.length > 0) problems.push(`To renew the access token automatically, set all of LINKEDIN_REFRESH_TOKEN, LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET; missing: ${refreshParts.filter(([, v]) => !v).map(([k]) => k).join(', ')}`)
  else if (access) auth = { kind: 'access', token: access }
  else if (needCredentials) problems.push('No LinkedIn credentials: set LINKEDIN_ACCESS_TOKEN, or LINKEDIN_REFRESH_TOKEN with LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET (as GitHub Actions secrets)')

  if (problems.length) throw new ConfigError(problems)
  return { siteUrl, author: `urn:li:organization:${org}`, version, liveTimeoutMs: +timeout * 1000, auth }
}

/** LinkedIn's "little text" format: these characters must be escaped, or text after them is cut or rejected. */
export const escapeLittleText = (s) => s.replace(/[\\|{}@[\]()<>#*_~]/g, (c) => `\\${c}`)

export function readLedger(file = LEDGER_FILE) {
  if (!existsSync(file)) return {}
  let data
  try {
    data = JSON.parse(readFileSync(file, 'utf8'))
  } catch (e) {
    throw new Error(`${file} is not valid JSON (${e.message}). Fix or restore it from Git history before sharing again, or posts may be shared twice.`)
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error(`${file} must hold an object keyed by post file name`)
  return data
}

export function writeLedger(ledger, file = LEDGER_FILE) {
  const sorted = Object.fromEntries(Object.keys(ledger).sort().map((k) => [k, ledger[k]]))
  writeFileSync(file, `${JSON.stringify(sorted, null, 2)}\n`)
}

/** Posts to share now: published, sharing on, not recorded yet. Oldest first, so LinkedIn shows them in order. */
export const postsToShare = (posts, ledger) => posts.filter((p) => p.linkedin.share && !ledger[p.slug]).sort((a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug))

function hint(status, text) {
  if (status === 401) return 'The access token is missing, wrong or expired (they last 60 days). Create a new one and update the LINKEDIN_ACCESS_TOKEN secret, or set up the refresh token.'
  if (status === 403) return 'LinkedIn refused: the token needs the w_organization_social permission (Community Management API), and the person who created it must be an admin, content admin or curator of the company page.'
  if (status === 426 || /version/i.test(text)) return 'LINKEDIN_API_VERSION may no longer be active. Set it to a current version from LinkedIn\'s versioning page.'
  if (status === 422) return 'LinkedIn did not accept the post content. Check the title, summary and LinkedIn text of this post.'
  if (status === 429) return 'LinkedIn rate limit reached. Run the workflow again later.'
  return ''
}

async function linkedInError(res, what) {
  const text = await res.text().catch(() => '')
  let message = text
  try {
    message = JSON.parse(text).message || text
  } catch {}
  const h = hint(res.status, message)
  return new Error(`${what} failed: HTTP ${res.status}${message ? ` - ${message.slice(0, 400)}` : ''}${h ? `\n    ${h}` : ''}`)
}

export function createClient({ config, fetch, sleep, log }) {
  let token = config.auth?.kind === 'access' ? config.auth.token : null
  const headers = (extra = {}) => ({
    Authorization: `Bearer ${token}`,
    'LinkedIn-Version': config.version,
    'X-Restli-Protocol-Version': '2.0.0',
    ...extra,
  })

  return {
    /** With a refresh token, gets a fresh access token for this run. */
    async authenticate() {
      if (config.auth.kind !== 'refresh') return
      const res = await fetch(TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: config.auth.token, client_id: config.auth.clientId, client_secret: config.auth.clientSecret }),
      })
      if (!res.ok) throw await linkedInError(res, 'Renewing the LinkedIn access token')
      const data = await res.json()
      if (!data.access_token) throw new Error('Renewing the LinkedIn access token returned no access_token')
      token = data.access_token
      log('Got a fresh LinkedIn access token from the refresh token.')
    },

    /** Uploads an image file and waits until LinkedIn can use it. Returns its urn:li:image id. */
    async uploadImage(file) {
      const init = await fetch(`${API}/images?action=initializeUpload`, {
        method: 'POST',
        headers: headers({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ initializeUploadRequest: { owner: config.author } }),
      })
      if (!init.ok) throw await linkedInError(init, 'Starting the cover image upload')
      const { value } = await init.json()
      if (!value?.uploadUrl || !value?.image) throw new Error('LinkedIn did not return an upload address for the cover image')
      // The raw file bytes, as LinkedIn's examples send them (curl --upload-file).
      const put = await fetch(value.uploadUrl, { method: 'PUT', headers: { Authorization: `Bearer ${token}` }, body: readFileSync(file) })
      if (!put.ok) throw await linkedInError(put, 'Uploading the cover image')
      for (let waited = 0; ; waited += IMAGE_POLL_MS) {
        const res = await fetch(`${API}/images/${encodeURIComponent(value.image)}`, { headers: headers() })
        if (!res.ok) throw await linkedInError(res, 'Checking the cover image')
        const { status } = await res.json()
        if (status === 'AVAILABLE') return value.image
        if (status === 'PROCESSING_FAILED') throw new Error('LinkedIn could not process the cover image. Try a different JPG or PNG.')
        if (waited >= IMAGE_WAIT_MS) throw new Error(`LinkedIn was still processing the cover image after ${IMAGE_WAIT_MS / 1000} seconds (status ${status}). Run the workflow again.`)
        await sleep(IMAGE_POLL_MS)
      }
    },

    /** Creates the post. Returns LinkedIn's id for it, e.g. urn:li:share:7000000000000000000. */
    async createPost(body) {
      const res = await fetch(`${API}/posts`, { method: 'POST', headers: headers({ 'Content-Type': 'application/json' }), body: JSON.stringify(body) })
      if (res.status !== 201) throw await linkedInError(res, 'Creating the LinkedIn post')
      const id = res.headers.get('x-restli-id')
      if (!id) throw new Error('LinkedIn created the post but did not return its id (x-restli-id header)')
      return id
    },
  }
}

/** The Posts API request body for an article post by the organization. */
export function postBody(post, { config, thumbnail }) {
  const commentary = escapeLittleText(post.linkedin.text || post.summary)
  if (commentary.length > COMMENTARY_LIMIT) throw new Error(`The LinkedIn text is ${commentary.length} characters after escaping; LinkedIn allows ${COMMENTARY_LIMIT}. Shorten it.`)
  return {
    author: config.author,
    commentary,
    visibility: 'PUBLIC',
    distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
    content: {
      article: {
        source: `${config.siteUrl}${post.path}`,
        title: post.title,
        description: post.summary,
        ...(thumbnail ? { thumbnail } : {}),
      },
    },
    lifecycleState: 'PUBLISHED',
    isReshareDisabledByAuthor: false,
  }
}

/** Waits until the post's own prerendered page is served (not a 404 page or a cached old version). */
export async function waitUntilLive(post, { config, fetch, sleep, log, now }) {
  const url = `${config.siteUrl}${post.path}`
  const marker = `data-path="${post.path}"`
  const deadline = now() + config.liveTimeoutMs
  for (let attempt = 1; ; attempt++) {
    let state
    try {
      const res = await fetch(`${url}?live-check=${now()}`, { headers: { 'Cache-Control': 'no-cache' }, redirect: 'follow' })
      const html = res.ok ? await res.text() : ''
      if (res.ok && html.includes(marker)) return url
      state = `HTTP ${res.status}${res.ok ? ', page is not this post yet' : ''}`
    } catch (e) {
      state = e.message
    }
    if (now() >= deadline) throw new Error(`${url} was not live after ${config.liveTimeoutMs / 1000} seconds (${state}). Check the host's deploy, then run the workflow again; nothing was posted for this post.`)
    if (attempt === 1) log(`  waiting for ${url} to go live (${state})`)
    await sleep(LIVE_POLL_MS)
  }
}

/**
 * The whole run. Returns { shared, failed, skipped }. Dependencies are passed in so tests can use a
 * fake LinkedIn and a fake site.
 */
export async function run({ env, mode = 'share', fetch = globalThis.fetch, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), now = Date.now, log = console.log, blogDir, ledgerFile = LEDGER_FILE }) {
  const config = readConfig(env, { needCredentials: mode === 'share' })
  const posts = readPosts(blogDir ? { dir: blogDir } : {})
  const ledger = readLedger(ledgerFile)
  const result = { shared: [], failed: [], skipped: [] }

  if (mode === 'mark-existing') {
    for (const p of posts.filter((p) => !ledger[p.slug])) {
      ledger[p.slug] = { status: 'skipped', reason: 'published before LinkedIn sharing was switched on', at: new Date(now()).toISOString() }
      result.skipped.push(p.slug)
    }
    writeLedger(ledger, ledgerFile)
    log(result.skipped.length ? `Recorded ${result.skipped.length} existing post(s) as handled; they will not be shared: ${result.skipped.join(', ')}` : 'Every post is already recorded.')
    return result
  }

  const due = postsToShare(posts, ledger)
  const off = posts.filter((p) => !p.linkedin.share && !ledger[p.slug]).map((p) => p.slug)
  if (off.length) log(`Not shared, "Share on LinkedIn" is off: ${off.join(', ')}`)
  if (!due.length) {
    log('No new posts to share on LinkedIn.')
    return result
  }
  log(`${due.length} post(s) to share on LinkedIn: ${due.map((p) => p.slug).join(', ')}`)

  // Check the cover images first, so a wrong file stops the run before anything is posted.
  for (const p of due) {
    if (p.cover && !IMAGE_TYPES[extname(p.cover.file).toLowerCase()]) {
      throw new Error(`${p.slug}: the cover image ${p.cover.src} must be JPG, PNG or GIF for LinkedIn. Upload one of those, or turn "Share on LinkedIn" off for this post.`)
    }
  }

  const client = mode === 'share' ? createClient({ config, fetch, sleep, log }) : null
  if (client) await client.authenticate()

  for (const p of due) {
    log(`- ${p.slug}`)
    try {
      const url = await waitUntilLive(p, { config, fetch, sleep, log, now })
      log(`  live at ${url}`)
      if (mode === 'dry-run') {
        log(`  would post:\n${JSON.stringify(postBody(p, { config, thumbnail: p.cover ? '(cover image uploaded at run time)' : undefined }), null, 2).replace(/^/gm, '    ')}`)
        continue
      }
      const thumbnail = p.cover ? await client.uploadImage(p.cover.file) : undefined
      const id = await client.createPost(postBody(p, { config, thumbnail }))
      ledger[p.slug] = { status: 'shared', post: id, url, at: new Date(now()).toISOString() }
      writeLedger(ledger, ledgerFile)
      result.shared.push(p.slug)
      log(`  shared on LinkedIn: ${id}`)
    } catch (e) {
      result.failed.push(p.slug)
      log(`  NOT shared: ${e.message}`)
      // A page that is not live means the deploy is not finished; later posts will not be live either.
      if (/was not live/.test(e.message)) break
    }
  }
  return result
}
