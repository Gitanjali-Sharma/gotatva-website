import { Link } from '../router.jsx'
import { COMPANY, PRODUCTS, TEAMS } from '../data/site.js'
import { FOUNDED, LOCATIONS, PHONE, PRINCIPLES, PURPOSE, SERVICES } from '../data/company.js'
import { LEADERSHIP } from '../company.js'
import { ArrowLink, Button, Head, Section } from '../components/ui.jsx'
import { PeopleGrid } from '../components/People.jsx'
import { Impact, OraclePartner, PartnerLogos } from '../components/Partners.jsx'
import Closing from '../components/Closing.jsx'
import Words from '../components/Words.jsx'



export default function Company() {
  const others = PRODUCTS.length - 1
  return (
    <>
      <section data-scroll="leave" className="hero band-dark hero-page hero-company" aria-labelledby="co-title">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1 id="co-title" className="h1"><Words text="An integration, technology and consulting company" /></h1>
            <p className="hero-lead">{COMPANY.statement}</p>
            <div className="hero-actions">
              {LEADERSHIP.length > 0 && <Button to="/company/team/">Meet the team</Button>}
              <Button to="/careers/" kind="ghost">Careers</Button>
            </div>
          </div>
          <div className="hero-art">
            <figure className="tiers" aria-label={COMPANY.architecture}>
              <div className="tier tier-1"><img src="/brand/gotatva-on-dark.webp" alt="" width="190" height="34" /><span>The company</span></div>
              <div className="tier tier-2"><img src="/brand/gohubx-on-dark.webp" alt="" width="171" height="30" /><span>The platform</span></div>
              <div className="tier tier-3">
                <span className="tier-products"><b>GoLogix</b> and {others} more products</span>
                <span>On the platform</span>
              </div>
              <figcaption>{COMPANY.architecture}</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <Section label="GoTatva in numbers">
        <Head title="GoTatva in numbers" lead={`Founded in ${FOUNDED}, headquartered in Hyderabad, with locations in ${LOCATIONS.filter((l) => !l.hq).map((l) => l.country).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`} />
        <Impact />
      </Section>

      <Section tone="soft" label="Mission, vision and values">
        <Head title="Why we do it" lead="Our mission, our vision and the values behind the way we work." />
        <div className="purpose">
          {PURPOSE.map((p, i) => (
            <div key={p.title} data-reveal style={{ '--i': i }}>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
              <ul className="purpose-list">{p.points.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          ))}
        </div>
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

      <Section tone="soft" label="Services">
        <Head title={`${SERVICES.length} services, one team`} lead={`Consultants who integrate and run the systems you have, and engineers who build GoHubX, the platform that connects them, and its ${PRODUCTS.length} ready-made products for logistics, trade and Oracle OTM.`} />
        <div className="tiles tiles-6">
          {SERVICES.map((p, i) => (
            <Link key={p.href} to={p.href} className="tile tile-plain" data-reveal style={{ '--i': i % 3 }}>
              <h3>{p.name}</h3>
              <p>{p.line}</p>
              <span className="arrow-link">More about {p.phrase}</span>
            </Link>
          ))}
        </div>
      </Section>

      <Section label="Partners and customers">
        <PartnerLogos />
        <OraclePartner />
      </Section>

      <Section tone="soft" label="How we work">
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

      <Section label="Company details">
        <div className="co-details">
          <div data-reveal>
            <h2 className="h3">Company details</h2>
            <dl className="facts-list">
              <div><dt>Legal name</dt><dd>{COMPANY.legal}</dd></div>
              <div><dt>Founded</dt><dd>{FOUNDED}</dd></div>
              <div><dt>Headquarters</dt><dd>{LOCATIONS.filter((l) => l.hq).map((l) => `${l.place}, ${l.region}, ${l.country}`)}</dd></div>
              <div><dt>Locations</dt><dd>{LOCATIONS.filter((l) => !l.hq).map((l) => <span key={l.place}>{l.place}, {l.country}</span>)}</dd></div>
              <div><dt>Phone</dt><dd><a href={PHONE.href}>{PHONE.label}</a></dd></div>
              <div><dt>Websites</dt><dd>{COMPANY.sites.map((s) => <a key={s.href} href={s.href}>{s.label}</a>)}</dd></div>
              <div><dt>New projects</dt><dd><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></dd></div>
              <div><dt>Customer support</dt><dd><a href={`mailto:${COMPANY.support}`}>{COMPANY.support}</a></dd></div>
              <div><dt>LinkedIn</dt><dd><a href={COMPANY.linkedin}>GoTatva Software Consulting</a></dd></div>
            </dl>
          </div>
          <div className="co-join" data-reveal style={{ '--i': 1 }}>
            <h2 className="h3">Work at GoTatva</h2>
            <p>{TEAMS.map((t) => t.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}: see the work each team does and how to apply.</p>
            <div className="co-join-actions">
              <Button to="/careers/" kind="ink">Careers</Button>
              <ArrowLink to="/industries/">Who we work with</ArrowLink>
            </div>
          </div>
        </div>
      </Section>

      <Closing title="Work with GoTatva." text="Whether it is one interface, an Oracle OTM programme or a GoHubX product, start with a conversation." />
    </>
  )
}
