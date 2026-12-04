// Why GoTatva: the reasons to work with GoTatva, each with the page that backs it up, then the
// numbers, the leadership, the services and products, how we work and who we work with.
// Every fact comes from src/data (company.js, site.js) and the team content files; counts are
// read from those lists, never typed here.
import { Link } from '../router.jsx'
import { FAMILIES, MIDDLEWARE, PRODUCTS, listOf, productsIn } from '../data/site.js'
import { FOUNDED, HQ, IMPACT, LOCATIONS, PRINCIPLES, SERVICES } from '../data/company.js'
import { HAS_TEAM, LEADERSHIP } from '../company.js'
import { ArrowLink, Button, Head, PageHero, Section } from '../components/ui.jsx'
import { Impact, OraclePartner, PartnerLogos } from '../components/Partners.jsx'
import { PeopleGrid } from '../components/People.jsx'
import Closing from '../components/Closing.jsx'

/** A number from "GoTatva in numbers", as it reads on the page ("627+"). Stops the build if the label is gone. */
function stat(label) {
  const n = IMPACT.find((i) => i.label === label)
  if (!n) throw new Error(`Why GoTatva: no number labelled "${label}" in IMPACT (src/data/company.js)`)
  return `${n.value}${n.plus ? '+' : ''}`
}

const middleware = MIDDLEWARE.filter((m) => !/OTM|EDI|API/.test(m.name)).map((m) => m.name)
const elsewhere = LOCATIONS.filter((l) => !l.hq).map((l) => l.country)

const REASONS = [
  {
    title: 'Your middleware, or ours',
    text: `We design, build and run integrations on the middleware you already pay for: ${listOf(middleware)}. When you want a platform instead, GoHubX is ours.`,
    link: ['/services/integration/', 'Business integration'],
  },
  {
    title: 'Consultants and product engineers in one company',
    text: `The consultants on your project work alongside the engineers who build GoHubX and its ${PRODUCTS.length} products. When a project needs a connector, a screen or a tool, the product team is part of the same company, not a vendor you raise a ticket with.`,
    link: ['/gohubx/', 'The GoHubX platform'],
  },
  {
    title: 'Oracle OTM, end to end',
    text: `From planning to freight payment: implementation, on-premise upgrades, configuration, carrier connectivity and support, with ${stat('TL and LTL carrier integrations')} TL and LTL carrier integrations behind us.`,
    link: ['/oracle-otm/', 'Oracle OTM'],
  },
  {
    title: 'Across Oracle, not only OTM',
    text: `${stat('Oracle consultants')} Oracle consultants who implement and run Oracle Fusion Cloud, from Finance and HR to supply chain and trade.`,
    link: ['/services/oracle-fusion/', 'Oracle Fusion consulting'],
  },
  {
    title: 'Experience on every project',
    text: `${stat('Collective years of experience')} collective years of experience across ${stat('Integration specialists')} integration specialists, ${stat('Oracle consultants')} Oracle consultants and ${stat('Full-stack developers')} full-stack developers.`,
    link: HAS_TEAM ? ['/company/team/', 'Meet the team'] : ['/careers/', 'The work each team does'],
  },
  {
    title: 'The same team after go-live',
    text: 'The people who build your integration can keep it secure, monitored and supported afterwards, as a managed service.',
    link: ['/services/', 'Services and managed services'],
  },
]

export default function WhyGoTatva() {
  return (
    <>
      <PageHero
        id="why-title"
        className="hero-compact"
        title="Why GoTatva"
        lead="Consultants who work on the systems you already run, and the engineers who build GoHubX, in one company. One team from the first design to support after go-live."
        actions={
          <>
            <Button to="/contact/">Talk to us about a project</Button>
            {HAS_TEAM && <Button to="/company/team/" kind="ghost">Meet the team</Button>}
          </>
        }
      />

      <Section label="What you get with GoTatva" className="band-first">
        <Head title="What you get with GoTatva" />
        <ul className="reasons">
          {REASONS.map((r, i) => (
            <li key={r.title} data-reveal style={{ '--i': i % 3 }}>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
              <ArrowLink to={r.link[0]}>{r.link[1]}</ArrowLink>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="soft" label="GoTatva in numbers">
        <Head title="GoTatva in numbers" lead={`Founded in ${FOUNDED}, headquartered in ${HQ.place}, with locations in ${listOf(elsewhere)}.`} />
        <Impact />
      </Section>

      {LEADERSHIP.length > 0 && (
        <Section label="Leadership">
          <div className="post-more-head" data-reveal>
            <h2 className="h2">Leadership</h2>
            <ArrowLink to="/company/team/">Meet the team</ArrowLink>
          </div>
          <PeopleGrid people={LEADERSHIP} size="lead" showExpertise />
        </Section>
      )}

      <Section tone="soft" label="Services and products">
        <Head title="Services and products" lead="Services when you need people, products when you need software, and both on one project when it needs both." />
        <div className="offer">
          <div data-reveal>
            <h3 className="offer-title"><Link to="/services/">{SERVICES.length} services</Link></h3>
            <ul className="offer-list">
              {SERVICES.map((s) => (
                <li key={s.id}>
                  <Link to={s.href}>{s.name}</Link>
                  <span>{s.short}</span>
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal style={{ '--i': 1 }}>
            <h3 className="offer-title"><Link to="/products/">{PRODUCTS.length} GoHubX products</Link></h3>
            <ul className="offer-list">
              {FAMILIES.map((f) => (
                <li key={f.id}>
                  <Link to={`/products/#${f.id}`}>{f.name} <em>{productsIn(f.id).length}</em></Link>
                  <span>{f.promise}.</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section label="How we work">
        <Head title="How we work" lead="The rules our consultants, product pages and brochures follow." />
        <ul className="why">
          {PRINCIPLES.map((w, i) => (
            <li key={w.title} data-reveal style={{ '--i': i }}>
              <h3>{w.title}</h3>
              <p>{w.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="soft" label="Partners and customers">
        <PartnerLogos />
        <OraclePartner>
          <ArrowLink to="/services/oracle-fusion/">Oracle Fusion consulting</ArrowLink>
        </OraclePartner>
      </Section>

      <Closing title="See whether GoTatva fits your project." text="Tell us which systems and partners are involved, and a consultant who works on them will come back to you." />
    </>
  )
}
