// Home page, laid out after the December 2026 redesign brief: a photo hero, a numbers card over its edge,
// three ways to work with GoTatva, the operating principle, the GoHubX platform band, logos, the integration
// story, product screens, an about block, the readiness review, questions, the blog and the closing band.
import { Link } from '../router.jsx'
import { COMPANY, DATA_SOURCES, EDI_CYCLE, FAMILIES, MIDDLEWARE, OTM_CAPABILITIES, PRODUCTS, PRODUCT_BY_ID, inWords, listOf, productsIn } from '../data/site.js'
import { ArrowLink, Button, Head, Icon, Section } from '../components/ui.jsx'
import FlowStory from '../components/FlowStory.jsx'
import Closing from '../components/Closing.jsx'
import Statement from '../components/Statement.jsx'
import ReadinessReview from '../components/ReadinessReview.jsx'
import Showcase from '../components/Showcase.jsx'
import Words from '../components/Words.jsx'
import { RecentPostsSlider } from '../components/PostList.jsx'
import { HAS_BLOG, POSTS } from '../blog.js'
import { FOUNDED, HQ, IMPACT, LOCATIONS, ONE_PLATFORM, OPERATING_PRINCIPLE, SERVICES } from '../data/company.js'
import { PartnerLogos } from '../components/Partners.jsx'
import { ABOUT_PHOTO, HOME_PHOTO, PHOTOS, photoFiles } from '../data/photos.js'

const SHOWCASE = ['goparcel', 'gosettle', 'goai', 'goinspect']
const platformNames = productsIn('platform').map((p) => p.name)
const home = photoFiles(HOME_PHOTO)
/** A number from "GoTatva in numbers", as shown there ("40+"). Stops the build if the label is not in IMPACT. */
const stat = (label) => {
  const n = IMPACT.find((i) => i.label === label)
  if (!n) throw new Error(`IMPACT in src/data/company.js has no "${label}"`)
  return `${n.value}${n.plus ? '+' : ''}`
}
const about = photoFiles(ABOUT_PHOTO)

/** The three ways to work with GoTatva, each with what it covers, taken from the lists the rest of the site uses. */
const WAYS = [
  {
    icon: 'cable',
    title: 'Integration services',
    line: 'Interfaces designed, built and run on the middleware you already license.',
    items: MIDDLEWARE.filter((m) => m.name !== 'Oracle OTM').slice(0, 5).map((m) => m.name),
    to: '/services/integration/',
    link: 'Enterprise integration',
  },
  {
    icon: 'route',
    title: 'Oracle OTM',
    line: 'A dedicated practice for the transportation system your freight runs on.',
    items: OTM_CAPABILITIES.filter((c) => c !== 'Oracle OTM'),
    to: '/oracle-otm/',
    link: 'Oracle OTM practice',
  },
  {
    icon: 'layers',
    title: 'GoHubX platform',
    line: `${PRODUCTS.length} products on the platform GoTatva engineers itself.`,
    items: FAMILIES.map((f) => `${f.name}: ${productsIn(f.id).length}`),
    to: '/gohubx/',
    link: 'The GoHubX platform',
  },
]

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
      <section className="hero hero-home" aria-labelledby="hero-title" style={{ '--hero-photo': `url(${home.large})`, '--hero-photo-sm': `url(${home.small})` }}>
        <div className="wrap">
          <div className="hero-copy">
            <p className="hero-kicker">{COMPANY.tagline}</p>
            <h1 id="hero-title" className="h1"><Words text="We connect the systems your supply chain runs on." /></h1>
            <p className="hero-lead">{COMPANY.statement}</p>
            <div className="hero-actions">
              <Button to={COMPANY.booking}>Book a demo</Button>
              <Button to="/gohubx/" kind="ghost">Explore GoHubX</Button>
            </div>
          </div>
          <ol className="lane" aria-label="One load tender, as a GoTatva integration carries it between OTM and a carrier">
            {EDI_CYCLE.map((m, i) => (
              <li key={m.code} className={`lane-msg lane-${m.dir}`} style={{ '--i': i }}>
                <b>EDI {m.code}</b>
                <span>{m.short}</span>
                <small>{m.dir === 'out' ? 'OTM to carrier' : 'Carrier to OTM'}</small>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="proof-band">
        <div className="wrap">
          <dl className="proof-card" aria-label="GoTatva in numbers">
            {IMPACT.slice(0, 4).map((n) => (
              <div key={n.label}>
                <Icon name={n.icon} size={30} />
                <dt>{n.label}</dt>
                <dd>{n.still ? n.value : <span data-count>{n.value}</span>}{n.plus && <><span aria-hidden="true">+</span><span className="sr-only"> or more</span></>}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <Section tone="soft" label="What we do" className="ways-band">
        <Head title="Three ways we keep your supply chain connected" lead={`Founded in ${FOUNDED} and headquartered in ${HQ.place}, with locations in ${listOf(LOCATIONS.filter((l) => !l.hq).map((l) => l.country))}.`} />
        <ul className="ways">
          {WAYS.map((w, i) => (
            <li key={w.title} className="way" data-reveal style={{ '--i': i }}>
              <Icon name={w.icon} size={40} className="way-icon" />
              <h3>{w.title}</h3>
              <p>{w.line}</p>
              <ul className="way-list">
                {w.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <Link to={w.to} className="arrow-link">{w.link}</Link>
            </li>
          ))}
        </ul>
        <p className="tiles-more" data-reveal><ArrowLink to="/services/">{`All ${SERVICES.length} services, including Oracle Fusion, software development and staff augmentation`}</ArrowLink></p>
      </Section>

      <Statement label="Our operating principle" text={OPERATING_PRINCIPLE} />

      <section className="band band-dark platform-band" aria-labelledby="platform-title">
        <div className="wrap">
          <div className="platform-grid">
            <div className="platform-copy">
              <img src="/brand/gohubx-on-dark.webp" alt="GoHubX" width="229" height="40" loading="lazy" />
              <h2 id="platform-title" className="h2"><Words text="One connected platform for every logistics need" /></h2>
              <p>{PRODUCTS.length} business solutions in {inWords(FAMILIES.length).toLowerCase()} families. Each solves one business problem and sells on its own; the Platform family comes with every subscription.</p>
              <div className="hero-actions">
                <Button to="/gohubx/">Explore GoHubX</Button>
                <Button to="/products/" kind="ghost">All {PRODUCTS.length} products</Button>
              </div>
            </div>
            <ul className="platform-families">
              {FAMILIES.map((f, i) => (
                <li key={f.id} data-reveal style={{ '--i': i }}>
                  <Link to={`/products/#${f.id}`}>
                    <Icon name={f.icon} size={26} />
                    <strong>{f.name}</strong>
                    <span>{productsIn(f.id).length} {productsIn(f.id).length === 1 ? 'product' : 'products'}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <ul className="platform-ones" aria-label="What every GoHubX product shares">
            {ONE_PLATFORM.map((o) => (
              <li key={o.label}><Icon name={o.icon} size={30} />{o.label}</li>
            ))}
          </ul>
        </div>
      </section>

      <Section label="Partners and customers" className="logos-band">
        <PartnerLogos level={2} title="Our partners and customers" lead="" />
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

      <Section tone="soft" label="About GoTatva">
        <div className="about">
          <div className="about-copy" data-reveal>
            <Head title="About GoTatva" align="stack" />
            <p>{COMPANY.architecture} {stat('Integration specialists')} integration specialists, {stat('Oracle consultants')} Oracle consultants and {stat('Full-stack developers')} full-stack developers, with {stat('Collective years of experience')} years of experience between them.</p>
            <Button to="/company/" kind="outline">More about GoTatva</Button>
          </div>
          <img className="about-photo" src={about.large} srcSet={`${about.small} 960w, ${about.large} 1920w`} sizes="(min-width: 960px) 50vw, 100vw" alt={PHOTOS[ABOUT_PHOTO].alt} width="1920" height="1280" loading="lazy" decoding="async" data-reveal />
        </div>
        <ul className="values">
          {WHY.map((w, i) => (
            <li key={w.title} data-reveal style={{ '--i': i }}>
              <Icon name={w.icon} size={36} />
              <h3>{w.title}</h3>
              <p>{w.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <ReadinessReview />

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
