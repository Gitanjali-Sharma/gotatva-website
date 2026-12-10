// Small building blocks shared by the dashboard's screens.
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react'
import { useRepo, usePicture } from './store.jsx'
import SETTINGS from 'virtual:admin-settings'

/** The address of a file in the website's public folder ('/brand/a.webp'), wherever the website is served from. */
export const siteFile = (path) => `${SETTINGS.siteBase}${path.replace(/^\//, '')}`

// ---------- navigation (hash addresses, so the dashboard works on any static host) ----------

const RouteCtx = createContext(null)
let guard = null
/** While an editor has unsaved changes, leaving asks first. */
export function useLeaveGuard(dirty) {
  useEffect(() => {
    if (!dirty) return undefined
    guard = () => window.confirm('You have changes that are not saved. Leave without saving them?')
    const onUnload = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onUnload)
    return () => {
      guard = null
      window.removeEventListener('beforeunload', onUnload)
    }
  }, [dirty])
}

const current = () => (window.location.hash.replace(/^#/, '') || '/').replace(/\/+$/, '') || '/'
export function RouteProvider({ children }) {
  const [path, setPath] = useState(current)
  const last = useRef(path)
  useEffect(() => {
    const on = () => {
      const next = current()
      if (next === last.current) return
      if (guard && !guard()) {
        window.history.replaceState(null, '', `#${last.current}`)
        return
      }
      guard = null
      last.current = next
      setPath(next)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const navigate = useCallback((to, { force = false } = {}) => {
    if (force) guard = null
    window.location.hash = to
  }, [])
  return <RouteCtx.Provider value={{ path, navigate }}>{children}</RouteCtx.Provider>
}
export const useRoute = () => useContext(RouteCtx)

export function A({ to, className, children, ...rest }) {
  return (
    <a href={`#${to}`} className={className} {...rest}>
      {children}
    </a>
  )
}

// ---------- messages ----------

const ToastCtx = createContext(() => {})
export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const count = useRef(0)
  const push = useCallback((text, tone = 'ok') => {
    const id = ++count.current
    setItems((list) => [...list, { id, text, tone }].slice(-3))
    setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), tone === 'bad' ? 12000 : 6000)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((t) => (
          <p key={t.id} className={`toast toast-${t.tone}`} data-n={t.id}>
            {t.text}
          </p>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}
export const useToast = () => useContext(ToastCtx)

export function Notice({ tone = 'info', title, children, action }) {
  return (
    <div className={`notice notice-${tone}`} role={tone === 'bad' ? 'alert' : undefined}>
      <div>
        {title && <p className="notice-title">{title}</p>}
        {children && <div className="notice-text">{children}</div>}
      </div>
      {action}
    </div>
  )
}

// ---------- form fields ----------

/** A labelled field. The child gets the id and describedby through a render function. */
export function Field({ label, hint, error, warning, optional, counter, children, className = '' }) {
  const id = useId()
  const described = [hint && `${id}-hint`, error && `${id}-error`, !error && warning && `${id}-warn`].filter(Boolean).join(' ') || undefined
  return (
    <div className={`field${error ? ' has-error' : ''} ${className}`}>
      <div className="field-head">
        <label htmlFor={id}>
          {label}
          {optional && <span className="optional"> (optional)</span>}
        </label>
        {counter}
      </div>
      {hint && (
        <p className="field-hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {children({ id, 'aria-describedby': described, 'aria-invalid': error ? true : undefined })}
      {error && (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
      {!error && warning && (
        <p className="field-warn" id={`${id}-warn`}>
          {warning}
        </p>
      )}
    </div>
  )
}

export function Counter({ value, max, count = (v) => v.trim().length }) {
  const n = count(value || '')
  return <span className={`counter${n > max ? ' over' : ''}`}>{n} / {max}</span>
}

export function Toggle({ checked, onChange, label, description, disabled }) {
  const id = useId()
  return (
    <div className="toggle-row">
      <button type="button" role="switch" aria-checked={checked} aria-labelledby={`${id}-l`} aria-describedby={description ? `${id}-d` : undefined} className="switch" onClick={() => onChange(!checked)} disabled={disabled}>
        <span className="switch-knob" />
      </button>
      <div>
        <span id={`${id}-l`} className="toggle-label">
          {label}
        </span>
        {description && (
          <p id={`${id}-d`} className="toggle-desc">
            {description}
          </p>
        )}
      </div>
    </div>
  )
}

export function Button({ kind = 'quiet', busy, children, className = '', ...rest }) {
  return (
    <button type="button" className={`btn btn-${kind} ${className}`} aria-busy={busy || undefined} disabled={busy || rest.disabled} {...rest}>
      {busy && <span className="spinner" aria-hidden="true" />}
      {children}
    </button>
  )
}

// ---------- pictures ----------

/** A picture stored on the site, loaded from the repository. */
export function Thumb({ src, alt = '', className = '', fallback = null }) {
  const shown = usePicture(src)
  const { noteDims } = useRepo()
  if (!src) return fallback
  if (!shown) return <span className={`thumb thumb-loading ${className}`} aria-hidden="true" />
  return <img className={`thumb ${className}`} src={shown} alt={alt} onLoad={(e) => noteDims(src, e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)} />
}

// ---------- dialogs ----------

/** A modal dialog (the browser's own, so focus stays inside and Escape closes it). */
export function Dialog({ open, onClose, title, children, actions, wide }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className={`dialog${wide ? ' dialog-wide' : ''}`} onClose={onClose} aria-labelledby={title ? 'dialog-title' : undefined}>
      {open && (
        <form method="dialog" className="dialog-body" onSubmit={(e) => e.preventDefault()}>
          {title && (
            <h2 id="dialog-title" className="dialog-title">
              {title}
            </h2>
          )}
          {children}
          <div className="dialog-actions">{actions}</div>
        </form>
      )}
    </dialog>
  )
}

// ---------- the route an item takes: saved, then on the website ----------

/**
 * stops: [{ label, state: 'done' | 'live' | 'todo' | 'off', note }]
 * Drawn as a line of milestones, like a shipment's progress, and read out as one sentence.
 */
export function Track({ stops, compact = false }) {
  const said = stops.map((s) => `${s.label}: ${s.note || stateWords[s.state]}`).join('. ')
  return (
    <ol className={`track${compact ? ' track-compact' : ''}`} aria-label={said} title={compact ? said : undefined}>
      {stops.map((s) => (
        <li key={s.label} className={`stop stop-${s.state}`} aria-hidden="true">
          <span className="stop-dot" />
          {!compact && (
            <span className="stop-text">
              <span className="stop-label">{s.label}</span>
              <span className="stop-note">{s.note || stateWords[s.state]}</span>
            </span>
          )}
        </li>
      ))}
    </ol>
  )
}
const stateWords = { done: 'Done', live: 'Live', todo: 'Not yet', off: 'Off' }

// ---------- time ----------

export function Ago({ at }) {
  if (!at) return null
  const d = new Date(at)
  const s = (Date.now() - d.getTime()) / 1000
  const text = s < 60 ? 'just now' : s < 3600 ? `${Math.round(s / 60)} min ago` : s < 86400 ? `${Math.round(s / 3600)} h ago` : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' })
  return (
    <time dateTime={d.toISOString()} title={d.toLocaleString()}>
      {text}
    </time>
  )
}

export function PageHead({ title, lead, actions, back }) {
  return (
    <header className="page-head">
      <div>
        {back && (
          <A to={back.to} className="back">
            {back.label}
          </A>
        )}
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  )
}

export function errorText(e) {
  return e?.message || String(e)
}
