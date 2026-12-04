// A large statement whose words light up one after another as the visitor scrolls through it.
// The text is always complete in the HTML; without motion every word is fully lit.
export default function Statement({ text, accent = [], label }) {
  const words = text.split(' ')
  return (
    <section className="band band-light statement" aria-label={label}>
      <div className="wrap">
        <p className="statement-text" data-scroll="read" style={{ '--n': words.length }}>
          {words.map((w, i) => (
            <span key={`${w}-${i}`} className={accent.includes(w.replace(/[.,:;]$/, '')) ? 'accent' : undefined} style={{ '--i': i }}>
              {w}{i < words.length - 1 ? ' ' : ''}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}
