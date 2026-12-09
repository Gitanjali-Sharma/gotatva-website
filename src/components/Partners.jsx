// The partner and customer logos and partner photos from content/partners.yml, the strips that
// scroll them sideways, the Oracle partnership line, and the company's numbers from gotatva.com.
import { PARTNERS } from '../company.js'
import { IMPACT, ORACLE } from '../data/company.js'
import { Head } from './ui.jsx'

// Logos are drawn at roughly the same area, so a square mark is not dwarfed by a wide wordmark.
const LOGO_AREA = 5200
function logoHeight({ width, height }) {
  return Math.round(Math.min(56, Math.max(24, Math.sqrt(LOGO_AREA / (width / height)))))
}

export function PartnerLogos({ title = 'Our partners and customers', lead = 'Companies GoTatva works with.', level = 2 }) {
  if (!PARTNERS.length) return null
  return (
    <>
      <Head title={title} lead={lead} level={level} />
      <MovingRows
        rows={[PARTNERS]}
        label="Partner and customer logos"
        what="logos"
        secondsPerItem={4}
        render={(partner, hidden) => <LogoTile partner={partner} hidden={hidden} />}
      />
    </>
  )
}

/** One logo on its tile. In the repeated copies of a strip the link is skipped by the keyboard. */
export function LogoTile({ partner: p, hidden = false }) {
  const img = <img src={p.logo.src} alt={hidden ? '' : p.name} width={p.logo.width} height={p.logo.height} decoding="async" style={{ '--logo-h': `${logoHeight(p.logo)}px` }} />
  return <span className="logo-tile">{p.website ? <a href={p.website} tabIndex={hidden ? -1 : undefined}>{img}</a> : img}</span>
}

/** One photo in the strip, with its caption when it has one. */
export function PhotoTile({ photo: p, hidden = false }) {
  const { src, srcset, width, height } = p.image
  return (
    <figure className="photo-tile">
      <img src={src} srcSet={srcset || undefined} sizes="(min-width: 1000px) 420px, 72vw" alt={hidden ? '' : p.alt} width={width} height={height} decoding="async" />
      {p.caption && <figcaption>{p.caption}</figcaption>}
    </figure>
  )
}

// A strip needs this many items in one copy, so the copy is wider than the screen and no gap opens.
const STRIP_MIN = 8

/**
 * A row that scrolls sideways on its own, without end. The items are drawn twice and the row slides
 * by exactly one copy, then starts again, so the loop has no seam. Each item is announced once:
 * the repeats are hidden from screen readers and skipped by the keyboard. Hovering or focusing the
 * row stops it. With "reduce motion" the row stands still and wraps, showing each item once.
 */
function Strip({ items, render, label, reverse, secondsPerItem }) {
  const repeat = Math.ceil(STRIP_MIN / items.length)
  const copy = Array.from({ length: repeat }, () => items).flat()
  return (
    <div className="strip" role="group" aria-label={label} data-reverse={reverse || undefined} style={{ '--strip-s': `${copy.length * secondsPerItem}s` }}>
      <ul className="strip-track">
        {[0, 1].map((half) => copy.map((item, i) => {
          const hidden = half === 1 || i >= items.length
          return <li key={`${half}-${i}`} aria-hidden={hidden || undefined}>{render(item, hidden)}</li>
        }))}
      </ul>
    </div>
  )
}

/**
 * One or more scrolling rows (every other one runs the other way). Hovering or focusing a row
 * pauses it; visitors who prefer reduced motion see a static, wrapping list.
 */
export function MovingRows({ rows, render, label, secondsPerItem = 4, tone = 'light' }) {
  return (
    <div className={`moving moving-${tone}`}>
      {rows.map((items, i) => (
        <Strip key={i} items={items} render={render} label={rows.length > 1 ? `${label}, row ${i + 1}` : label} reverse={i % 2 === 1} secondsPerItem={secondsPerItem} />
      ))}
    </div>
  )
}

export function OraclePartner({ children }) {
  return (
    <div className="oracle-partner" data-reveal>
      <img src={ORACLE.logo.src} alt="Oracle" width={ORACLE.logo.width} height={ORACLE.logo.height} loading="lazy" decoding="async" />
      <div>
        <p>{ORACLE.partner}</p>
        {children}
      </div>
    </div>
  )
}

/** Numbers with their labels. Each holds its real value in the HTML and counts up on screen; `still` values
 *  (a year, or words such as "24x7") show as written, and a `note` qualifies the label. */
export function Impact({ items = IMPACT, tone = 'light', columns = 4 }) {
  return (
    <dl className={`impact impact-${tone} impact-cols-${columns}`}>
      {items.map((n, i) => (
        <div key={n.label} data-reveal style={{ '--i': i % columns }}>
          <dt>{n.label}{n.note && <> <span className="impact-note">{n.note}</span></>}</dt>
          <dd>
            {n.still ? n.value : <span data-count>{n.value}</span>}
            {n.plus && <><span className="impact-plus" aria-hidden="true">+</span><span className="sr-only"> or more</span></>}
          </dd>
        </div>
      ))}
    </dl>
  )
}
