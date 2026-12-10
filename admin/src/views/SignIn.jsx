// Sign-in: a GitHub token the person creates for this one repository, or, when the site has a GitHub
// sign-in service (CMS_AUTH_URL), the "Sign in with GitHub" button. The token stays in this browser:
// for this tab only, or on this computer if the person chooses.
import { useState } from 'react'
import { KeyRound } from 'lucide-react'
import SETTINGS from 'virtual:admin-settings'
import { createGitHub } from '../lib/github.js'
import { Button, Field, Notice, errorText, siteFile } from '../ui.jsx'
import { LOGO } from '../../../src/data/company.js'

const owner = SETTINGS.repo.split('/')[0]
// GitHub fills in what it supports from these; the steps below say what to choose either way.
const NEW_TOKEN = `https://github.com/settings/personal-access-tokens/new?${new URLSearchParams({
  name: 'GoTatva website dashboard',
  description: `Lets the GoTatva website dashboard edit ${SETTINGS.repo}`,
  target_name: owner,
  expires_in: '90',
  contents: 'write',
  statuses: 'read',
})}`

async function check(token) {
  const gh = createGitHub({ token, repo: SETTINGS.repo })
  await gh.user()
  await gh.repository()
}

/** The sign-in service's popup handshake (the protocol Decap and Sveltia CMS authenticators use). */
function signInWithGitHub() {
  return new Promise((resolve, reject) => {
    const popup = window.open(`${SETTINGS.authUrl}/auth?provider=github&site_id=${encodeURIComponent(window.location.hostname)}&scope=repo`, 'gotatva-github-sign-in', 'width=640,height=760')
    if (!popup) {
      reject(new Error('The browser blocked the sign-in window. Allow pop-ups for this site, or sign in with a token.'))
      return
    }
    const origin = new URL(SETTINGS.authUrl).origin
    const done = () => {
      window.removeEventListener('message', onMessage)
      clearInterval(timer)
    }
    const onMessage = (e) => {
      if (e.origin !== origin || typeof e.data !== 'string') return
      if (e.data === 'authorizing:github') {
        popup.postMessage(e.data, e.origin)
        return
      }
      const m = e.data.match(/^authorization:github:(success|error):([\s\S]*)$/)
      if (!m) return
      done()
      let payload = {}
      try {
        payload = JSON.parse(m[2])
      } catch {}
      if (m[1] === 'success' && payload.token) resolve(payload.token)
      else reject(new Error(payload.message || payload.error || 'GitHub sign-in did not finish.'))
    }
    const timer = setInterval(() => {
      if (popup.closed) {
        done()
        reject(new Error('The sign-in window was closed before signing in finished.'))
      }
    }, 600)
    window.addEventListener('message', onMessage)
  })
}

export default function SignIn({ onSignedIn }) {
  const [token, setToken] = useState('')
  const [remember, setRemember] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const finish = async (t) => {
    setBusy(true)
    setError('')
    try {
      await check(t)
      onSignedIn(t, remember)
    } catch (e) {
      setError(errorText(e))
      setBusy(false)
    }
  }

  return (
    <main className="signin">
      <section className="signin-panel" aria-labelledby="signin-title">
        <img className="solo-logo" src={siteFile(LOGO.onLight)} alt="GoTatva" width={LOGO.width} height={LOGO.height} />
        <h1 id="signin-title">Manage the GoTatva website</h1>
        <p className="lead">Write blog posts, update open positions, team profiles and partner logos. Every change is saved to the website's GitHub repository and goes live with the next site build.</p>

        {error && <Notice tone="bad">{error}</Notice>}

        {SETTINGS.authUrl && (
          <>
            <Button
              kind="primary"
              className="btn-wide"
              busy={busy}
              onClick={() =>
                signInWithGitHub().then(finish, (e) => {
                  setError(errorText(e))
                })
              }
            >
              Sign in with GitHub
            </Button>
            <p className="or">or use a token</p>
          </>
        )}

        <form
          className="signin-form"
          onSubmit={(e) => {
            e.preventDefault()
            if (token.trim()) finish(token.trim())
          }}
        >
          <Field label="GitHub token" hint={`A fine-grained personal access token for ${SETTINGS.repo}. It starts with github_pat_.`}>
            {(aria) => <input {...aria} className="input" type="password" autoComplete="off" spellCheck="false" value={token} onChange={(e) => setToken(e.target.value)} />}
          </Field>
          <label className="check">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Keep me signed in on this computer
          </label>
          <Button kind={SETTINGS.authUrl ? 'quiet' : 'primary'} className="btn-wide" type="submit" busy={busy} disabled={!token.trim()}>
            <KeyRound size={16} aria-hidden="true" /> Sign in
          </Button>
        </form>
      </section>

      <section className="signin-help" aria-labelledby="token-title">
        <h2 id="token-title">Getting a token</h2>
        <ol className="steps">
          <li>
            Open{' '}
            <a href={NEW_TOKEN} target="_blank" rel="noopener">
              GitHub's page for a new fine-grained token
            </a>
            , signed in as someone who can edit the website's repository.
          </li>
          <li>
            Under <b>Resource owner</b> choose <b>{owner}</b>. Under <b>Repository access</b> choose <b>Only select repositories</b> and pick <b>{SETTINGS.repo}</b>.
          </li>
          <li>
            Under <b>Repository permissions</b> set:
            <ul>
              <li>
                <b>Contents</b>: Read and write, to save changes.
              </li>
              <li>
                <b>Commit statuses</b>: Read, if you want to see when a site build has finished.
              </li>
            </ul>
          </li>
          <li>Generate the token, copy it, and paste it here. GitHub shows it only once.</li>
        </ol>
        <p className="muted">Anyone with the token can change the website, so keep it private. When it expires, make a new one the same way.</p>
      </section>
    </main>
  )
}
