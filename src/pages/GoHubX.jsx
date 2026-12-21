import { Link } from '../router.jsx'
import { DOWNLOADS, download, FAMILIES, PLATFORM_LAYERS, PLATFORM_MODULES, PRODUCTS, inWords, listOf, productsIn } from '../data/site.js'
import { GOHUBX_AT_A_GLANCE, ONE_PLATFORM, OPERATIONS } from '../data/company.js'
import { Impact } from '../components/Partners.jsx'
import { at } from '../base.js'
import { ArrowLink, Button, Head, Icon, Section, fileSize } from '../components/ui.jsx'
import Closing from '../components/Closing.jsx'
import Words from '../components/Words.jsx'

export default function GoHubX() {
  return (
    <>
      <section data-scroll="leave" className="hero band-dark hero-page hero-gohubx" aria-labelledby="gx-title">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <img className="hero-logo" src={at('/brand/gohubx-on-dark.webp')} alt="GoHubX" width="274" height="48" />
            <h1 id="gx-title" className="h1"><Words text="Connect. Orchestrate. Automate." /></h1>
            <p className="hero-lead">{PRODUCTS.length} business solutions in {inWords(FAMILIES.length).toLowerCase()} families, for logistics, trade, AI, Oracle OTM and integration, on one connected platform: {listOf(ONE_PLATFORM.map((o) => o.label.toLowerCase()))}. Start with the problem that costs you most.</p>
            <div className="hero-actions">
              <Button to="/products/">Browse the products</Button>
              <Button to={download('portfolio').file} kind="ghost" icon="download" download>Portfolio PDF</Button>
            </div>
          </div>
          <div className="hero-art">
            <ol className="layers" aria-label="GoHubX platform layers">
              {PLATFORM_LAYERS.map((l, i) => (
                <li key={l.name} className={l.name === 'Connect' ? 'gold' : ''} style={{ '--i': i }}>
                  <span className="layer-name">{l.name}</span>
                  <span className="layer-items">{l.items.join(', ')}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <Section id="families" label="Product families">
        <Head title={`${inWords(FAMILIES.length)} families on one platform`} lead="Every product solves one business problem and sells on its own. The Platform family comes with every subscription.">
          <ArrowLink to="/products/">Browse and search all {PRODUCTS.length} products</ArrowLink>
        </Head>
        <div className="fam-map">
          {FAMILIES.map((f, i) => (
            <section key={f.id} className="fam-row" aria-labelledby={`fam-${f.id}`} data-reveal style={{ '--i': i % 3 }}>
              <div className="fam-name">
                <h3 id={`fam-${f.id}`}><Link to={`/products/#${f.id}`}>{f.name}</Link></h3>
                <p className="fam-promise">{f.promise}</p>
                <p>{f.summary}</p>
              </div>
              <ul className="fam-products">
                {productsIn(f.id).map((p) => (
                  <li key={p.id}><Link to={p.href || `/products/#${f.id}`}>{p.name}</Link></li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Section>

      <Section tone="soft" label="How GoHubX is run">
        <Head title={OPERATIONS.title} lead={OPERATIONS.lead} />
        <ul className="why">
          {OPERATIONS.items.map((o, i) => (
            <li key={o.title} data-reveal style={{ '--i': i }}>
              <h3>{o.title}</h3>
              <p>{o.text}</p>
            </li>
          ))}
        </ul>
        <div className="raas" data-reveal>
          <h3>{OPERATIONS.results.title}</h3>
          <p>{OPERATIONS.results.text}</p>
        </div>
      </Section>

      <Section label="GoHubX at a glance">
        <Head title="GoHubX at a glance" />
        <Impact items={GOHUBX_AT_A_GLANCE} columns={3} />
      </Section>

      <Section tone="soft" label="Platform modules">
        <Head title="The platform underneath" lead="What every GoHubX product runs on: integration, connectors, EDI, monitoring, security and no-code building." />
        <ul className="modules">
          {PLATFORM_MODULES.map((m, i) => (
            <li key={m.name} data-reveal style={{ '--i': i % 3 }}>
              <h3>{m.name}</h3>
              <p className="module-line">{m.line}</p>
              <p>{m.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="downloads" label="Brochures">
        <Head title="Brochures to share with your team">
          <ArrowLink to="/resources/">All brochures and the documentation</ArrowLink>
        </Head>
        <ul className="downloads">
          {DOWNLOADS.map((d, i) => (
            <li key={d.file} data-reveal style={{ '--i': i }}>
              <a href={at(d.file)} download>
                <Icon name="file-text" size={24} />
                <span><strong>{d.title}</strong><span>{d.note}. PDF, {fileSize(d.file)}</span></span>
                <Icon name="download" size={18} />
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <Closing title="Not sure which product fits?" text="Describe the problem in a sentence. We will tell you which product, or which integration, solves it." interest="gohubx" cta="Ask a product specialist" />
    </>
  )
}
