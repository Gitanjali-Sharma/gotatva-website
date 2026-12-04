// The service pages that share one layout: Oracle Fusion consulting, software development, WebEDI and
// shipment tracking, and staff augmentation. Facts come from gotatva.com (src/data/company.js).
import { EXPERTISE, ORACLE_APPS, ORACLE_MORE, ORACLE_SERVICES, SERVICE_BY_ID, STAFFING_SKILLS } from '../data/company.js'
import { PRODUCT_BY_ID } from '../data/site.js'
import { Button, Chips, Head, PageHero, Section } from '../components/ui.jsx'
import { OraclePartner } from '../components/Partners.jsx'
import ProductCard from '../components/ProductCard.jsx'
import Closing from '../components/Closing.jsx'

function Points({ items, columns = 3 }) {
  return (
    <ul className={`why why-${columns}`}>
      {items.map((w, i) => (
        <li key={w.title} data-reveal style={{ '--i': i }}>
          <h3>{w.title}</h3>
          <p>{w.text}</p>
        </li>
      ))}
    </ul>
  )
}

const PAGES = {
  'oracle-fusion': {
    lead: 'We implement Oracle Fusion Cloud Applications around the way your business runs, then manage and improve them after go-live.',
    whatTitle: 'What we do',
    what: [
      { title: 'Implementation', text: 'We design and deploy Oracle Fusion Applications for your processes, planned to keep disruption to daily work low.' },
      { title: 'Managed services', text: 'After go-live we monitor the system, apply updates and keep improving it, so it performs as your business grows.' },
      { title: 'Alignment with your goals', text: 'We set up the Fusion suite around your business objectives, so automation removes manual work and cost.' },
    ],
    extra: () => (
      <>
        <Section tone="soft" label="Oracle applications">
          <Head title="The Oracle applications we work with" lead="From finance and HR to supply chain, transport and trade, and the integration and AI services around them." />
          <dl className="apps">
            {ORACLE_APPS.map((a, i) => (
              <div key={a.name} data-reveal style={{ '--i': i % 3 }}>
                <dt>{a.name}</dt>
                <dd>{a.text}</dd>
              </div>
            ))}
          </dl>
        </Section>
        <Section label="Oracle services">
          <Head title="Oracle services" lead="Leveraging Oracle Cloud, we help businesses work faster and spend less, with integration and automation built in." />
          <div className="svc-lists" data-reveal>
            <div>
              <h3>Projects</h3>
              <Chips items={ORACLE_SERVICES} />
            </div>
            <div>
              <h3>Also with Oracle Integration Cloud and on-premise Oracle</h3>
              <Chips items={ORACLE_MORE} />
            </div>
          </div>
          <OraclePartner />
        </Section>
      </>
    ),
    whyTone: 'soft',
    why: [
      { title: 'Experience across Fusion', text: 'Consultants with Oracle Fusion experience from HR to Finance and supply chain management.' },
      { title: 'Fitted to you', text: 'Each implementation is set up for your industry and the way you operate.' },
      { title: 'One team after go-live', text: 'The consultants who implement the system stay to support and improve it.' },
    ],
  },
  software: {
    lead: 'We build software for logistics and operations: from bolt-ons for Oracle applications to complete platforms.',
    whatTitle: 'What we build',
    what: [
      { title: 'Oracle application bolt-ons', text: 'Extensions that add what your Oracle applications do not do out of the box.' },
      { title: 'Data migration tools', text: 'Utilities that move and check data between old and new systems.' },
      { title: 'Logistics tracking systems', text: 'Applications that follow shipments and show their status to the people who need it.' },
      { title: 'E-commerce platforms', text: 'Online commerce, from design to deployment.' },
    ],
    whatColumns: 4,
    extra: () => (
      <Section tone="soft" label="Technologies">
        <Head title="Technologies we build with" lead="The languages, clouds and tools our developers use, by kind of work." />
        <dl className="apps apps-tools">
          {EXPERTISE.map((e, i) => (
            <div key={e.name} data-reveal style={{ '--i': i % 4 }}>
              <dt>{e.name}</dt>
              <dd><strong>{e.tools}</strong>{e.text}</dd>
            </div>
          ))}
        </dl>
      </Section>
    ),
    why: [
      { title: 'We know logistics', text: 'Our developers work on transport and supply chain systems every day, so requirements need less explaining.' },
      { title: 'Built to grow', text: 'Architecture that takes more users, more data and more partners without a rewrite.' },
      { title: 'Product engineers', text: 'The same company builds the GoHubX platform and its products.' },
    ],
  },
  webedi: {
    lead: 'A web portal where your trading partners exchange documents with you, and where everyone can see where each shipment is.',
    whatTitle: 'What it does',
    what: [
      { title: 'Document exchange', text: 'Partners send and receive business documents through one portal, so communication and paperwork are automated.' },
      { title: 'Live shipment status', text: 'Delivery times and delays as they happen, for you and your partners.' },
      { title: 'Better collaboration', text: 'Everyone sees the same updates at the same time, so fewer calls and emails are needed.' },
    ],
    extra: () => (
      <Section tone="soft" label="Related GoHubX products">
        <Head title="On GoHubX" lead="The GoHubX products for EDI, shipment visibility and partner onboarding." />
        <div className="pgrid pgrid-3">
          {['goedi', 'govisibility', 'goonboard'].map((id, i) => PRODUCT_BY_ID[id] && <ProductCard key={id} product={PRODUCT_BY_ID[id]} style={{ '--i': i }} />)}
        </div>
      </Section>
    ),
    why: [
      { title: 'Built for volume', text: 'Designed for high volumes of documents in many formats.' },
      { title: 'Easy to start', text: 'A simple interface that partners can use with little training.' },
      { title: 'Data you can act on', text: 'Real-time information for better logistics decisions.' },
    ],
  },
  staffing: {
    lead: 'Skilled IT professionals who join your team for a short project or a long programme, so you meet deadlines without hiring.',
    whatTitle: 'How it works',
    what: [
      { title: 'Flexible staffing', text: 'Choose from consultants and developers across Oracle, SAP and modern development.' },
      { title: 'Matched to your plan', text: 'People join for the timeline and milestones of your project.' },
      { title: 'More from your team', text: 'Extra capacity for your own team, without the overhead of hiring.' },
    ],
    extra: () => (
      <Section tone="soft" label="Skills">
        <div className="svc-lists" data-reveal>
          <div>
            <Head title="Skills we provide" align="stack" lead="Consultants and developers in these areas, among others." />
            <Chips items={STAFFING_SKILLS} />
          </div>
        </div>
      </Section>
    ),
    why: [
      { title: 'Checked professionals', text: 'We put forward only qualified, experienced people.' },
      { title: 'Quick to start', text: 'People are ready to work with little ramp-up time.' },
      { title: 'Scale when you need', text: 'Add or reduce capacity as the project changes.' },
    ],
  },
}

export default function ServiceDetail({ meta }) {
  const service = SERVICE_BY_ID[meta.service]
  const page = PAGES[meta.service]
  if (!service || !page) throw new Error(`No service page for "${meta.service}"`)
  const Extra = page.extra
  return (
    <>
      <PageHero
        id="svc-title"
        className="hero-compact"
        crumbs={[['Services', '/services/'], [service.name]]}
        title={service.name}
        lead={page.lead}
        actions={<Button to={`/contact/?interest=${service.interest}`}>Talk to us about {service.phrase}</Button>}
      />
      <Section label={page.whatTitle} className="band-first">
        <Head title={page.whatTitle} />
        <Points items={page.what} columns={page.whatColumns || 3} />
      </Section>
      {Extra && <Extra />}
      <Section tone={page.whyTone || 'light'} label="Why GoTatva">
        <Head title={`Why GoTatva for ${service.phrase}`} />
        <Points items={page.why} />
      </Section>
      <Closing title="Tell us about your project." text={`Tell us what you need, and a GoTatva consultant who works on ${service.phrase} will come back to you.`} interest={service.interest} />
    </>
  )
}
