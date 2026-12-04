import { DATA_SOURCES, MIDDLEWARE, PRODUCT_BY_ID, TRANSPORTS } from '../data/site.js'
import { Button, Chips, Crumbs, Head, Icon, Section } from '../components/ui.jsx'
import LayerStack from '../components/LayerStack.jsx'
import ProductCard from '../components/ProductCard.jsx'
import Closing from '../components/Closing.jsx'
import Words from '../components/Words.jsx'

const PHASES = [
  {
    icon: 'compass', title: 'Design',
    text: 'Integration architecture across your applications and partners: which system owns which data, which message carries it, and what happens when a message fails.',
    points: ['Interface inventory and data ownership', 'Message standards and mappings', 'Error handling and retry rules'],
  },
  {
    icon: 'hammer', title: 'Build',
    text: 'Interfaces, maps and EDI on the platform you choose, tested end to end with the partners and systems on both sides.',
    points: ['Maps, orchestrations and APIs', 'EDI X12 and EDIFACT', 'Partner testing and cut-over'],
  },
  {
    icon: 'radar', title: 'Run',
    text: 'Monitoring and support after go-live, so every message is accounted for and every partner change is handled.',
    points: ['Monitoring and alerting', 'Partner onboarding and changes', 'Upgrades and platform moves'],
  },
]

const CONNECT = [
  { icon: 'network', title: 'Trading partners', text: `Carriers, suppliers and customers, by EDI, ${TRANSPORTS.join(', ').replace(/, ([^,]*)$/, ' or $1')}.` },
  { icon: 'building-2', title: 'Enterprise applications', text: 'ERP, finance and order management systems, through their own APIs and adapters.' },
  { icon: 'truck', title: 'Logistics systems', text: `Transportation and warehouse systems, including ${DATA_SOURCES.filter((s) => !/GoLogix|ERP/.test(s)).join(', ')}.` },
]

const ON_GOHUBX = ['goflow', 'goconnect', 'goedi', 'gomonitor'].map((id) => PRODUCT_BY_ID[id])

export default function Integration() {
  return (
    <>
      <section data-scroll="leave" className="hero band-dark hero-page" aria-labelledby="svc-title">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <Crumbs items={[['Services', '/services/'], ['Business integration']]} />
            <h1 id="svc-title" className="h1"><Words text="Business integration" /></h1>
            <p className="hero-lead">Enterprise integration with EDI, APIs and middleware: we connect your ERP, logistics systems and trading partners, and run the interfaces after go-live.</p>
            <div className="hero-actions">
              <Button to="/contact/?interest=integration">Discuss an integration</Button>
              <Button to="#platforms" kind="ghost" icon="chevron-down">Platforms we work on</Button>
            </div>
          </div>
          <div className="hero-art">
            <LayerStack
              label="Diagram: trading partners, the integration layer and enterprise applications."
              layers={[{ label: 'Trading partners' }, { label: 'Integration layer', tone: 'gold' }, { label: 'Enterprise applications' }]}
            />
          </div>
        </div>
      </section>

      <Section label="Design, build and run">
        <Head title="We design, build and run integrations" lead="One team from the first interface list to the thousandth message after go-live." />
        <ol className="phases">
          {PHASES.map((p, i) => (
            <li key={p.title} data-reveal style={{ '--i': i }}>
              <h3><span className="phase-num" aria-hidden="true">{i + 1}</span>{p.title}</h3>
              <p>{p.text}</p>
              <ul className="ticks">
                {p.points.map((t) => <li key={t}><Icon name="check" size={16} />{t}</li>)}
              </ul>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="platforms" tone="soft" label="Platforms we work on">
        <Head title="On the middleware you already run" lead="We work inside the platforms you have licensed, so your integrations stay where your team can support them." />
        <ul className="platforms">
          {MIDDLEWARE.map((m, i) => (
            <li key={m.name} data-reveal style={{ '--i': i % 3 }}>
              <strong>{m.name}</strong>
              <span>{m.kind}</span>
            </li>
          ))}
        </ul>
        <div className="transports" data-reveal>
          <span>Transports</span>
          <Chips items={TRANSPORTS} />
        </div>
      </Section>

      <Section label="What we connect">
        <Head title="What we connect" lead="Integration is three conversations at once. We handle each one in the format its system expects." />
        <div className="connect3">
          {CONNECT.map((c, i) => (
            <div key={c.title} className="connect-item" data-reveal style={{ '--i': i }}>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="soft" label="Build it on GoHubX">
        <Head title="Or build it on GoHubX, without a middleware project" lead="GoHubX is the integration platform GoTatva engineers. These are the products integration teams start with." />
        <div className="pgrid pgrid-4">
          {ON_GOHUBX.map((p, i) => <ProductCard key={p.id} product={p} style={{ '--i': i }} />)}
        </div>
      </Section>

      <Closing title="Tell us what has to talk to what." interest="integration" cta="Discuss an integration" />
    </>
  )
}
