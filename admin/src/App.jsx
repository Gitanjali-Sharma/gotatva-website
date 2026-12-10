// The dashboard: setup notice, sign-in, then the workspace with its sections.
import { useCallback, useEffect, useRef, useState } from 'react'
import { BriefcaseBusiness, ExternalLink, FileText, Handshake, LayoutList, LogOut, RefreshCw, Users } from 'lucide-react'
import SETTINGS from 'virtual:admin-settings'
import { RepoProvider, useRepo } from './store.jsx'
import { RouteProvider, ToastProvider, useRoute, A, Button, Notice, errorText, siteFile } from './ui.jsx'
import SignIn from './views/SignIn.jsx'
import Overview from './views/Overview.jsx'
import { PostsList, PostEditor } from './views/Posts.jsx'
import { JobsList, JobEditor } from './views/Jobs.jsx'
import { TeamList, PersonEditor } from './views/Team.jsx'
import Partners from './views/Partners.jsx'
import { LOGO } from '../../src/data/company.js'

const KEY = 'gotatva-admin-token'
const readToken = () => {
  try {
    return sessionStorage.getItem(KEY) || localStorage.getItem(KEY) || ''
  } catch {
    return ''
  }
}
const storeToken = (token, remember) => {
  try {
    sessionStorage.removeItem(KEY)
    localStorage.removeItem(KEY)
    if (token) (remember ? localStorage : sessionStorage).setItem(KEY, token)
  } catch {}
}

export default function App() {
  const [token, setToken] = useState(readToken)
  const signOut = useCallback(() => {
    storeToken('')
    setToken('')
    window.location.hash = '/'
  }, [])

  if (SETTINGS.problems.length) return <Setup problems={SETTINGS.problems} />
  return (
    <ToastProvider>
      {token ? (
        <RouteProvider>
          <RepoProvider token={token} onSignOut={signOut}>
            <Workspace />
          </RepoProvider>
        </RouteProvider>
      ) : (
        <SignIn
          onSignedIn={(t, remember) => {
            storeToken(t, remember)
            setToken(t)
          }}
        />
      )}
    </ToastProvider>
  )
}

function Setup({ problems }) {
  return (
    <main className="solo">
      <div className="solo-card">
        <img className="solo-logo" src={siteFile(LOGO.onLight)} alt="GoTatva" width={LOGO.width} height={LOGO.height} />
        <h1>The dashboard is not connected to GitHub yet</h1>
        <p>The dashboard saves every change in the website's GitHub repository, so it needs to know which one. In the hosting service's build settings, or in a <code>.env</code> file when you run the site on your computer:</p>
        <ul className="solo-list">
          {problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <p>Then build the site again. The README's section "Website dashboard" has every step.</p>
      </div>
    </main>
  )
}

const NAV = [
  { to: '/', label: 'Overview', icon: LayoutList },
  { to: '/posts', label: 'Blog posts', icon: FileText },
  { to: '/jobs', label: 'Open positions', icon: BriefcaseBusiness },
  { to: '/team', label: 'Team', icon: Users },
  { to: '/partners', label: 'Partners', icon: Handshake },
]

function Workspace() {
  const { boot, signOut } = useRepo()
  const { path } = useRoute()
  if (boot.phase === 'loading') {
    return (
      <main className="solo" aria-busy="true">
        <div className="solo-card solo-loading">
          <span className="spinner spinner-lg" aria-hidden="true" />
          <p>Loading the website's content from GitHub…</p>
        </div>
      </main>
    )
  }
  if (boot.phase === 'error') {
    return (
      <main className="solo">
        <div className="solo-card">
          <h1>The dashboard could not open the website's content</h1>
          <Notice tone="bad">{errorText(boot.error)}</Notice>
          <div className="row-actions">
            <Button kind="primary" onClick={() => window.location.reload()}>
              <RefreshCw size={16} aria-hidden="true" /> Try again
            </Button>
            <Button onClick={signOut}>Sign out</Button>
          </div>
        </div>
      </main>
    )
  }
  const section = `/${path.split('/')[1] || ''}`
  return (
    <div className="shell">
      <a className="skip" href="#main" onClick={(e) => (e.preventDefault(), document.getElementById('main')?.focus())}>
        Skip to content
      </a>
      <aside className="rail">
        <div className="rail-brand">
          <img src={siteFile(LOGO.onDark)} alt="GoTatva" width={LOGO.width} height={LOGO.height} />
          <span>Website dashboard</span>
        </div>
        <RailNav section={section} />
        <Account />
      </aside>
      <main id="main" className="work" tabIndex={-1}>
        <Route path={path} />
      </main>
    </div>
  )
}

function RailNav({ section }) {
  const ref = useRef(null)
  // On a phone the sections are one line that scrolls sideways: keep the current one in view.
  useEffect(() => {
    const list = ref.current
    const link = list?.querySelector('[aria-current="page"]')
    if (!link || list.scrollWidth <= list.clientWidth) return
    const box = list.getBoundingClientRect()
    const at = link.getBoundingClientRect()
    if (at.left < box.left || at.right > box.right) list.scrollLeft += at.left - box.left - 16
  }, [section])
  return (
    <nav aria-label="Sections">
      <ul className="rail-nav" ref={ref}>
        {NAV.map((n) => (
          <li key={n.to}>
            <A to={n.to} className="rail-link" aria-current={section === n.to ? 'page' : undefined}>
              <n.icon size={18} aria-hidden="true" />
              {n.label}
            </A>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function Account() {
  const { boot, settings, signOut } = useRepo()
  return (
    <div className="rail-account">
      <a className="rail-site" href={settings.siteUrl} target="_blank" rel="noopener">
        View the website <ExternalLink size={14} aria-hidden="true" />
      </a>
      <div className="rail-user">
        {boot.user.avatar_url && <img src={boot.user.avatar_url} alt="" width="28" height="28" />}
        <span>
          <span className="rail-user-name">{boot.user.name || boot.user.login}</span>
          <span className="rail-user-repo">
            {settings.repo}, branch {boot.branch}
          </span>
        </span>
      </div>
      <button type="button" className="rail-signout" onClick={signOut}>
        <LogOut size={16} aria-hidden="true" /> Sign out
      </button>
    </div>
  )
}

function Route({ path }) {
  const [, section, slug] = path.split('/')
  switch (section || '') {
    case '':
      return <Overview />
    case 'posts':
      return slug ? <PostEditor key={slug} slug={slug} /> : <PostsList />
    case 'jobs':
      return slug ? <JobEditor key={slug} slug={slug} /> : <JobsList />
    case 'team':
      return slug ? <PersonEditor key={slug} slug={slug} /> : <TeamList />
    case 'partners':
      return <Partners />
    default:
      return (
        <div className="page">
          <h1>There is no page here</h1>
          <p>
            <A to="/">Go to the overview</A>
          </p>
        </div>
      )
  }
}
