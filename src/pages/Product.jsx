import { DATA_SOURCES, PRODUCT_BY_ID, contactHref, familyOf, productsIn } from '../data/site.js'
import { Button, Chips, Crumbs, Head, Icon, Section } from '../components/ui.jsx'
import ProductScreen from '../components/ProductScreen.jsx'
import ProductCard from '../components/ProductCard.jsx'
import Closing from '../components/Closing.jsx'
import Words from '../components/Words.jsx'

export default function Product({ meta }) {
  const p = PRODUCT_BY_ID[meta.productId]
  const b = p.brochure
  const family = familyOf(p.family)
  const related = productsIn(p.family).filter((x) => x.id !== p.id).slice(0, 3)

  return (
    <>
      <section data-scroll="leave" className="hero band-dark hero-page hero-product" aria-labelledby="p-title">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <Crumbs items={[['Products', '/products/'], [family.name, `/products/#${family.id}`], [p.name]]} />
            <p className="product-name">{p.name}</p>
            <h1 id="p-title" className="h1 h1-product"><Words text={b.headline} /></h1>
            <p className="hero-lead">{b.intro}</p>
            <div className="hero-actions">
              <Button to={contactHref('gohubx', p.name)}>Talk to us about {p.name}</Button>
              <Button to={p.pdf} kind="ghost" icon="download" download>Brochure PDF</Button>
            </div>
          </div>
          <div className="hero-art">
            <ProductScreen product={p} />
          </div>
        </div>
      </section>

      <section className="band band-light facts-band" aria-label={`${p.name} in numbers`}>
        <div className="wrap">
          <dl className="facts" data-reveal>
            {b.facts.map((f) => (
              <div key={f.label}><dt>{f.label}</dt><dd><span data-count>{f.value}</span></dd></div>
            ))}
          </dl>
        </div>
      </section>

      <Section label="Features">
        <Head title={`What ${p.name} does`} lead={p.line} />
        <ul className="features">
          {b.features.map((f, i) => (
            <li key={f.title} data-reveal style={{ '--i': i % 3 }}>
              <Icon name={f.icon} size={26} className="feature-icon" />
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="soft" label="How it works">
        <Head title="How it works" />
        <ol className="steps" data-reveal>
          {b.steps.map((s, i) => (
            <li key={s.title} style={{ '--i': i }}>
              <span className="step-icon"><Icon name={s.icon} size={22} /></span>
              <strong>{s.title}</strong>
              <span>{s.text}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section label="Who it is for">
        <div className="fit" data-reveal>
          <div>
            <h2 className="h3">Who it is for</h2>
            <p>{b.audience}</p>
          </div>
          <div>
            <h2 className="h3">Works with data from</h2>
            <Chips items={DATA_SOURCES} />
            <p className="fit-note">Each GoHubX product sells on its own.</p>
          </div>
        </div>
      </Section>

      {related.length > 0 && (
        <Section tone="soft" label="Related products">
          <Head title={`More in ${family.name}`} lead={family.promise} />
          <div className="pgrid">
            {related.map((r, i) => <ProductCard key={r.id} product={r} style={{ '--i': i }} />)}
          </div>
        </Section>
      )}

      <Closing title={`See ${p.name} with your own data.`} text={`Tell us how you work today and we will show you ${p.name} on the problem you have.`} interest="gohubx" cta={`Talk to us about ${p.name}`} />
    </>
  )
}
