// Tests for the LinkedIn publisher against a fake LinkedIn API and a fake site. Run: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { run, readConfig, escapeLittleText, ConfigError } from './linkedin.mjs'

const ENV = {
  SITE_URL: 'https://site.test',
  LINKEDIN_ORGANIZATION_ID: '12345',
  LINKEDIN_API_VERSION: '202611',
  LIVE_CHECK_TIMEOUT_SECONDS: '60',
  LINKEDIN_ACCESS_TOKEN: 'token-a',
}

const post = (slug, fields) => `---\n${Object.entries(fields).map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : JSON.stringify(v)}`).join('\n')}\n---\nBody text for ${slug}.\n`

/** A temporary blog with the given posts, and an empty ledger path. */
function blog(posts) {
  const dir = mkdtempSync(join(tmpdir(), 'blog-'))
  const content = join(dir, 'content')
  mkdirSync(content)
  for (const [slug, fields] of Object.entries(posts)) writeFileSync(join(content, `${slug}.md`), post(slug, fields))
  return { blogDir: content, ledgerFile: join(dir, 'linkedin-shared.json') }
}

const POSTS = {
  'newer-post': { title: 'Newer post (with brackets)', summary: 'Summary of the newer post.', date: '2026-12-02', cover: '/og-image.png', cover_alt: 'Site preview image', linkedin: { text: 'Read about #EDI (204) and @mentions' } },
  'older-post': { title: 'Older post', summary: 'Summary of the older post.', date: '2026-11-20' },
  'quiet-post': { title: 'Not for LinkedIn', summary: 'This one stays off LinkedIn.', date: '2026-11-25', linkedin: { share: false } },
}

/** A fake world: the site goes live after `liveAfter` checks; LinkedIn answers like the Posts and Images APIs. */
function world({ liveAfter = 1, failPost = null, tokenResponse = null } = {}) {
  const calls = []
  let checks = {}
  let n = 0
  let imageChecks = 0
  let clock = 0
  const res = (status, body, headers = {}) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers })
  const fetch = async (url, opts = {}) => {
    const u = String(url)
    calls.push({ url: u, method: opts.method || 'GET', headers: opts.headers || {}, body: opts.body })
    if (u.startsWith('https://site.test/')) {
      const path = new URL(u).pathname
      checks[path] = (checks[path] || 0) + 1
      if (checks[path] <= liveAfter - 1) return res(404, 'not found')
      return res(200, `<div id="root" data-path="${path}"></div>`)
    }
    if (u === 'https://www.linkedin.com/oauth/v2/accessToken') return tokenResponse ? tokenResponse() : res(200, { access_token: 'fresh-token', expires_in: 5184000 })
    if (u === 'https://api.linkedin.com/rest/images?action=initializeUpload') return res(200, { value: { uploadUrl: 'https://upload.test/put/1', image: 'urn:li:image:C4E1' } })
    if (u === 'https://upload.test/put/1') return res(201, '')
    if (u.startsWith('https://api.linkedin.com/rest/images/')) return res(200, { status: ++imageChecks < 2 ? 'PROCESSING' : 'AVAILABLE' })
    if (u === 'https://api.linkedin.com/rest/posts') {
      const body = JSON.parse(opts.body)
      if (failPost && body.content.article.title === failPost.title) return res(failPost.status, { message: failPost.message })
      return res(201, '', { 'x-restli-id': `urn:li:share:${++n}` })
    }
    throw new Error(`unexpected request ${u}`)
  }
  return { fetch, calls, sleep: async (ms) => { clock += ms }, now: () => clock, log: () => {} }
}

test('every missing setting is named at once, and nothing has a default', () => {
  assert.throws(() => readConfig({}), (e) => e instanceof ConfigError && e.problems.length === 5)
  const e = (() => { try { readConfig({ ...ENV, LINKEDIN_ACCESS_TOKEN: '', LINKEDIN_REFRESH_TOKEN: 'r' }) } catch (x) { return x } })()
  assert.match(e.message, /missing: LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET/)
  assert.throws(() => readConfig({ ...ENV, SITE_URL: 'http://site.test/blog' }), /https:\/\/ address with no path/)
  assert.throws(() => readConfig({ ...ENV, LINKEDIN_ORGANIZATION_ID: 'urn:li:organization:1' }), /digits only/)
  assert.throws(() => readConfig({ ...ENV, LINKEDIN_API_VERSION: '2026-11' }), /YYYYMM/)
  assert.doesNotThrow(() => readConfig({ ...ENV, LINKEDIN_ACCESS_TOKEN: '' }, { needCredentials: false }))
})

test('little text escaping', () => {
  assert.equal(escapeLittleText('EDI (204) #tag @me a_b *x* ~y~ [z] {w} <v> |u| \\t'), 'EDI \\(204\\) \\#tag \\@me a\\_b \\*x\\* \\~y\\~ \\[z\\] \\{w\\} \\<v\\> \\|u\\| \\\\t')
})

test('shares new posts once, oldest first, as the organization, with the cover as thumbnail', async () => {
  const b = blog(POSTS)
  const w = world({ liveAfter: 2 })
  const r = await run({ env: ENV, ...w, ...b })
  assert.deepEqual(r.shared, ['older-post', 'newer-post'])

  const posts = w.calls.filter((c) => c.url === 'https://api.linkedin.com/rest/posts')
  assert.equal(posts.length, 2)
  for (const c of posts) {
    assert.equal(c.headers.Authorization, 'Bearer token-a')
    assert.equal(c.headers['LinkedIn-Version'], '202611')
    assert.equal(c.headers['X-Restli-Protocol-Version'], '2.0.0')
  }
  const older = JSON.parse(posts[0].body)
  assert.equal(older.author, 'urn:li:organization:12345')
  assert.equal(older.commentary, 'Summary of the older post.')
  assert.deepEqual(older.content.article, { source: 'https://site.test/blog/older-post/', title: 'Older post', description: 'Summary of the older post.' })
  assert.equal(older.visibility, 'PUBLIC')
  assert.equal(older.lifecycleState, 'PUBLISHED')
  const newer = JSON.parse(posts[1].body)
  assert.equal(newer.commentary, 'Read about \\#EDI \\(204\\) and \\@mentions')
  assert.equal(newer.content.article.thumbnail, 'urn:li:image:C4E1')
  assert.equal(newer.content.article.title, 'Newer post (with brackets)', 'the article title is plain text, not little text')
  const put = w.calls.find((c) => c.url === 'https://upload.test/put/1')
  assert.equal(put.method, 'PUT')
  assert.ok(put.body.length > 1000, 'the image bytes are uploaded')

  const ledger = JSON.parse(readFileSync(b.ledgerFile, 'utf8'))
  assert.equal(ledger['older-post'].post, 'urn:li:share:1')
  assert.equal(ledger['newer-post'].post, 'urn:li:share:2')
  assert.equal(ledger['quiet-post'], undefined, 'a post with sharing off is not recorded, so turning sharing on later still shares it')

  const again = world()
  const r2 = await run({ env: ENV, ...again, ...b })
  assert.deepEqual(r2.shared, [])
  assert.equal(again.calls.length, 0, 'a second run sends nothing')
})

test('waits for the deploy, and stops without posting when the page never goes live', async () => {
  const b = blog({ 'older-post': POSTS['older-post'] })
  const w = world({ liveAfter: 1000 })
  const r = await run({ env: ENV, ...w, ...b })
  assert.deepEqual(r.failed, ['older-post'])
  assert.equal(w.calls.filter((c) => c.url.includes('linkedin.com/rest/posts')).length, 0)
  assert.equal(existsSync(b.ledgerFile), false)
})

test('a LinkedIn error leaves that post unrecorded and keeps those already shared', async () => {
  const b = blog(POSTS)
  const w = world({ failPost: { title: 'Newer post (with brackets)', status: 401, message: 'Invalid access token' } })
  const r = await run({ env: ENV, ...w, ...b })
  assert.deepEqual(r.shared, ['older-post'])
  assert.deepEqual(r.failed, ['newer-post'])
  const ledger = JSON.parse(readFileSync(b.ledgerFile, 'utf8'))
  assert.ok(ledger['older-post'])
  assert.equal(ledger['newer-post'], undefined)
})

test('a refresh token is exchanged for a fresh access token first', async () => {
  const b = blog({ 'older-post': POSTS['older-post'] })
  const w = world()
  const env = { ...ENV, LINKEDIN_ACCESS_TOKEN: '', LINKEDIN_REFRESH_TOKEN: 'refresh-r', LINKEDIN_CLIENT_ID: 'client-c', LINKEDIN_CLIENT_SECRET: 'secret-s' }
  await run({ env, ...w, ...b })
  const tokenCall = w.calls.find((c) => c.url.includes('oauth/v2/accessToken'))
  assert.equal(tokenCall.method, 'POST')
  assert.equal(tokenCall.body.get('grant_type'), 'refresh_token')
  assert.equal(tokenCall.body.get('refresh_token'), 'refresh-r')
  assert.equal(w.calls.find((c) => c.url.endsWith('/rest/posts')).headers.Authorization, 'Bearer fresh-token')
})

test('dry run checks the site but sends nothing to LinkedIn and records nothing', async () => {
  const b = blog(POSTS)
  const w = world()
  await run({ env: { ...ENV, LINKEDIN_ACCESS_TOKEN: '' }, mode: 'dry-run', ...w, ...b })
  assert.equal(w.calls.filter((c) => c.url.includes('linkedin.com')).length, 0)
  assert.ok(w.calls.some((c) => c.url.startsWith('https://site.test/blog/')))
  assert.equal(existsSync(b.ledgerFile), false)
})

test('mark-existing records current posts without sharing them', async () => {
  const b = blog(POSTS)
  const w = world()
  const r = await run({ env: { ...ENV, LINKEDIN_ACCESS_TOKEN: '' }, mode: 'mark-existing', ...w, ...b })
  assert.equal(r.skipped.length, 3)
  assert.equal(w.calls.length, 0)
  const r2 = await run({ env: ENV, ...world(), ...b })
  assert.deepEqual(r2.shared, [])
})

test('a cover LinkedIn cannot take stops the run before anything is posted', async () => {
  const b = blog({ 'webp-post': { ...POSTS['older-post'], cover: '/brand/gotatva-on-dark.webp', cover_alt: 'Logo' } })
  const w = world()
  await assert.rejects(run({ env: ENV, ...w, ...b }), /must be JPG, PNG or GIF/)
  assert.equal(w.calls.length, 0)
})

test('a broken ledger stops the run instead of risking duplicates', async () => {
  const b = blog(POSTS)
  writeFileSync(b.ledgerFile, '{ not json')
  await assert.rejects(run({ env: ENV, ...world(), ...b }), /not valid JSON/)
})
