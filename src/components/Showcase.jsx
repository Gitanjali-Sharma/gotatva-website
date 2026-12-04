// Pinned product showcase. On wide screens the stage stays in place while the visitor scrolls: the
// window first grows to full size, then the products take turns in it. On phones, with "reduce motion"
// or without JavaScript, the same products are simply listed one under another.
import { useEffect, useRef, useState } from 'react'
import { Link } from '../router.jsx'
import { addScene } from '../motion.js'
import ProductScreen from './ProductScreen.jsx'
import { Icon } from './ui.jsx'

const ZOOM = 0.14 // share of the scroll spent growing the window before the first product change

export default function Showcase({ products }) {
  const track = useRef(null)
  const [active, setActive] = useState(0)
  const [pinned, setPinned] = useState(false)
  const n = products.length

  useEffect(() => {
    const el = track.current
    const wide = window.matchMedia('(min-width: 960px)')
    let stop = () => {}
    const start = () => {
      stop()
      const on = wide.matches && document.documentElement.classList.contains('motion-ok')
      setPinned(on)
      if (!on) {
        setActive(0)
        return
      }
      stop = addScene(el, 'pin', (p) => {
        setActive(Math.min(n - 1, Math.floor((Math.max(0, p - ZOOM) / (1 - ZOOM)) * n)))
      })
    }
    start()
    wide.addEventListener('change', start)
    return () => {
      wide.removeEventListener('change', start)
      stop()
    }
  }, [n])

  return (
    <div ref={track} className="sc-track" style={{ '--n': n }}>
      <div className="sc-stage">
        <div className="sc-frame">
          {products.map((p, i) => (
            <figure
              key={p.id}
              className={`sc-slide${i === active ? ' on' : ''}${i < active ? ' past' : ''}`}
              inert={pinned && i !== active ? true : undefined}
            >
              <div className="sc-screen"><ProductScreen product={p} /></div>
              <figcaption className="sc-caption">
                <strong>{p.name}</strong>
                <span>{p.line}</span>
                <Link to={p.href} className="arrow-link">See {p.name}</Link>
              </figcaption>
            </figure>
          ))}
        </div>
        <ol className="sc-progress" aria-hidden="true">
          {products.map((p, i) => (
            <li key={p.id} className={i === active ? 'on' : i < active ? 'past' : undefined}><span>{p.name}</span></li>
          ))}
        </ol>
      </div>
    </div>
  )
}
