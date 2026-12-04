// Scroll-linked motion. One scroll listener and one animation frame drive every scene on the page.
// Each scene gets a CSS variable --p from 0 to 1 that says how far the visitor has scrolled through it;
// the stylesheet turns --p into movement. Without JavaScript, or with "reduce motion" switched on,
// no --p is set and every scene shows its finished state (the CSS fallbacks).
import { useEffect } from 'react'

/** How far through a scene the visitor is, for each kind of scene. `r` is the element's box, `vh` the viewport height. */
const MODES = {
  // A tall track with a sticky child: 0 when the track's top reaches the top of the viewport, 1 when its end does.
  pin: (r, vh) => -r.top / Math.max(1, r.height - vh),
  // Leaving the screen: 0 while the element's top is at the top of the viewport, 1 when it has scrolled out.
  leave: (r) => -r.top / Math.max(1, r.height),
  // Arriving: 0 when the top edge appears at the bottom, 1 when it has risen to 55% of the viewport.
  expand: (r, vh) => (vh - r.top) / (vh * 0.45),
  // Reading: 0 when the element enters at the bottom, 1 when its middle reaches 40% from the top.
  read: (r, vh) => (vh - r.top) / (vh * 0.6 + r.height * 0.5),
}

const scenes = new Set()
let frame = 0
let listening = false

const clamp01 = (v) => Math.min(1, Math.max(0, v))

function update() {
  frame = 0
  const vh = window.innerHeight
  for (const s of scenes) {
    if (!s.near) continue
    const v = clamp01(MODES[s.mode](s.el.getBoundingClientRect(), vh))
    if (Math.abs(v - s.last) < 0.0005) continue
    s.last = v
    s.el.style.setProperty('--p', v.toFixed(4))
    s.onChange?.(v)
  }
}

const schedule = () => {
  if (!frame) frame = requestAnimationFrame(update)
}

function listen() {
  if (listening) return
  listening = true
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
}

export const motionAllowed = () =>
  typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Starts driving --p on `el`. Returns a function that stops it. */
export function addScene(el, mode, onChange) {
  if (!MODES[mode]) throw new Error(`Unknown scroll scene "${mode}"`)
  if (!motionAllowed()) return () => {}
  const scene = { el, mode, onChange, near: false, last: -1 }
  // Only scenes on or near the screen are measured on scroll.
  const near = new IntersectionObserver(([e]) => {
    scene.near = e.isIntersecting
    if (scene.near) return schedule()
    // Far off screen nobody sees the scene, so it goes back to its finished state. It is measured
    // again a quarter of a screen before it comes back into view. This keeps full-page screenshots,
    // taken while scrolled down, from showing a hero that has already faded out.
    if (!onChange) {
      el.style.removeProperty('--p')
      scene.last = -1
    }
  }, { rootMargin: '25% 0px' })
  near.observe(el)
  scenes.add(scene)
  listen()
  schedule()
  return () => {
    near.disconnect()
    scenes.delete(scene)
    el.style.removeProperty('--p')
  }
}

/** Registers every [data-scroll="mode"] element on the current page. Runs again after each navigation. */
export function useScrollScenes(path) {
  useEffect(() => {
    const stops = [...document.querySelectorAll('[data-scroll]')].map((el) => addScene(el, el.dataset.scroll))
    return () => stops.forEach((stop) => stop())
  }, [path])
}

const COUNTABLE = /^(\d{1,3}(?:,\d{3})*|\d+)(%|\+| min)?$/

/** Counts [data-count] numbers up from zero when they scroll into view. The HTML always holds the real value. */
export function useCountUp(path) {
  useEffect(() => {
    if (!motionAllowed() || !('IntersectionObserver' in window)) return undefined
    const timers = []
    const running = new Map()
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        io.unobserve(e.target)
        const el = e.target
        const final = el.textContent
        const m = final.match(COUNTABLE)
        if (!m) return
        const target = Number(m[1].replace(/,/g, ''))
        const suffix = m[2] || ''
        const grouped = m[1].includes(',')
        running.set(el, final)
        const start = performance.now()
        const duration = Math.min(1600, 700 + target * 2)
        const tick = (now) => {
          const t = Math.min(1, (now - start) / duration)
          const eased = 1 - (1 - t) ** 4
          const n = Math.round(target * eased)
          el.textContent = t < 1 ? `${grouped ? n.toLocaleString('en-US') : n}${suffix}` : final
          if (t < 1) timers.push(requestAnimationFrame(tick))
          else running.delete(el)
        }
        timers.push(requestAnimationFrame(tick))
      })
    }, { rootMargin: '0px 0px -10% 0px' })
    document.querySelectorAll('[data-count]').forEach((el) => io.observe(el))
    return () => {
      io.disconnect()
      timers.forEach(cancelAnimationFrame)
      running.forEach((final, el) => { el.textContent = final })
    }
  }, [path])
}
