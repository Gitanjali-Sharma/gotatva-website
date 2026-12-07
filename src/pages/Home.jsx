import { Link } from '../router.jsx'
import { COMPANY, DATA_SOURCES, EDI_CYCLE, FAMILIES, MIDDLEWARE, PRODUCTS, PRODUCT_BY_ID, listOf, productsIn } from '../data/site.js'
import { ArrowLink, Button, Chips, Head, Icon, Section } from '../components/ui.jsx'
import LayerStack from '../components/LayerStack.jsx'
import FlowStory from '../components/FlowStory.jsx'
import Closing from '../components/Closing.jsx'
import Statement from '../components/Statement.jsx'
import Showcase from '../components/Showcase.jsx'
import Words from '../components/Words.jsx'
import { RecentPostsSlider } from '../components/PostList.jsx'
import { HAS_BLOG, POSTS } from '../blog.js'
import { FOUNDED, IMPACT, LOCATIONS, SERVICES } from '../data/company.js'
import { Impact, PartnerLogos } from '../components/Partners.jsx'

const SHOWCASE = ['goparcel', 'gosettle', 'goai', 'goinspect']
const platformNames = productsIn('platform').map((p) => p.name)

const FAQ = [
  {
    q: 'Do we have to move to GoHubX to work with you?',
    a: `No. We design, build and run integrations on the middleware you already use: ${listOf(MIDDLEWARE.slice(0, 7).filter((m) => m.name !== 'Oracle OTM').map((m) => m.name))}. GoHubX is there when you would rather not run a middleware project at all.`,
  },
  {
    q: 'Which EDI standards and transports do you work with?',
    a: 'EDI X12 and EDIFACT, plus REST and SOAP APIs. On GoHubX, GoEDI translates and exchanges messages such as 204, 210, 214 and 856 over AS2, SFTP or API.',
  },
  {
    q: 'Can we buy a single GoHubX product?',
    a: `Yes. The products sell separately, and each one can take its data from ${listOf(DATA_SOURCES)}.`,
  },
  {
    q: 'What comes with every GoHubX subscription?',
    a: `The Platform family: ${listOf(platformNames)}.`,
  },
  {
    q: 'We run Oracle OTM. Where should we start?',
    a: 'With the problem that costs most today. Carrier connectivity and EDI are integration work for our OTM consultants; for rates, master data, migration and health checks there are GoContract, GoMaster, GoMigratePro and GoInspect.',
  },
]

const WHY = [
  { icon: 'cable', title: 'Your middleware or ours', text: 'We build on the platforms you have already licensed, or on GoHubX when you would rather not run middleware at all.' },
  { icon: 'blocks', title: 'We build what we deploy', text: 'GoHubX is engineered by GoTatva, not resold. Our consultants deploy products their own colleagues built.' },
  { icon: 'layers', title: 'Depth in Oracle OTM', text: `${productsIn('otm').length} GoBeyond-OTM products, from health checks to migration, built for the OTM you already pay for.` },
  { icon: 'shield-check', title: 'Every message accounted for', text: 'Every transmission in one place with message replay, and an audit trail of every change.' },
]

export default function Home() {
  return (
    <>
      <section data-scroll="leave" className="hero band-dark" aria-labelledby="hero-title">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="hero-kicker">{COMPANY.tagline}</p>
            <h1 id="hero-title" className="h1"><Words text="We connect the systems your supply chain runs on." /></h1>
            <p className="hero-lead">{COMPANY.statement}</p>
            <div className="hero-actions">
              <Button to="/contact/?interest=integration">Talk to an integration expert</Button>
              <Button to="/gohubx/" kind="ghost">Explore GoHubX</Button>
            </div>
          </div>
          <div className="hero-art">
            <LayerStack
              label="Diagram: trading partners connect through the integration layer to enterprise applications."
              layers={[{ label: 'Trading partners' }, { label: 'Integration layer', tone: 'gold' }, { label: 'Enterprise applications' }]}
            />
          </div>
        </div>
        <div className="wrap hero-foot">
          <p>We work on the middleware you already run</p>
          <Chips items={MIDDLEWARE.map((m) => m.name)} tone="dark" />
        </div>
      </section>

      <Statement
        label="What we do"
        text="Orders, load tenders, shipment status and invoices pass between carriers, suppliers and your own systems every day. Each handover is an integration. GoTatva designs, builds and runs them, on the middleware you already use or on GoHubX."
      />

      <Section tone="soft" label="GoTatva in numbers" className="home-proof">
        <Head title="GoTatva in numbers" lead={`Founded in ${FOUNDED}, headquartered in Hyderabad, with locations in ${LOCATIONS.filter((l) => !l.hq).map((l) => l.country).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`} />
        <Impact items={IMPACT.slice(0, 4)} />
        <div className="home-logos">
          <PartnerLogos level={3} title="Our partners and customers" lead="" />
        </div>
      </Section>

      <Section label="Three ways to work with us">
        <Head title="Three ways we keep your supply chain connected" lead="Integration services on your platforms, a dedicated Oracle OTM practice, and GoHubX for the problems no middleware solves on its own." />
        <div className="tiles">
          <Link to="/services/integration/" className="tile" data-reveal style={{ '--i': 0 }}>
            <span className="tile-art tile-mw" aria-hidden="true">
              {MIDDLEWARE.slice(0, 7).map((m) => <span key={m.name}>{m.name}</span>)}
            </span>
            <h3>Integration services</h3>
            <p>Interfaces designed, built and run on Oracle Integration Cloud, SOA Suite, MuleSoft, SAP PI/PO, IBM Sterling and Justransform.</p>
            <span className="arrow-link">Enterprise integration</span>
          </Link>
          <Link to="/oracle-otm/" className="tile" data-reveal style={{ '--i': 1 }}>
            <span className="tile-art tile-edi" aria-hidden="true">
              {EDI_CYCLE.map((m) => <span key={m.code}><b>{m.code}</b>{m.short}</span>)}
            </span>
            <h3>Oracle OTM</h3>
            <p>Integration architecture, carrier connectivity, rates and master data, OTM migration and products built for OTM.</p>
            <span className="arrow-link">Oracle OTM practice</span>
          </Link>
          <Link to="/gohubx/" className="tile" data-reveal style={{ '--i': 2 }}>
            <span className="tile-art tile-fam" aria-hidden="true">
              {FAMILIES.map((f) => <span key={f.id}><Icon name={f.icon} size={16} /><i>{f.name}</i><b>{productsIn(f.id).length}</b></span>)}
            </span>
            <h3>GoHubX platform</h3>
            <p>{PRODUCTS.length} products for logistics, trade, AI, Oracle OTM and integration, on the platform we engineer ourselves.</p>
            <span className="arrow-link">The GoHubX platform</span>
          </Link>
        </div>
        <p className="tiles-more" data-reveal><ArrowLink to="/services/">{`All ${SERVICES.length} services, including Oracle Fusion, software development and staff augmentation`}</ArrowLink></p>
      </Section>

      <Section tone="soft" label="How an integration works">
        <Head title="One message, five stations" lead="What happens between a partner pressing send and your system acting on it. Scroll to follow a load tender through the integration layer." />
        <FlowStory />
      </Section>

      <Section tone="dark" label="Product screens" className="showcase" scroll="expand">
        <Head title="Products you can see working" lead="Each GoHubX product solves one business problem, on screens your teams use every day.">
          <ArrowLink to="/products/">All {PRODUCTS.length} products</ArrowLink>
        </Head>
        <Showcase products={SHOWCASE.map((id) => PRODUCT_BY_ID[id])} />
      </Section>

      <Section label="Product families">
        <Head title={`${PRODUCTS.length} products. Each one solves a single business problem.`} lead="Start with the problem that costs you most, and add products as you need them." />
        <div className="families">
          {FAMILIES.map((f, i) => (
            <Link key={f.id} to={`/products/#${f.id}`} className="family" data-reveal style={{ '--i': i }}>
              <div className="family-head">
                <h3>{f.name}</h3>
                <span className="family-count"><b data-count>{productsIn(f.id).length}</b> {productsIn(f.id).length === 1 ? 'product' : 'products'}</span>
              </div>
              <p>{f.promise}</p>
              <span className="family-list">{productsIn(f.id).map((p) => p.name).join(', ')}</span>
            </Link>
          ))}
        </div>
      </Section>

      <Section tone="soft" label="Why GoTatva">
        <Head title="Why teams choose GoTatva" />
        <ul className="why">
          {WHY.map((w, i) => (
            <li key={w.title} data-reveal style={{ '--i': i }}>
              <h3>{w.title}</h3>
              <p>{w.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section label="Questions">
        <div className="faq-wrap">
          <Head title="Questions we hear first" align="stack" />
          <div className="faq" data-reveal>
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>{f.q}<Icon name="chevron-down" size={20} /></summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>

      {HAS_BLOG && (
        <Section tone="soft" label="From the blog" className="home-blog">
          <div className="post-more-head" data-reveal>
            <h2 className="h2"><Words text="From the blog" /></h2>
            <ArrowLink to="/blog/">All posts</ArrowLink>
          </div>
          <RecentPostsSlider posts={POSTS.slice(0, 6)} />
        </Section>
      )}

      <Closing interest="integration" />
    </>
  )
}
