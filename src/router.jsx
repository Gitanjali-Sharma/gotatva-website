// A small router: every page is also a real prerendered HTML file, so links work with or without
// JavaScript and on any static host. In the browser, internal links swap pages without a reload.
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { at, sitePath } from './base.js'

const RouterContext = createContext({ path: '/', search: '', hash: '', navigate: () => {} })

const withSlash = (p) => (p.endsWith('/') ? p : `${p}/`)

function fromUrl(url) {
  const u = new URL(url, 'https://site.invalid')
  return { path: withSlash(u.pathname), search: u.search, hash: u.hash }
}

function fromWindow() {
  return { path: withSlash(sitePath(window.location.pathname)), search: window.location.search, hash: window.location.hash }
}

function scrollToTarget(hash) {
  const el = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
  if (el) el.scrollIntoView()
  else window.scrollTo(0, 0)
}

export function Router({ url, children }) {
  const [loc, setLoc] = useState(() => (url ? fromUrl(url) : fromWindow()))

  useEffect(() => {
    const onPop = () => setLoc(fromWindow())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // `to` is a site path ('/company/'), or an address that already includes the site's folder.
  const navigate = useCallback((to) => {
    const u = new URL(to, window.location.href)
    if (u.origin !== window.location.origin) {
      window.location.href = u.href
      return
    }
    const next = { path: withSlash(sitePath(u.pathname)), search: u.search, hash: u.hash }
    const samePage = next.path === withSlash(sitePath(window.location.pathname))
    const go = () => {
      window.history.pushState(null, '', at(next.path) + next.search + next.hash)
      flushSync(() => setLoc(next))
      scrollToTarget(next.hash)
      if (!samePage) document.getElementById('main')?.focus({ preventScroll: true })
    }
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!samePage && document.startViewTransition && !calm) document.startViewTransition(go)
    else go()
  }, [])

  return <RouterContext.Provider value={{ ...loc, navigate }}>{children}</RouterContext.Provider>
}

export const useRouter = () => useContext(RouterContext)

/** An anchor that navigates in place for internal links and behaves normally for everything else. */
export function Link({ to, onClick, children, ...rest }) {
  const { navigate } = useRouter()
  const internal = to.startsWith('/') && !to.startsWith('/downloads/')
  const handle = (e) => {
    onClick?.(e)
    if (e.defaultPrevented || !internal || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navigate(to)
  }
  return (
    <a href={at(to)} onClick={handle} {...rest}>
      {children}
    </a>
  )
}
