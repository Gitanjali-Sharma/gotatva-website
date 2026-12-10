import { Link } from '../router.jsx'
import { at } from '../base.js'
import { ICONS } from './icons.js'
import Words from './Words.jsx'

export function Icon({ name, size = 20, ...rest }) {
  const C = ICONS[name]
  if (!C) throw new Error(`Icon "${name}" is not in src/components/icons.js; add it to scripts/gen-icons.mjs`)
  return <C size={size} strokeWidth={1.75} aria-hidden="true" focusable="false" {...rest} />
}

/** A link styled as a button. `kind` is gold, ghost (on dark) or ink (on light). An icon only where it
 *  says something the words do not: a download, or a jump further down the page. */
export function Button({ to, kind = 'gold', icon, children, download, ...rest }) {
  const cls = `btn btn-${kind}`
  const inner = (
    <>
      <span>{children}</span>
      {icon && <Icon name={icon} size={18} />}
    </>
  )
  if (download || to.startsWith('mailto:') || to.startsWith('http')) {
    return (
      <a className={cls} href={at(to)} download={download} {...rest}>
        {inner}
      </a>
    )
  }
  return (
    <Link className={cls} to={to} {...rest}>
      {inner}
    </Link>
  )
}

export function Section({ id, tone = 'light', className = '', children, label, scroll }) {
  return (
    <section id={id} className={`band band-${tone} ${className}`} aria-label={label} data-scroll={scroll}>
      <div className="wrap">{children}</div>
    </section>
  )
}

/** Section heading: the heading states the section's point; the lead adds one or two sentences. */
export function Head({ title, lead, align = 'split', level = 2, children }) {
  const H = `h${level}`
  return (
    <div className={`head head-${align}`} data-reveal>
      <H className="h2"><Words text={title} /></H>
      {(lead || children) && <div className="lead">{lead && <p>{lead}</p>}{children}</div>}
    </div>
  )
}

export function Chips({ items, tone = 'light' }) {
  return (
    <ul className={`chips chips-${tone}`}>
      {items.map((c) => (
        <li key={c}>{c}</li>
      ))}
    </ul>
  )
}

/** A text link. Links that leave the site carry an arrow pointing out of it. */
export function ArrowLink({ to, children, ...rest }) {
  const offsite = to.startsWith('http')
  const plain = offsite || to.startsWith('/downloads/') || to.startsWith('mailto:')
  const Cmp = plain ? 'a' : Link
  const props = plain ? { href: at(to) } : { to }
  return (
    <Cmp className="arrow-link" {...props} {...rest}>
      {children}
      {offsite && <Icon name="arrow-up-right" size={16} />}
    </Cmp>
  )
}

/** The dark band that opens a page: optional breadcrumb, the title, a lead and an aside on the right. */
export function PageHero({ id, crumbs, title, lead, actions, aside, className = '' }) {
  return (
    <section data-scroll="leave" className={`hero band-dark hero-page ${className}`} aria-labelledby={id}>
      <div className="wrap hero-grid">
        <div className="hero-copy">
          {crumbs && <Crumbs items={crumbs} />}
          <h1 id={id} className="h1"><Words text={title} /></h1>
          {lead && <p className="hero-lead">{lead}</p>}
          {actions && <div className="hero-actions">{actions}</div>}
        </div>
        {aside && <div className="hero-art">{aside}</div>}
      </div>
    </section>
  )
}

/** Breadcrumb trail; the last item is the current page. */
export function Crumbs({ items }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        {items.map(([label, to], i) => (
          <li key={label} aria-current={i === items.length - 1 ? 'page' : undefined}>
            {to && i < items.length - 1 ? <Link to={to}>{label}</Link> : label}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** File size for a download, from the sizes Vite reads at build time. */
export const fileSize = (file) => {
  const bytes = __FILE_SIZES__[file]
  if (!bytes) return ''
  return bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`
}
