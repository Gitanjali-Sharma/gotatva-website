// Every page on the site, grouped the way the menus group them. Product pages come from the
// brochure list, services from src/data/company.js, and the blog and team links appear once they have
// content, so none of them needs editing this file.
import { Link } from '../router.jsx'
import { FAMILIES, PAGED_PRODUCTS } from '../data/site.js'
import { HAS_BLOG } from '../blog.js'
import { HAS_TEAM } from '../company.js'
import { SERVICES } from '../data/company.js'
import { PageHero } from '../components/ui.jsx'

const GROUPS = [
  { title: 'GoTatva', links: [['Home', '/'], ['About GoTatva', '/company/'], ['Why GoTatva', '/why-gotatva/'], ...(HAS_TEAM ? [['Meet the team', '/company/team/']] : []), ['Partners and customers', '/company/partners/'], ['Industries', '/industries/'], ...(HAS_BLOG ? [['Blog', '/blog/']] : []), ['Careers', '/careers/'], ['Contact', '/contact/']] },
  { title: 'Services', links: [['All services', '/services/'], ...SERVICES.map((s) => [s.name, s.href])] },
  { title: 'GoHubX', links: [['The GoHubX platform', '/gohubx/'], ['All products', '/products/'], ['Brochures and documentation', '/resources/']] },
  { title: 'About this site', links: [['Privacy notice', '/privacy/'], ['Terms of use', '/terms/'], ['Accessibility statement', '/accessibility/'], ['Site map', '/sitemap/']] },
]

export default function Sitemap() {
  const families = FAMILIES.map((f) => ({ ...f, items: PAGED_PRODUCTS.filter((p) => p.family === f.id) })).filter((f) => f.items.length)
  return (
    <>
      <PageHero id="sm-title" className="hero-compact" title="Site map" lead="Every page on gotatva.com." />
      <section className="band band-light band-first" aria-label="Pages">
        <div className="wrap sitemap">
          {GROUPS.map((g) => (
            <section key={g.title} aria-labelledby={`sm-${g.title}`}>
              <h2 id={`sm-${g.title}`}>{g.title}</h2>
              <ul>{g.links.map(([label, to]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
            </section>
          ))}
          <section className="sitemap-products" aria-labelledby="sm-products">
            <h2 id="sm-products">Product pages</h2>
            <div className="sitemap-families">
              {families.map((f) => (
                <div key={f.id}>
                  <h3>{f.name}</h3>
                  <ul>{f.items.map((p) => <li key={p.id}><Link to={p.href}>{p.name}</Link></li>)}</ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      </section>
    </>
  )
}
