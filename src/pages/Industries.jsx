// Who GoTatva works with. Each business type lists the practices and products that serve it; every
// product carries its own brochure's "Who it is for" line, so the reader can judge the fit.
import { Link } from '../router.jsx'
import { PRACTICES, PRODUCT_BY_ID, SEGMENTS } from '../data/site.js'
import { PageHero } from '../components/ui.jsx'
import Closing from '../components/Closing.jsx'

// "Enterprise shippers…" becomes "For enterprise shippers…"; acronyms such as "OTM owners" keep their case.
const forWhom = (s) => `For ${/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s}`

export default function Industries() {
  return (
    <>
      <PageHero
        id="in-title"
        title="Shippers, carriers, forwarders and the teams that run Oracle OTM"
        lead="Find the services and products for your kind of business. Each product is described with its brochure’s own line on who it is for."
        aside={
          <nav className="hero-index" aria-label="Business types">
            <ol>
              {SEGMENTS.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}>{s.name}</a>
                  <span>{s.products.length} {s.products.length === 1 ? 'product' : 'products'}</span>
                </li>
              ))}
            </ol>
          </nav>
        }
      />

      <section className="band band-light segs-band" aria-label="Business types">
        <div className="wrap segs">
          {SEGMENTS.map((s) => (
            <article key={s.id} id={s.id} className="seg" aria-labelledby={`${s.id}-name`}>
              <header className="seg-head">
                <h2 id={`${s.id}-name`} className="h2">{s.name}</h2>
                <p>{s.moves}</p>
              </header>
              <div className="seg-body">
                {s.services.length > 0 && (
                  <div>
                    <h3 className="seg-label">How we help</h3>
                    <ul className="seg-list">
                      {s.services.map((id) => {
                        const p = PRACTICES[id]
                        return (
                          <li key={id}>
                            <Link to={p.href} className="seg-name">{p.name}</Link>
                            <p>{p.text}</p>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )}
                <div>
                  <h3 className="seg-label">Products</h3>
                  <ul className="seg-list">
                    {s.products.map((id) => {
                      const p = PRODUCT_BY_ID[id]
                      return (
                        <li key={id}>
                          <Link to={p.href} className="seg-name">{p.name}</Link>
                          <p>{p.line}</p>
                          <p className="seg-who">{forWhom(p.brochure.audience)}</p>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <Closing title="Your business is not on the list?" text="Tell us what you ship or carry, and which systems and partners are involved. We will tell you where we can help." />
    </>
  )
}
