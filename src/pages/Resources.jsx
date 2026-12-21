import { Link } from '../router.jsx'
import { COMPANY, DOWNLOADS, FAMILIES, MORE_DOWNLOADS, PAGED_PRODUCTS } from '../data/site.js'
import { ArrowLink, Head, Icon, PageHero, Section, fileSize } from '../components/ui.jsx'
import Closing from '../components/Closing.jsx'
import { at } from '../base.js'

function Pdf({ file, label }) {
  return (
    <a className="pdf-link" href={at(file)} download>
      <Icon name="download" size={18} />
      <span>{label}</span>
      <small>PDF, {fileSize(file)}</small>
    </a>
  )
}

export default function Resources() {
  const families = FAMILIES.map((f) => ({ ...f, items: PAGED_PRODUCTS.filter((p) => p.family === f.id) })).filter((f) => f.items.length)
  const count = PAGED_PRODUCTS.length + DOWNLOADS.length + MORE_DOWNLOADS.length
  return (
    <>
      <PageHero
        id="rs-title"
        className="hero-compact"
        title="Brochures and documentation"
        lead={`${count} brochures to share with your team, and the GoHubX documentation for the people who use the platform.`}
      />

      <Section label="Overview brochures" className="band-first">
        <Head title="Start with an overview" lead="The GoHubX product portfolio, what GoTatva does, and our Oracle OTM work." />
        <ul className="overviews">
          {DOWNLOADS.map((d, i) => (
            <li key={d.file} data-reveal style={{ '--i': i }}>
              <strong>{d.title}</strong>
              <p>{d.note}</p>
              <Pdf file={d.file} label="Download" />
            </li>
          ))}
        </ul>
        <h3 className="h3 overviews-more">More overviews</h3>
        <ul className="overviews">
          {MORE_DOWNLOADS.map((d) => (
            <li key={d.file}>
              <strong>{d.title}</strong>
              <p>{d.note}</p>
              <Pdf file={d.file} label="Download" />
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="soft" id="brochures" label="Product brochures">
        <Head title="One brochure per product" lead="Each brochure explains the problem the product solves, what it does, how it works and who it is for." />
        <div className="library">
          {families.map((f) => (
            <section key={f.id} className="library-group" aria-labelledby={`lib-${f.id}`}>
              <h3 id={`lib-${f.id}`}>{f.name}</h3>
              <ul>
                {f.items.map((p) => (
                  <li key={p.id}>
                    <span className="library-name">
                      <Link to={p.href}>{p.name}</Link>
                      <span>{p.line}</span>
                    </span>
                    <Pdf file={p.pdf} label={`${p.name} brochure`} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Section>

      <Section id="documentation" label="Documentation">
        <div className="doc-links">
          <div data-reveal>
            <h2 className="h3">GoHubX documentation</h2>
            <p>User guides for the platform and its modules, and the API reference, for teams that already use GoHubX.</p>
            <ArrowLink to={COMPANY.docs}>docs.gohubx.cloud</ArrowLink>
          </div>
          <div data-reveal style={{ '--i': 1 }}>
            <h2 className="h3">Support for customers</h2>
            <p>Already running GoHubX or an integration we support? Write to the support team.</p>
            <ArrowLink to={`mailto:${COMPANY.support}`}>{COMPANY.support}</ArrowLink>
          </div>
        </div>
      </Section>

      <Closing title="Need something that is not here?" text="Ask for a walkthrough, a reference architecture or a brochure in another format, and we will send it." interest="gohubx" />
    </>
  )
}
