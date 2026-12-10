// The partner and customer logos and partner photos from content/partners.yml, the strips that
// scroll them sideways, the Oracle partnership line, and the company's numbers from gotatva.com.
import { PARTNERS } from '../company.js'
import { ORACLE } from '../data/company.js'
import { IMPACT } from '../data/site.js'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Head, Icon } from './ui.jsx'
import { at, atSrcset } from '../base.js'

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
  const img = <img src={at(p.logo.src)} alt={hidden ? '' : p.name} width={p.logo.width} height={p.logo.height} decoding="async" style={{ '--logo-h': `${logoHeight(p.logo)}px` }} />
  return <span className="logo-tile">{p.website ? <a href={p.website} tabIndex={hidden ? -1 : undefined}>{img}</a> : img}</span>
}

/** One photo in the strip, with its caption when it has one. */
export function PhotoTile({ photo: p, hidden = false }) {
  const { src, srcset, width, height } = p.image
  return (
    <figure className="photo-tile">
      <img src={at(src)} srcSet={atSrcset(srcset) || undefined} sizes="(min-width: 1000px) 420px, 72vw" alt={hidden ? '' : p.alt} width={width} height={height} decoding="async" />
      {p.caption && <figcaption>{p.caption}</figcaption>}
    </figure>
  )
}

// A strip needs this many items in one copy, so the copy is wider than the screen and no gap opens.
const STRIP_MIN = 8

/**
 * A slider that moves sideways on its own, without end. The items are drawn twice and the row slides
 * by exactly one copy, then starts again, so the loop has no seam. Each item is announced once:
 * the repeats are hidden from screen readers and skipped by the keyboard. Hovering or focusing the
 * row stops it. With "reduce motion" it is still a slider, but it moves only when the visitor
 * swipes, scrolls or presses the arrows, and it shows each item once.
 */
function Strip({ items, render, label, what, reverse, secondsPerItem }) {
  const repeat = Math.ceil(STRIP_MIN / items.length)
  const copy = Array.from({ length: repeat }, () => items).flat()
  const id = useId()
  const strip = useRef(null)
  const [ends, setEnds] = useState({ start: true, end: false })
  const measure = useCallback(() => {
    const el = strip.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setEnds({ start: el.scrollLeft <= 1, end: el.scrollLeft >= max - 1 })
  }, [])
  useEffect(() => {
    const el = strip.current
    if (!el) return undefined
    measure()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    el.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    reduce.addEventListener('change', measure)
    return () => {
      el.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
      reduce.removeEventListener('change', measure)
    }
  }, [measure])
  // Arrows show only with "reduce motion" (CSS), so the jump is instant rather than animated.
  const move = (direction) => strip.current?.scrollBy({ left: strip.current.clientWidth * 0.8 * direction, behavior: 'instant' })
  return (
    <div className="strip-slider">
      <div className="strip-controls" hidden={ends.start && ends.end ? true : undefined}>
        <button type="button" className="slider-button" onClick={() => move(-1)} disabled={ends.start} aria-controls={id} aria-label={`Show previous ${what}`}>
          <Icon name="arrow-left" size={18} />
        </button>
        <button type="button" className="slider-button" onClick={() => move(1)} disabled={ends.end} aria-controls={id} aria-label={`Show next ${what}`}>
          <Icon name="arrow-right" size={18} />
        </button>
      </div>
      <div ref={strip} id={id} className="strip" role="group" aria-label={label} data-reverse={reverse || undefined} style={{ '--strip-s': `${copy.length * secondsPerItem}s` }}>
        <ul className="strip-track">
          {[0, 1].map((half) => copy.map((item, i) => {
            const hidden = half === 1 || i >= items.length
            return <li key={`${half}-${i}`} aria-hidden={hidden || undefined}>{render(item, hidden)}</li>
          }))}
        </ul>
      </div>
    </div>
  )
}

/**
 * One or more sliders (every other one runs the other way). Hovering or focusing a row pauses it;
 * visitors who prefer reduced motion move each row themselves. `what` names the items for the
 * arrow buttons ("Show next logos").
 */
export function MovingRows({ rows, render, label, what, secondsPerItem = 4, tone = 'light' }) {
  if (!what) throw new Error(`MovingRows "${label}" needs \`what\`, the name of its items for the arrow buttons`)
  return (
    <div className={`moving moving-${tone}`}>
      {rows.map((items, i) => (
        <Strip key={i} items={items} render={render} label={rows.length > 1 ? `${label}, row ${i + 1}` : label} what={what} reverse={i % 2 === 1} secondsPerItem={secondsPerItem} />
      ))}
    </div>
  )
}

export function OraclePartner({ children }) {
  return (
    <div className="oracle-partner" data-reveal>
      <img src={at(ORACLE.logo.src)} alt="Oracle" width={ORACLE.logo.width} height={ORACLE.logo.height} loading="lazy" decoding="async" />
      <div>
        <p>{ORACLE.partner}</p>
        {children}
      </div>
    </div>
  )
}

/** Numbers with their labels. Each holds its real value in the HTML and counts up on screen; `still` values
 *  (a year, or words such as "24x7") show as written, and a `note` qualifies the label. */
export function Impact({ items = IMPACT, tone = 'light', columns = Math.min(items.length, 5) }) {
  return (
    <dl className={`impact impact-${tone} impact-cols-${columns}`}>
      {items.map((n, i) => (
        <div key={n.label} data-reveal style={{ '--i': i % columns }}>
          <dt>{n.label}{n.note && <> <span className="impact-note">{n.note}</span></>}</dt>
          <dd className={typeof n.value === 'string' && n.value.length > 6 ? 'is-words' : undefined}>
            {n.still ? n.value : <span data-count>{n.value}</span>}
            {n.plus && <><span className="impact-plus" aria-hidden="true">+</span><span className="sr-only"> or more</span></>}
          </dd>
        </div>
      ))}
    </dl>
  )
}
