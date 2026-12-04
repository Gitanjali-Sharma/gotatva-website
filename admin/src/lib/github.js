// The dashboard talks to GitHub's REST API straight from the browser, with the token the person
// signed in with. Every save is one commit on the site's branch, made with the Git Data API (blobs,
// a tree, a commit, then moving the branch), so a change of several files lands all at once or not
// at all. The host builds the site from that branch, so a save goes live with the next deploy.
// No browser-only APIs: the tests run this in Node against a fake GitHub.

const API = 'https://api.github.com'

export class GitHubError extends Error {
  constructor(message, { status = 0, detail = '' } = {}) {
    super(message)
    this.name = 'GitHubError'
    this.status = status
    this.detail = detail
  }
}

/** Someone else changed the same files since the dashboard loaded them. */
export class ConflictError extends GitHubError {
  constructor(paths) {
    super(`Someone else changed ${paths.length === 1 ? paths[0] : `${paths.length} of these files`} while you were editing. Reload to get the latest version, then make your change again.`, { status: 409 })
    this.name = 'ConflictError'
    this.paths = paths
  }
}

export function toBase64(bytes) {
  let out = ''
  for (let i = 0; i < bytes.length; i += 0x8000) out += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(out)
}
export function fromBase64(text) {
  const bin = atob(text.replace(/\s/g, ''))
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return bytes
}

const refPath = (branch) => `heads/${branch.split('/').map(encodeURIComponent).join('/')}`

async function describe(res, { need, what }) {
  let message = ''
  try {
    message = (await res.json()).message || ''
  } catch {}
  const status = res.status
  if (status === 401) return new GitHubError('GitHub did not accept the token. It may be mistyped, expired or revoked. Sign in again with a new token.', { status, detail: message })
  if (status === 403 && res.headers.get('x-ratelimit-remaining') === '0') {
    const reset = Number(res.headers.get('x-ratelimit-reset')) * 1000
    const at = reset ? new Date(reset).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'an hour'
    return new GitHubError(`GitHub's hourly limit of requests is used up. Try again after ${at}.`, { status, detail: message })
  }
  if (status === 403 || (status === 404 && need && /resource not accessible/i.test(message))) {
    return new GitHubError(`The token is not allowed to ${what}.${need ? ` On GitHub, give the token the permission "${need}" for this repository.` : ''}`, { status, detail: message })
  }
  if (status === 404) return new GitHubError(`GitHub could not find what the dashboard asked for while trying to ${what}.`, { status, detail: message })
  return new GitHubError(`GitHub could not ${what} (HTTP ${status}${message ? `: ${message}` : ''}).`, { status, detail: message })
}

/**
 * @param {object} o
 * @param {string} o.token  a GitHub token (fine-grained personal access token, or one from the sign-in service)
 * @param {string} o.repo   owner/name
 * @param {Function} [o.fetch]
 */
export function createGitHub({ token, repo, fetch = (...a) => globalThis.fetch(...a) }) {
  const R = `/repos/${repo}`

  async function call(method, path, { body, need, what, accept, raw, ok404 } = {}) {
    let res
    try {
      res = await fetch(API + path, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: accept || 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        cache: 'no-store',
      })
    } catch {
      throw new GitHubError('Could not reach GitHub. Check the internet connection, then try again.')
    }
    if (ok404 && res.status === 404) return null
    if (!res.ok) throw await describe(res, { need, what: what || 'do this' })
    if (res.status === 204) return null
    return raw ? new Uint8Array(await res.arrayBuffer()) : res.json()
  }

  const gh = {
    repo,
    call,
    user: () => call('GET', '/user', { what: 'read your GitHub account' }),

    async repository() {
      const data = await call('GET', R, { what: `open ${repo}`, ok404: true })
      if (!data) throw new GitHubError(`GitHub cannot find ${repo}, or this token cannot see it. When you create the token, choose this repository under "Repository access".`, { status: 404 })
      return data
    },

    async head(branch) {
      const data = await call('GET', `${R}/git/ref/${refPath(branch)}`, { what: `read the ${branch} branch`, need: 'Contents: Read', ok404: true })
      if (!data) throw new GitHubError(`The branch "${branch}" does not exist in ${repo}. Check CMS_GITHUB_BRANCH in the build settings.`, { status: 404 })
      return data.object.sha
    },

    commitInfo: (sha) => call('GET', `${R}/git/commits/${sha}`, { what: 'read the latest version', need: 'Contents: Read' }),

    async tree(sha) {
      const data = await call('GET', `${R}/git/trees/${sha}?recursive=1`, { what: 'list the files', need: 'Contents: Read' })
      if (data.truncated) throw new GitHubError('The repository has too many files for GitHub to list at once.')
      return data.tree
    },

    async blobBytes(sha) {
      const data = await call('GET', `${R}/git/blobs/${sha}`, { what: 'read a file', need: 'Contents: Read' })
      return fromBase64(data.content)
    },
    async blobText(sha) {
      return new TextDecoder().decode(await gh.blobBytes(sha))
    },

    /**
     * One commit with every change. changes: [{ path, text } | { path, bytes } | { path, remove: true }],
     * each with `expect`: the file's sha when the editing started, or null for a file that must not exist
     * yet. `snapshot` is what the dashboard last loaded ({ head, tree, files }). If the branch moved since,
     * the commit goes on top of the newer version, unless one of these files changed (ConflictError).
     * Returns the new commit's sha.
     */
    async commit({ branch, snapshot, message, changes }) {
      const blobs = new Map()
      for (let attempt = 1; ; attempt++) {
        const head = await gh.head(branch)
        let baseTree = snapshot.tree
        let current = snapshot.files
        if (head !== snapshot.head) {
          baseTree = (await gh.commitInfo(head)).tree.sha
          current = new Map((await gh.tree(baseTree)).filter((e) => e.type === 'blob').map((e) => [e.path, { sha: e.sha }]))
        }
        const conflicts = changes.filter((c) => c.expect !== undefined && c.expect !== (current.get(c.path)?.sha ?? null)).map((c) => c.path)
        if (conflicts.length) throw new ConflictError(conflicts)
        const entries = []
        for (const c of changes) {
          if (c.remove) {
            if (current.has(c.path)) entries.push({ path: c.path, mode: '100644', type: 'blob', sha: null })
          } else if (c.bytes) {
            if (!blobs.has(c.path)) blobs.set(c.path, (await call('POST', `${R}/git/blobs`, { body: { content: toBase64(c.bytes), encoding: 'base64' }, what: 'upload a picture', need: 'Contents: Read and write' })).sha)
            entries.push({ path: c.path, mode: '100644', type: 'blob', sha: blobs.get(c.path) })
          } else {
            entries.push({ path: c.path, mode: '100644', type: 'blob', content: c.text })
          }
        }
        if (!entries.length) return head
        const tree = await call('POST', `${R}/git/trees`, { body: { base_tree: baseTree, tree: entries }, what: 'save the change', need: 'Contents: Read and write' })
        const commit = await call('POST', `${R}/git/commits`, { body: { message, tree: tree.sha, parents: [head] }, what: 'save the change', need: 'Contents: Read and write' })
        try {
          await call('PATCH', `${R}/git/refs/${refPath(branch)}`, { body: { sha: commit.sha }, what: 'save the change', need: 'Contents: Read and write' })
          return commit.sha
        } catch (e) {
          // Someone saved at the same moment: try again on top of their change.
          if (e.status === 422 && attempt < 3) continue
          throw e
        }
      }
    },

    recentCommits: (branch, count = 8) => call('GET', `${R}/commits?sha=${encodeURIComponent(branch)}&per_page=${count}`, { what: 'read the recent changes', need: 'Contents: Read' }),

    /** The build status the host reports for a commit, or null if it reports none (or the token cannot read it). */
    async buildStatus(sha) {
      try {
        const s = await call('GET', `${R}/commits/${sha}/status`, { what: 'read the build status' })
        return s.total_count ? s : null
      } catch {
        return null
      }
    },
  }
  return gh
}

/** Runs `work` over items, at most `limit` at a time. */
export async function pool(items, limit, work) {
  const out = new Array(items.length)
  let next = 0
  const lane = async () => {
    while (next < items.length) {
      const i = next++
      out[i] = await work(items[i], i)
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, lane))
  return out
}

/**
 * Loads what the dashboard needs: the branch's latest commit, the list of files, and the text of every
 * content file. Files that did not change since `previous` are reused, not downloaded again.
 */
export async function loadSnapshot(gh, branch, isContentText, previous) {
  const head = await gh.head(branch)
  if (previous && previous.head === head) return previous
  const tree = (await gh.commitInfo(head)).tree.sha
  const files = new Map((await gh.tree(tree)).filter((e) => e.type === 'blob').map((e) => [e.path, { sha: e.sha, size: e.size }]))
  const texts = new Map()
  const wanted = [...files.keys()].filter(isContentText)
  await pool(wanted, 8, async (path) => {
    const old = previous?.files.get(path)
    if (old && old.sha === files.get(path).sha && previous.texts.has(path)) texts.set(path, previous.texts.get(path))
    else texts.set(path, await gh.blobText(files.get(path).sha))
  })
  return { head, tree, files, texts }
}
