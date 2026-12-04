// The brand's layered-architecture device from the GoTatva brochures, drawn live: plates for each
// layer, messages travelling down (gold) and back up (white), and the stack opening as the page scrolls.
// Two drawings share the geometry: "wide" with labels beside the plates, "compact" with labels on them;
// a container query picks one, so labels never shrink below a readable size.
import { useEffect, useRef } from 'react'

const W = 780
const H = 540
const CX = 300
const HW = 230
const HH = 83
const T = 14
const PORT = 165

const pt = (x, y) => `${x},${y}`
const lerp = (a, b, s) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]

function centers(n) {
  const top = 112
  const bottom = H - 122
  const step = (bottom - top) / (n - 1)
  return Array.from({ length: n }, (_, i) => top + i * step)
}

function splitLabel(label) {
  if (label.length <= 15) return [label]
  const words = label.split(' ')
  let best = [label]
  let gap = Infinity
  for (let i = 1; i < words.length; i += 1) {
    const a = words.slice(0, i).join(' ')
    const b = words.slice(i).join(' ')
    if (Math.abs(a.length - b.length) < gap) {
      gap = Math.abs(a.length - b.length)
      best = [a, b]
    }
  }
  return best
}

function Plate({ cy, layer, index, count, variant, first }) {
  const gold = layer.tone === 'gold'
  const Tp = [CX, cy - HH]
  const R = [CX + HW, cy]
  const B = [CX, cy + HH]
  const L = [CX - HW, cy]
  const grid = [1, 2, 3, 4, 5].map((k) => {
    const s = k / 6
    return [lerp(L, Tp, s), lerp(B, R, s), lerp(L, B, s), lerp(Tp, R, s)]
  })
  const k = index - (count - 1) / 2
  const lines = splitLabel(layer.label.toUpperCase())
  return (
    <g className="spread" style={{ '--k': k }}>
      <g className="drop" style={{ '--d': `${0.12 + index * 0.14}s` }}>
        <polygon points={[L, B, [CX, cy + HH + T], [CX - HW, cy + T]].map((p) => pt(...p)).join(' ')} className={gold ? 'side-l gold' : 'side-l'} />
        <polygon points={[B, R, [CX + HW, cy + T], [CX, cy + HH + T]].map((p) => pt(...p)).join(' ')} className={gold ? 'side-r gold' : 'side-r'} />
        <polygon points={[Tp, R, B, L].map((p) => pt(...p)).join(' ')} className={gold ? 'face gold' : 'face'} />
        <g className="grid">
          {grid.map(([a, b, c, d], i) => (
            <g key={i}>
              <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
              <line x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} />
            </g>
          ))}
        </g>
        {gold && <polygon points={[Tp, R, B, L].map((p) => pt(...p)).join(' ')} className="glow" />}
        {!first && (
          <>
            <ellipse cx={CX - PORT} cy={cy} rx="9" ry="3.5" className="port down" />
            <ellipse cx={CX + PORT} cy={cy} rx="9" ry="3.5" className="port up" />
          </>
        )}
        {gold && variant === 'wide' && (
          <polygon points={[[CX, cy - 22], [CX + 60, cy], [CX, cy + 22], [CX - 60, cy]].map((p) => pt(...p)).join(' ')} className="hub" />
        )}
        {variant === 'compact' && (
          <text x={CX} y={cy + 8} textAnchor="middle" className={gold ? 'face-label gold' : 'face-label'}>{layer.label}</text>
        )}
        {variant === 'wide' && (
          <g className={gold ? 'side-label gold' : 'side-label'}>
            <line x1={CX + HW + 12} y1={cy} x2={CX + HW + 54} y2={cy} />
            <text x={CX + HW + 64} y={cy + 6 - (lines.length - 1) * 11}>
              {lines.map((l, i) => (
                <tspan key={l} x={CX + HW + 64} dy={i ? 22 : 0}>{l}</tspan>
              ))}
            </text>
          </g>
        )}
      </g>
    </g>
  )
}

function Connector({ y0, y1, index }) {
  const L = y1 - y0
  return (
    <g className="conn">
      <line x1={CX - PORT} y1={y0} x2={CX - PORT} y2={y1} className="wire down" />
      <line x1={CX + PORT} y1={y0} x2={CX + PORT} y2={y1} className="wire up" />
      {[0, 1].map((n) => (
        <circle key={`d${n}`} cx={CX - PORT} cy={y0} r="4.5" className="pkt pkt-down" style={{ '--L': L, animationDelay: `${index * 0.9 + n * 1.6}s` }} />
      ))}
      <circle cx={CX + PORT} cy={y1} r="4" className="pkt pkt-up" style={{ '--L': L, animationDelay: `${1.2 + index * 0.9}s` }} />
    </g>
  )
}

function Drawing({ layers, variant }) {
  const cy = centers(layers.length)
  const order = layers.map((_, i) => i).reverse()
  return order.map((i) => (
    <g key={i}>
      {i < layers.length - 1 && <Connector y0={cy[i]} y1={cy[i + 1]} index={i} />}
      <Plate cy={cy[i]} layer={layers[i]} index={i} count={layers.length} variant={variant} first={i === 0} />
    </g>
  ))
}

export default function LayerStack({ layers, label }) {
  const fig = useRef(null)

  useEffect(() => {
    const el = fig.current
    if (!el) return undefined
    const visibility = new IntersectionObserver(([e]) => {
      el.dataset.paused = e.isIntersecting ? 'false' : 'true'
    })
    visibility.observe(el)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => visibility.disconnect()
    let frame = 0
    const update = () => {
      const r = el.getBoundingClientRect()
      const s = Math.min(1, Math.max(0, (window.innerHeight * 0.5 - (r.top + r.height * 0.5)) / (window.innerHeight * 0.45)))
      el.style.setProperty('--spread', s.toFixed(3))
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      visibility.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <figure ref={fig} className="stack" role="img" aria-label={label}>
      <svg className="stack-wide" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
        <Drawing layers={layers} variant="wide" />
      </svg>
      <svg className="stack-compact" viewBox={`${CX - HW - 24} 24 ${2 * HW + 48} ${H - 40}`} aria-hidden="true" focusable="false">
        <Drawing layers={layers} variant="compact" />
      </svg>
    </figure>
  )
}
