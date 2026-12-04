// The layout for policy pages: a contents list beside one readable column of text.
import { LEGAL_UPDATED } from '../data/site.js'
import { PageHero } from './ui.jsx'

export default function DocPage({ id, title, lead, sections }) {
  return (
    <>
      <PageHero id={id} className="hero-compact hero-doc" title={title} lead={lead} />
      <div className="band band-light doc-band">
        <div className="wrap doc">
          <nav className="doc-toc" aria-label="On this page">
            <p>On this page</p>
            <ol>
              {sections.map((s) => (
                <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>
              ))}
            </ol>
          </nav>
          <div className="doc-body">
            <p className="doc-date">Last updated {LEGAL_UPDATED}</p>
            {sections.map((s) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
                <h2 id={`${s.id}-h`}>{s.title}</h2>
                {s.body}
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
