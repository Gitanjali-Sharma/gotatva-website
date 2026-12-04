// The partner and customer logos and partner photos from content/partners.yml, the strips that
// scroll them sideways, the Oracle partnership line, and the company's numbers from gotatva.com.
import { useState } from 'react'
import { PARTNERS } from '../company.js'
import { IMPACT, ORACLE } from '../data/company.js'
import { ArrowLink, Head, Icon } from './ui.jsx'

// Logos are drawn at roughly the same area, so a square mark is not dwarfed by a wide wordmark.
const LOGO_AREA = 5200
function logoHeight({ width, height }) {
  return Math.round(Math.min(56, Math.max(24, Math.sqrt(LOGO_AREA / (width / height)))))
}

export function PartnerLogos({ title = 'Our partners and customers', lead = 'Companies GoTatva works with.', level = 2 }) {
  if (!PARTNERS.length) return null
  return (
    <>
      <Head title={title} lead={lead} level={level}>
        <ArrowLink to="/company/partners/">All partners and customers</ArrowLink>
      </Head>
      <ul className="logos" aria-label="Partner and customer logos">
        {PARTNERS.map((p, i) => {
          const img = <img src={p.logo.src} alt={p.name} width={p.logo.width} height={p.logo.height} loading="lazy" decoding="async" style={{ '--logo-h': `${logoHeight(p.logo)}px` }} />
          return (
            <li key={p.name} data-reveal style={{ '--i': i % 5 }}>
              {p.website ? <a href={p.website}>{img}</a> : img}
            </li>
          )
        })}
      </ul>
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
function Strip({ items, render, label, reverse, paused, secondsPerItem }) {
  const repeat = Math.ceil(STRIP_MIN / items.length)
  const copy = Array.from({ length: repeat }, () => items).flat()
  return (
    <div className="strip" role="group" aria-label={label} data-reverse={reverse || undefined} data-paused={paused || undefined} style={{ '--strip-s': `${copy.length * secondsPerItem}s` }}>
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
 * One or more scrolling rows (every other one runs the other way) with a button that stops and
 * starts them, since anything that moves for more than five seconds needs a way to stop it.
 */
export function MovingRows({ rows, render, label, what, secondsPerItem = 4, tone = 'light' }) {
  const [paused, setPaused] = useState(false)
  return (
    <div className={`moving moving-${tone}`}>
      {rows.map((items, i) => (
        <Strip key={i} items={items} render={render} label={rows.length > 1 ? `${label}, row ${i + 1}` : label} reverse={i % 2 === 1} paused={paused} secondsPerItem={secondsPerItem} />
      ))}
      <div className="wrap moving-controls">
        <button type="button" className="moving-toggle" onClick={() => setPaused((v) => !v)}>
          <Icon name={paused ? 'play' : 'pause'} size={16} />
          {paused ? `Play the ${what}` : `Pause the ${what}`}
        </button>
      </div>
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

/** The numbers, as on gotatva.com. Each holds its real value in the HTML and counts up on screen. */
export function Impact({ items = IMPACT, tone = 'light' }) {
  return (
    <dl className={`impact impact-${tone}`}>
      {items.map((n, i) => (
        <div key={n.label} data-reveal style={{ '--i': i % 4 }}>
          <dt>{n.label}</dt>
          <dd>
            {n.still ? n.value : <span data-count>{n.value}</span>}
            {n.plus && <><span className="impact-plus" aria-hidden="true">+</span><span className="sr-only"> or more</span></>}
          </dd>
        </div>
      ))}
    </dl>
  )
}
