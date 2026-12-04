import { Link } from '../router.jsx'
import { COMPANY, FAMILIES, PRODUCTS } from '../data/site.js'
import { HAS_BLOG } from '../blog.js'
import { HAS_TEAM } from '../company.js'
import { HQ, PHONE, SERVICES } from '../data/company.js'

const COLUMNS = [
  {
    title: 'Services',
    links: [['All services', '/services/'], ...SERVICES.map((s) => [s.name, s.href]), ['Industries', '/industries/']],
  },
  {
    title: 'GoHubX',
    links: [['The platform', '/gohubx/'], [`All ${PRODUCTS.length} products`, '/products/'], ...FAMILIES.map((f) => [f.name, `/products/#${f.id}`])],
  },
  {
    title: 'Company',
    links: [['About GoTatva', '/company/'], ['Why GoTatva', '/why-gotatva/'], ...(HAS_TEAM ? [['Meet the team', '/company/team/']] : []), ['Partners and customers', '/company/partners/'], ...(HAS_BLOG ? [['Blog', '/blog/']] : []), ['Careers', '/careers/'], ['Brochures and documentation', '/resources/'], ['Contact', '/contact/']],
  },
]

const LEGAL = [['Privacy', '/privacy/'], ['Terms', '/terms/'], ['Accessibility', '/accessibility/'], ['Site map', '/sitemap/']]

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <img src="/brand/gotatva-on-dark.webp" alt="GoTatva" width="223" height="40" loading="lazy" />
          <p className="footer-tag">{COMPANY.tagline}</p>
          <p>{COMPANY.statement}</p>
          <dl className="footer-contacts">
            <div><dt>New projects</dt><dd><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></dd></div>
            <div><dt>Customer support</dt><dd><a href={`mailto:${COMPANY.support}`}>{COMPANY.support}</a></dd></div>
            <div><dt>Phone</dt><dd><a href={PHONE.href}>{PHONE.label}</a></dd></div>
            <div><dt>Headquarters</dt><dd>{HQ.place}, {HQ.country}</dd></div>
          </dl>
        </div>
        {COLUMNS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2>{c.title}</h2>
            <ul>
              {c.links.map(([label, to]) => <li key={to}><Link to={to}>{label}</Link></li>)}
            </ul>
          </nav>
        ))}
      </div>
      <div className="wrap footer-base">
        <p>© {__BUILD_YEAR__} {COMPANY.legal}. GoHubX is a product of GoTatva.</p>
        <ul className="footer-legal" aria-label="About this site">
          {LEGAL.map(([label, to]) => <li key={to}><Link to={to}>{label}</Link></li>)}
          <li><a href={COMPANY.linkedin}>LinkedIn</a></li>
          {COMPANY.sites.filter((s) => !s.href.includes('gotatva.com')).map((s) => <li key={s.href}><a href={s.href}>{s.label}</a></li>)}
        </ul>
      </div>
    </footer>
  )
}
