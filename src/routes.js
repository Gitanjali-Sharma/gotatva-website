import { COMPANY, FAMILIES, PAGED_PRODUCTS, PRODUCTS, PRODUCT_BY_ID, SEARCH_TITLES } from './data/site.js'
import { POSTS, POST_BY_SLUG } from './blog.js'
import { PERSON_BY_SLUG, TEAM } from './company.js'
import { SERVICES } from './data/company.js'

// Search results show about 60 characters of a title.
const TITLE_MAX = 60

/** A product page title that fits in search results: the product's own line when it fits, else its search title. */
function productTitle(p) {
  const line = p.line.replace(/\.$/, '')
  const options = [`${p.name}: ${line} | GoHubX by GoTatva`, `${p.name}: ${line} | GoHubX`, SEARCH_TITLES[p.id] && `${SEARCH_TITLES[p.id]} | GoHubX`]
  return options.find((t) => t && t.length <= TITLE_MAX) || `${p.name} | GoHubX by GoTatva`
}

const clip = (s, n = 158) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(' ', n - 1))}…`)

const PAGES = {
  '/': {
    page: 'home',
    title: 'GoTatva: enterprise integration, Oracle OTM and GoHubX',
    description: 'GoTatva designs, builds and runs integrations between enterprise applications, logistics systems and trading partners, on your middleware or on GoHubX.',
  },
  '/services/': {
    page: 'services',
    title: 'Services: integration, Oracle, software, staffing | GoTatva',
    description: 'Business integration, Oracle OTM, Oracle Fusion, software development, WebEDI and staff augmentation, with managed services after go-live.',
  },
  '/services/integration/': {
    page: 'integration',
    title: 'Business integration and EDI | GoTatva',
    description: 'Integration on GoHubX, Oracle Integration Cloud, SOA Suite, MuleSoft, SAP PI/PO, IBM Sterling and Justransform, with EDI X12 and EDIFACT.',
  },
  '/services/oracle-fusion/': {
    page: 'service',
    service: 'oracle-fusion',
    title: 'Oracle Fusion consulting | GoTatva',
    description: 'Implementation and managed services for Oracle Fusion Cloud: ERP, SCM, Finance, HCM, GTM, OIC, VBCS and Oracle AI Agents, from an Oracle partner.',
  },
  '/services/software-development/': {
    page: 'service',
    service: 'software',
    title: 'Software development | GoTatva',
    description: 'Oracle application bolt-ons, data migration tools, logistics tracking systems and e-commerce platforms, built with Java, Python, React and the major clouds.',
  },
  '/services/webedi-tracking/': {
    page: 'service',
    service: 'webedi',
    title: 'WebEDI and shipment tracking | GoTatva',
    description: 'A web portal where trading partners exchange documents with you and see live shipment status, delivery times and delays.',
  },
  '/services/staff-augmentation/': {
    page: 'service',
    service: 'staffing',
    title: 'Staff augmentation: Oracle, SAP and developers | GoTatva',
    description: 'Consultants in Oracle Integration Cloud, SAP PO, Java, Python, Oracle DBA and Oracle Apps DBA who join your team for a project or for the long term.',
  },
  '/company/team/': {
    page: 'team',
    title: 'Meet the team | GoTatva',
    description: 'The people who lead GoTatva, the integration, technology and consulting company behind the GoHubX platform.',
  },
  '/oracle-otm/': {
    page: 'otm',
    title: 'Oracle OTM and logistics integration | GoTatva',
    description: 'Integration architecture, carrier connectivity, EDI 204, 990, 214 and 210, rates and master data, OTM migration and GoBeyond-OTM products for Oracle OTM.',
  },
  '/gohubx/': {
    page: 'gohubx',
    title: 'GoHubX integration platform | GoTatva',
    description: `GoHubX connects, orchestrates and automates: integration, connectors, EDI, monitoring and security under ${PRODUCTS.length} products for logistics, trade, AI and Oracle OTM.`,
  },
  '/products/': {
    page: 'products',
    title: `All ${PRODUCTS.length} GoHubX products | GoTatva`,
    description: `Browse and search ${PRODUCTS.length} GoHubX products in ${FAMILIES.length} families: logistics, trade and compliance, intelligence, GoBeyond-OTM, connect and platform.`,
  },
  '/industries/': {
    page: 'industries',
    title: 'Industries: shippers, carriers, 3PLs and OTM teams | GoTatva',
    description: 'Integration services and GoHubX products for shippers, manufacturers, carriers, 3PLs, forwarders, distribution centres, importers and Oracle OTM teams.',
  },
  '/resources/': {
    page: 'resources',
    title: 'Brochures and documentation | GoTatva',
    description: `Download the GoHubX portfolio, platform and GoBeyond-OTM brochures, a brochure for each of ${PAGED_PRODUCTS.length} products, and find the GoHubX documentation.`,
  },
  '/careers/': {
    page: 'careers',
    title: 'Careers at GoTatva',
    description: 'Integration consultants, Oracle OTM consultants and GoHubX engineers: the work each GoTatva team does, and how to apply.',
  },
  '/privacy/': {
    page: 'privacy',
    title: 'Privacy notice | GoTatva',
    description: 'What gotatva.com collects, and what GoTatva does with the information you send us.',
  },
  '/terms/': {
    page: 'terms',
    title: 'Terms of use | GoTatva',
    description: 'The terms for using gotatva.com and its brochures: the information on the site, names and trademarks, using the content and links.',
  },
  '/accessibility/': {
    page: 'accessibility',
    title: 'Accessibility statement | GoTatva',
    description: 'How GoTatva makes gotatva.com usable for everyone, what we test, known limitations and how to report a problem.',
  },
  '/sitemap/': {
    page: 'sitemap',
    title: 'Site map | GoTatva',
    description: 'Every page on gotatva.com: services, Oracle OTM, the GoHubX platform and products, industries, the team, careers and contact.',
  },
  '/blog/': {
    page: 'blog',
    title: 'Blog | GoTatva',
    description: 'Posts from the GoTatva team on enterprise integration, Oracle OTM, EDI and the GoHubX platform.',
  },
  '/company/partners/': {
    page: 'partners',
    title: 'Partners and customers | GoTatva',
    description: 'The partners and customers GoTatva works with, and our Oracle partnership: Oracle OTM, SCM, GTM and OCI implementation, consulting and support.',
  },
  '/why-gotatva/': {
    page: 'why',
    title: 'Why GoTatva: integration, Oracle and GoHubX in one team',
    description: 'Any middleware or GoHubX, Oracle OTM and Fusion depth, and consultants and product engineers in one company, with the numbers and people behind them.',
  },
  '/company/': {
    page: 'company',
    title: 'About GoTatva | Integration, technology and consulting',
    description: 'GoTatva is an integration, technology and consulting company, and the builder of the GoHubX integration platform.',
  },
  '/contact/': {
    page: 'contact',
    title: 'Contact GoTatva',
    description: `Talk to GoTatva about an integration, Oracle OTM or a GoHubX product. Write to ${COMPANY.email}.`,
  },
}

const NOT_FOUND = { page: 'notfound', title: 'Page not found | GoTatva', description: 'This page does not exist on gotatva.com.' }

/** The page and its meta for a path; product pages come from the brochure copy, blog posts from content/blog. */
export function metaFor(path) {
  if (PAGES[path]) return { path, ...PAGES[path] }
  const m = path.match(/^\/products\/([a-z0-9-]+)\/$/)
  const product = m && PRODUCT_BY_ID[m[1]]
  if (product?.brochure) {
    return {
      path,
      page: 'product',
      productId: product.id,
      title: productTitle(product),
      description: clip(product.brochure.intro),
    }
  }
  const t = path.match(/^\/company\/team\/([a-z0-9-]+)\/$/)
  const person = t && PERSON_BY_SLUG[t[1]]
  if (person) {
    return { path, page: 'person', slug: person.slug, title: `${person.name}, ${person.role} | GoTatva`, description: clip(person.summary), person }
  }
  const b = path.match(/^\/blog\/([a-z0-9-]+)\/$/)
  const post = b && POST_BY_SLUG[b[1]]
  if (post) {
    return { path, page: 'post', slug: post.slug, title: `${post.title} | GoTatva`, description: clip(post.summary), post }
  }
  return { path, ...NOT_FOUND }
}

/** Every path the prerender script writes, plus the 404 page. */
export const allPaths = () => [...Object.keys(PAGES), ...PAGED_PRODUCTS.map((p) => p.href), ...POSTS.map((p) => p.path), ...TEAM.map((p) => p.path)]

// Every service in src/data/company.js has a page here, so a new service cannot be left without one.
for (const s of SERVICES) if (!PAGES[s.href]) throw new Error(`Service "${s.name}" links to ${s.href}, which has no page in src/routes.js`)
