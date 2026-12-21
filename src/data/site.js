// Every fact on the site comes from here. Product copy is generated from the GoHubX repo
// (brochures.json); company copy is taken from GoTatva's capability statement and OTM brochure covers.
// Counts are derived from the lists, never typed, so they cannot drift apart.
import data from './brochures.json'
import { CONNECTORS, PROJECTS, SOLUTIONS } from './company.js'

export const COMPANY = {
  name: 'GoTatva',
  // Legal name, support address, LinkedIn page and documentation site: GT-GoHubX documentation/brand.ts.
  legal: 'GoTatva Software Consulting LLP',
  tagline: 'Integration · Technology · Consulting',
  email: data.contact.email,
  // Careers messages (the contact form's Careers topic and the Careers page) go to HR, not sales.
  careers: 'hr@gotatva.com',
  support: 'support@gotatva.com',
  linkedin: 'https://www.linkedin.com/company/gotatva-scl/',
  docs: 'https://docs.gohubx.cloud',
  // GoTatva's Microsoft Bookings page, from the GoTatva customer email of December 2026. Every "Book a demo"
  // and "Book your review" button on the site opens it.
  booking: 'https://bookings.cloud.microsoft/bookwithme/user/3c00e25c2d914463bfaae932789df3cf%40gotatva.com',
  sites: [
    { label: 'gotatva.com', href: 'https://gotatva.com' },
    { label: 'gohubx.cloud', href: 'https://gohubx.cloud' },
  ],
  statement:
    'GoTatva designs, builds and runs integrations between enterprise applications, logistics systems and trading partners: on the middleware our clients already use, and on GoHubX, the integration platform we engineer ourselves.',
  architecture: 'GoTatva is the company, GoHubX the platform, GoLogix the logistics product on it.',
}

export const MIDDLEWARE = [
  { name: 'Oracle Integration Cloud', kind: 'Cloud integration' },
  { name: 'Oracle SOA Suite', kind: 'Service-oriented integration' },
  { name: 'Oracle OTM', kind: 'Transportation management' },
  { name: 'MuleSoft', kind: 'API-led integration' },
  { name: 'SAP PI/PO', kind: 'SAP process integration' },
  { name: 'IBM Sterling', kind: 'B2B and EDI gateway' },
  { name: 'Justransform', kind: 'B2B and EDI network' },
  { name: 'EDI X12 and EDIFACT', kind: 'Message standards' },
  { name: 'REST and SOAP APIs', kind: 'Web services' },
]

export const TRANSPORTS = ['AS2', 'SFTP', 'API']

export const OTM_CAPABILITIES = ['Oracle OTM', 'Carrier connectivity', 'EDI 204, 990, 214 and 210', 'Rates and master data', 'OTM migration', 'GoBeyond-OTM products']

/** The X12 tender cycle between a shipper's OTM and a carrier, with the standard transaction set names. */
export const EDI_CYCLE = [
  { code: '204', name: 'Motor Carrier Load Tender', short: 'Load tender', dir: 'out', text: 'OTM offers the load to the carrier.' },
  { code: '990', name: 'Response to a Load Tender', short: 'Tender response', dir: 'in', text: 'The carrier accepts or declines it.' },
  { code: '214', name: 'Transportation Carrier Shipment Status Message', short: 'Shipment status', dir: 'in', text: 'Pickup, in transit, delivered: the shipment in OTM moves with it.' },
  { code: '210', name: 'Motor Carrier Freight Details and Invoice', short: 'Freight invoice', dir: 'in', text: 'The carrier bills the load, ready for freight audit and payment.' },
]

/** The five product families, as in the GoHubX Products Overview of December 2026: `promise` is the family's
 *  tagline there. `summary` says what the family covers, after the GoTatva customer email of December 2026;
 *  it names no counts, because the counts come from the product lists below. */
export const FAMILIES = [
  { id: 'logistics', name: 'Logistics', promise: 'Ship on time, at the right cost', summary: 'Parcel, freight audit, dispatch, yard and shipment visibility.', icon: 'truck' },
  { id: 'intelligence', name: 'Intelligence and trade', promise: 'More work done, fewer surprises', summary: 'AI that reads invoices, BOLs and PODs, dashboards on your own numbers, and your duty and tariff exposure.', icon: 'sparkles' },
  { id: 'otm', name: 'GoBeyond-OTM', promise: 'More from the Oracle OTM you already pay for', summary: 'Health checks, rates, master data, migration and a control tower for the Oracle OTM you already run.', icon: 'layers' },
  { id: 'connect', name: 'Connect', promise: 'Integration without a new project each time', summary: 'Integration, EDI and partner onboarding, with ready carrier and ERP connections.', icon: 'plug' },
  { id: 'platform', name: 'Platform', promise: 'Included with every subscription', summary: 'Monitoring, audit trail, low-code changes and one support desk, included.', icon: 'shield-check' },
]

const MODULES = Object.fromEntries((data.platform.modules || []).map((m) => [m.name, m]))
const CATALOGUE = Object.fromEntries(data.catalogue.map((c) => [c.id, c]))
const BROCHURES = Object.fromEntries(data.products.map((p) => [p.id, p]))

// Lines for products without a catalogue entry, from the GoHubX module taglines.
const MODULE_LINES = {
  'shipper-portal': ['Shipper portal', 'Your shipments, labels and delivery papers, and a way to report a problem.'],
  goiq: ['GoIQ', 'Value, volumes and anomalies at a glance.'],
  goflow: ['GoFlow', 'Integrations, workflows and mappings.'],
  goconnect: ['GoConnect', 'Plug and play connectors for every carrier, ERP and OTM connection.'],
  goedi: ['GoEDI', 'EDI without a middleware project.'],
  gomonitor: ['GoMonitor', 'Did it go through? Every transmission, transaction and alert in one place.'],
  gotrustshield: ['GoTrustShield', 'Security and compliance in one place.'],
  gostudio: ['GoStudio', 'Build screens, forms and logic without code, plus the everyday dev tools.'],
  godocs: ['GoDocs', 'Documents, e-signature envelopes, to-dos and the issue tracker every application uses.'],
  goassured: ['GoAssured', 'Everything the customer touches after go-live: one help centre, one ticket queue, one status page.'],
  gorelease: ['GoRelease', 'Quality gates, deployment, the project plan and who is on which release.'],
}

const ORDER = {
  logistics: ['gologix', 'goparcel', 'gosettle', 'gofuel', 'godispatch', 'goyms', 'govisibility', 'gocontrol', 'shipper-portal'],
  intelligence: ['goai', 'goiq', 'gotariff'],
  otm: ['goinspect', 'gocontract', 'gomaster', 'gomigratepro', 'goobject', 'goocean', 'otmtoolkit', 'otmcontroltower', 'gosupplydesk'],
  connect: ['goflow', 'goconnect', 'goedi', 'goonboard'],
  platform: ['gomonitor', 'gotrustshield', 'gostudio', 'godocs', 'goassured', 'gorelease'],
}

function buildProduct(id, family) {
  const brochure = BROCHURES[id]
  const cat = CATALOGUE[id]
  const mod = MODULE_LINES[id]
  const name = brochure?.name || cat?.name || mod?.[0]
  const line = cat?.line || mod?.[1]
  if (!name || !line) throw new Error(`Product ${id} has no name or line in brochures.json or MODULE_LINES`)
  return {
    id,
    name,
    family,
    line,
    detail: MODULES[name]?.text || null,
    brochure: brochure || null,
    href: brochure ? `/products/${id}/` : null,
    pdf: brochure ? `/downloads/brochures/${id}.pdf` : null,
  }
}

/** Short page titles for search results, for products whose own line is too long for one.
 *  Each says what the product does in the words of its brochure. */
export const SEARCH_TITLES = {
  goparcel: 'GoParcel: parcel carrier integration',
  gofuel: 'GoFuel: fuel prices and fuel surcharges',
  gotariff: 'GoTariff: duty and tariff exposure',
  goonboard: 'GoOnboard: supplier and carrier onboarding',
  goinspect: 'GoInspect: OTM health and environment checks',
  gocontract: 'GoContract: rates and allocations into OTM',
  gomaster: 'GoMaster: OTM master data from workbooks',
  gomigratepro: 'GoMigratePro: OTM migration planning',
  goobject: 'GoObject: custom objects and forms for OTM',
  goocean: 'GoOcean: ocean sailings and cut-offs',
  otmcontroltower: 'OTM Control Tower: shipments on one screen',
  gosupplydesk: 'GoSupplyDesk: supplier readiness into OTM',
  otmtoolkit: 'OTM Expert toolkit for OTM consultants',
}

const unmatched = [...FAMILIES.map((f) => f.id).filter((id) => !ORDER[id]), ...Object.keys(ORDER).filter((id) => !FAMILIES.some((f) => f.id === id))]
if (unmatched.length) throw new Error(`FAMILIES and ORDER in src/data/site.js must name the same families; these appear in only one: ${unmatched.join(', ')}`)

export const PRODUCTS = FAMILIES.flatMap((f) => ORDER[f.id].map((id) => buildProduct(id, f.id)))
export const PRODUCT_BY_ID = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]))
export const PAGED_PRODUCTS = PRODUCTS.filter((p) => p.brochure)
export const familyOf = (id) => FAMILIES.find((f) => f.id === id)
export const productsIn = (familyId) => PRODUCTS.filter((p) => p.family === familyId)

/** Where each product's data can come from: the products sell separately. */
export const DATA_SOURCES = data.sources

export const PLATFORM_LAYERS = data.platform.layers
export const PLATFORM_MODULES = data.platform.modules || []

/** A count as a word, for headings such as "Five families": derived counts read naturally and still cannot drift. */
const NUMBER_WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve']
export const inWords = (n) => NUMBER_WORDS[n] || String(n)

/** "GoTatva experience and capabilities at a glance", as in the GoHubX Products Overview (December 2026).
 *  Kept here, beside the families it counts. Shown on the home page's numbers card and in "GoTatva in numbers". `plus` shows the number as a minimum,
 *  `still` shows the value as written, `note` is the line under the label and `icon` the picture on the home card. */
export const IMPACT = [
  { value: SOLUTIONS, plus: true, label: 'Business solutions', note: `Across ${inWords(FAMILIES.length).toLowerCase()} solution families`, icon: 'layers' },
  { value: CONNECTORS.carriers, plus: true, label: 'Prebuilt carrier connectors', note: 'Across TL/LTL, ocean, air and rail', icon: 'truck' },
  { value: CONNECTORS.telematics, plus: true, label: 'Prebuilt telematics providers', note: 'Ready to connect across fleets', icon: 'radio-tower' },
  { value: PROJECTS.total, plus: true, label: 'Integration project experience', note: `Including ${PROJECTS.otm}+ Oracle OTM projects`, icon: 'clipboard-check' },
  { value: 'ISO & SOC 2', still: true, label: 'Security readiness', note: 'ISO and SOC 2 readiness, so customer data stays secure', icon: 'shield-check' },
]

/** "a, b and c" */
export const listOf = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`)

/** The overview brochures GoTatva gives out (December 2026 editions, supplied as finished PDFs rather than built
 *  from the GoHubX repo). The contact page, the GoHubX page and the Resources page list them in this order;
 *  pages that link one brochure find it by `id`, so titles and files can change without breaking them. */
export const DOWNLOADS = [
  { id: 'portfolio', title: 'GoHubX product portfolio', file: '/downloads/brochures/gohubx-product-portfolio.pdf', note: 'Every GoHubX product and the business problem each one solves' },
  { id: 'capabilities', title: 'GoTatva capability statement', file: '/downloads/brochures/gotatva-capability-statement.pdf', note: 'Enterprise integration and consulting: platforms, services, people and delivery' },
  { id: 'otm', title: 'Oracle OTM and logistics integration', file: '/downloads/brochures/gotatva-oracle-otm-solutions.pdf', note: 'OTM integration, carrier connectivity and the GoBeyond-OTM products' },
]

/** Earlier overview brochures built from the GoHubX repo. The Resources page still offers them. */
export const MORE_DOWNLOADS = [
  { id: 'platform', title: 'GoHubX integration platform', file: '/downloads/brochures/gohubx-platform.pdf', note: 'Connect, orchestrate, automate' },
  { id: 'gobeyond-otm', title: 'GoBeyond-OTM', file: '/downloads/brochures/gobeyond-otm.pdf', note: 'Products for Oracle OTM' },
]

/** One overview brochure by its `id`. A missing id stops the build, so a page never links a brochure that is gone. */
export function download(id) {
  const d = DOWNLOADS.find((x) => x.id === id)
  if (!d) throw new Error(`No brochure with id "${id}" in DOWNLOADS (src/data/site.js)`)
  return d
}

export const contactHref = (interest, product) => {
  const q = new URLSearchParams()
  if (interest) q.set('interest', interest)
  if (product) q.set('product', product)
  const s = q.toString()
  return `/contact/${s ? `?${s}` : ''}`
}

/** The date the privacy notice, terms and accessibility statement were last reviewed. */
export const LEGAL_UPDATED = '21 December 2026'

/**
 * Who the products and services are for. Each business type lists the services that apply to it and the
 * products that serve it; the page quotes each product brochure's own "Who it is for" line next to it.
 */
export const SEGMENTS = [
  {
    id: 'shippers',
    name: 'Shippers and manufacturers',
    moves: 'Orders leave the ERP, become shipments and load tenders, come back as status updates and end as freight invoices to check and pay.',
    services: ['integration', 'otm'],
    products: ['gologix', 'goparcel', 'govisibility', 'gosettle', 'gofuel'],
  },
  {
    id: 'carriers',
    name: 'Carriers and fleets',
    moves: 'Load tenders arrive, get accepted or declined, and every pickup, delay and delivery has to reach the shipper, followed by the invoice.',
    services: ['otm', 'integration'],
    products: ['godispatch', 'gofuel'],
  },
  {
    id: 'forwarders',
    name: '3PLs and freight forwarders',
    moves: 'Bookings, milestones and charges pass between customers, carriers and your own systems, often in a different format for each partner.',
    services: ['integration'],
    products: ['gofuel', 'govisibility', 'goocean', 'gocontrol', 'goonboard'],
  },
  {
    id: 'sites',
    name: 'Distribution centres, plants and yards',
    moves: 'Appointments, trailers and doors have to line up with the shipments the transport system planned and the labels the shipping desk prints.',
    services: ['integration'],
    products: ['goyms', 'goparcel'],
  },
  {
    id: 'importers',
    name: 'Importers and trade compliance teams',
    moves: 'Each purchase order carries a classification, a duty rate and an origin that procurement and finance need before the goods arrive.',
    services: [],
    products: ['gotariff'],
  },
  {
    id: 'otm',
    name: 'Oracle OTM customers and partners',
    moves: 'Rates, master data, tenders, status and invoices flow in and out of OTM, and every environment, upgrade and migration has to keep them right.',
    services: ['otm'],
    products: ['goinspect', 'gocontract', 'gomaster', 'gomigratepro', 'goobject', 'goocean', 'otmcontroltower', 'gosupplydesk', 'otmtoolkit'],
  },
]

/** The practices, as the services each business type can draw on. */
export const PRACTICES = {
  integration: { name: 'Integration services', href: '/services/integration/', text: `Interfaces designed, built and run on ${listOf(MIDDLEWARE.slice(0, 7).filter((m) => m.name !== 'Oracle OTM').map((m) => m.name))}.` },
  otm: { name: 'Oracle OTM practice', href: '/oracle-otm/', text: 'Integration architecture, carrier connectivity, EDI 204, 990, 214 and 210, rates, master data and OTM migration.' },
}

/** The teams at GoTatva and the work each one does, from the practices above. */
export const TEAMS = [
  {
    id: 'integration',
    name: 'Integration consultants',
    text: 'Design, build and run interfaces between enterprise applications, logistics systems and trading partners.',
    tools: MIDDLEWARE.filter((m) => m.name !== 'Oracle OTM').map((m) => m.name),
  },
  {
    id: 'otm',
    name: 'Oracle OTM consultants',
    text: 'Integration architecture, carrier connectivity, rates, master data and migration for companies that run Oracle OTM.',
    tools: OTM_CAPABILITIES.filter((c) => c !== 'GoBeyond-OTM products'),
  },
  {
    id: 'engineering',
    name: 'GoHubX engineers',
    text: `Build the GoHubX integration platform and its ${PRODUCTS.length} products, from connectors and EDI to the AI assistant.`,
    tools: PLATFORM_LAYERS.filter((l) => l.name !== 'Products').flatMap((l) => l.items),
  },
]
