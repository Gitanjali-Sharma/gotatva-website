// All six services, then managed services and the Oracle partnership. Content: src/data/company.js.
import { Link } from '../router.jsx'
import { MANAGED, SERVICES } from '../data/company.js'
import { Button, Head, PageHero, Section } from '../components/ui.jsx'
import { OraclePartner } from '../components/Partners.jsx'
import Closing from '../components/Closing.jsx'

export default function ServicesOverview() {
  return (
    <>
      <PageHero
        id="svc-title"
        className="hero-compact"
        title="Services"
        lead="Six ways to work with GoTatva, from a single interface to a full Oracle programme, and the people to run it afterwards."
        actions={<Button to="/contact/">Talk to us about a project</Button>}
      />

      <Section label="Our services" className="band-first">
        <ul className="svc-grid">
          {SERVICES.map((s, i) => (
            <li key={s.id} data-reveal style={{ '--i': i % 3 }}>
              <Link to={s.href} className="svc-card">
                <h2 className="h3">{s.name}</h2>
                <p>{s.line}</p>
                <span className="arrow-link">More about this service</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="soft" label="Managed services">
        <Head title="Managed services" lead="Once a system is live, we can keep it secure, monitored and supported, so your team can focus on the business." />
        <ul className="why why-3">
          {MANAGED.map((m, i) => (
            <li key={m.title} data-reveal style={{ '--i': i }}>
              <h3>{m.title}</h3>
              <p>{m.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section label="Oracle partner">
        <OraclePartner>
          <Link to="/services/oracle-fusion/" className="arrow-link">Oracle Fusion consulting</Link>
        </OraclePartner>
      </Section>

      <Closing title="Tell us what you need." text="Describe the project or the problem, and we will tell you which service fits and who will work on it." />
    </>
  )
}
