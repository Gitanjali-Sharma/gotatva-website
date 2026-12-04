// Splits a heading into words so the stylesheet can slide each word up from behind a mask.
// The text stays one heading for screen readers and search engines; only the styling changes.
import { Fragment } from 'react'

const bare = (w) => w.replace(/[.,:;!?]$/, '')

export default function Words({ text, accent = [] }) {
  if (typeof text !== 'string') return text
  const words = text.split(' ')
  return (
    <span className="words">
      {words.map((w, i) => (
        <Fragment key={`${w}-${i}`}>
          <span className="w" style={{ '--wi': i }}>
            <span className={accent.includes(bare(w)) ? 'accent' : undefined}>{w}</span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </span>
  )
}
