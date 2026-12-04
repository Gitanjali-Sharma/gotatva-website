// Company facts, services, Oracle work and locations, taken from gotatva.com (read in December 2026)
// and rewritten in this site's plain style. Every page reads them from here, so change them here.
// Team members, open positions and partner logos are content files edited in the admin dashboard:
// see src/company.js.

export const FOUNDED = 2019
export const PHONE = { label: '+91 76739 77937', href: 'tel:+917673977937' }

/** Where GoTatva is, as listed on the gotatva.com contact page. */
export const LOCATIONS = [
  { place: 'Hyderabad', region: 'Telangana 500012', country: 'India', hq: true },
  { place: 'North Carolina', country: 'United States' },
  { place: 'Ontario', country: 'Canada' },
  { place: 'Melbourne', country: 'Australia' },
  { place: 'Cambridge', country: 'New Zealand' },
]
export const HQ = LOCATIONS.find((l) => l.hq)

/** "Our impact, in numbers" on gotatva.com. `plus` shows the number as a minimum. */
export const IMPACT = [
  { value: FOUNDED, label: 'Founded', still: true },
  { value: 69, plus: true, label: 'Projects' },
  { value: 627, plus: true, label: 'TL and LTL carrier integrations' },
  { value: 316, plus: true, label: 'Collective years of experience' },
  { value: 40, plus: true, label: 'Integration specialists' },
  { value: 16, plus: true, label: 'Oracle consultants' },
  { value: 20, plus: true, label: 'Full-stack developers' },
  { value: LOCATIONS.length, label: 'Locations' },
]

export const PURPOSE = [
  {
    title: 'Our mission',
    text: 'To keep our reputation as a top-tier consulting firm by delivering solutions of real value, every time.',
    points: ['Build strong, long-term client partnerships', 'Transform businesses with iPaaS solutions', 'Drive innovation through technology and integration', 'Invest in industry-specific solutions', 'Recruit top consultants to meet client needs'],
  },
  {
    title: 'Our vision',
    text: 'To be a trusted technology partner, driving innovation and transformation for businesses worldwide.',
    points: ['Lead digital transformation for client success', 'Deliver software and platform integrations that last', 'Keep top expertise in Oracle products', 'Commit to excellence and client success', 'Be the preferred partner in software consulting, integration and Oracle administration'],
  },
  {
    title: 'Our values',
    text: 'Excellence, integrity and collaboration shape how we work with clients, partners and each other.',
    points: ['Celebrate teamwork and collective success', 'Encourage open collaboration and commitment', 'Take initiative and solve challenges proactively', 'Uphold the highest standards in all we do', 'Create lasting value for our ecosystem'],
  },
]

/** The six services on gotatva.com. `phrase` is the name inside a sentence, `short` the line in the header menu,
 *  `interest` opens the contact form on the right topic. */
export const SERVICES = [
  {
    id: 'integration', phrase: 'business integration', name: 'Business integration', href: '/services/integration/', interest: 'integration',
    short: 'EDI, APIs and middleware for your ERP, carriers and partners.',
    line: 'EDI, APIs and middleware that connect your ERP, carriers and trading partners: on GoHubX, Oracle Integration Cloud, SOA Suite, MuleSoft or IBM Sterling.',
  },
  {
    id: 'otm', phrase: 'Oracle OTM', name: 'Oracle OTM', href: '/oracle-otm/', interest: 'otm',
    short: 'Oracle Transportation Management, from planning to freight payment.',
    line: 'Oracle Transportation Management from planning to freight payment: implementation, on-premise upgrades, custom configuration, carrier connectivity and support.',
  },
  {
    id: 'oracle-fusion', phrase: 'Oracle Fusion consulting', name: 'Oracle Fusion consulting', href: '/services/oracle-fusion/', interest: 'oracle',
    short: 'Oracle Fusion Cloud implementation and managed services.',
    line: 'Implementation and managed services for Oracle Fusion Cloud Applications, from Finance and HR to supply chain and trade.',
  },
  {
    id: 'software', phrase: 'software development', name: 'Software development', href: '/services/software-development/', interest: 'software',
    short: 'Oracle bolt-ons, migration tools, tracking systems and e-commerce.',
    line: 'Oracle application bolt-ons, data migration tools, logistics tracking systems and e-commerce platforms, built to your requirements.',
  },
  {
    id: 'webedi', phrase: 'WebEDI and shipment tracking', name: 'WebEDI and shipment tracking', href: '/services/webedi-tracking/', interest: 'integration',
    short: 'One portal for partner documents and shipment status.',
    line: 'One web portal where trading partners exchange documents with you and everyone sees where each shipment is.',
  },
  {
    id: 'staffing', phrase: 'staff augmentation', name: 'Staff augmentation', href: '/services/staff-augmentation/', interest: 'staffing',
    short: 'Oracle, SAP and developer consultants who join your team.',
    line: 'Consultants in OIC, SAP PO, Java, Python, Oracle DBA and Oracle Apps DBA who join your team for a project or for the long term.',
  },
]
export const SERVICE_BY_ID = Object.fromEntries(SERVICES.map((s) => [s.id, s]))

/** Managed services, as described on the gotatva.com services page. */
export const MANAGED = [
  { title: 'Security', text: 'We protect your data and systems against attacks and help you meet the regulations of your industry.' },
  { title: 'Monitoring and maintenance', text: 'We watch your systems and fix problems before they disrupt your operations.' },
  { title: 'Support around the clock', text: 'Experienced IT professionals answer support requests 24 hours a day, 7 days a week.' },
]

export const ORACLE = {
  logo: { src: '/uploads/partners/oracle.png', width: 300, height: 47 },
  partner: 'GoTatva is an Oracle partner. We deliver Oracle OTM, SCM, GTM and OCI solutions: implementation, consulting, support and managed services.',
}

/** The Oracle applications GoTatva works with. */
export const ORACLE_APPS = [
  { name: 'ERP', text: 'Oracle E-Business Suite and Fusion Cloud ERP' },
  { name: 'SCM', text: 'Oracle Fusion Supply Chain Management' },
  { name: 'OTM', text: 'Oracle Transportation Management' },
  { name: 'GTM', text: 'Oracle Global Trade Management' },
  { name: 'Finance', text: 'Oracle Fusion Finance' },
  { name: 'HCM', text: 'Oracle Fusion Human Capital Management' },
  { name: 'OIC', text: 'Oracle Integration Cloud, for workflows across applications' },
  { name: 'AI Agents', text: 'Oracle AI Agents, for automation and digital assistance' },
  { name: 'VBCS', text: 'Visual Builder Cloud Service, for building apps quickly' },
]

export const ORACLE_SERVICES = ['Fusion implementation', 'OIC integration', 'Cloud migrations', 'On-premise upgrades', 'Oracle Marketplace apps', 'Oracle AI agents']
export const ORACLE_MORE = ['Application and data integration', 'B2B: EDI and BAM', 'Process automation', 'API management', 'Pre-built connectors', 'Low-code development', 'On-premise installation and upgrade', 'Cloud data migration']

/** Technologies GoTatva builds with, from the gotatva.com expertise page. */
export const EXPERTISE = [
  { name: 'Enterprise web and mobile', tools: 'Java, Python, React, Angular', text: 'Full-stack development and APIs.' },
  { name: 'Cloud engineering', tools: 'AWS, Azure, Google Cloud', text: 'App migration, DevOps, performance tuning and disaster recovery.' },
  { name: 'Enterprise mobile apps', tools: 'Flutter, Kotlin, React Native', text: 'Cross-platform apps, device management and offline use.' },
  { name: 'Data engineering', tools: 'Databricks, Tableau', text: 'ETL pipelines, warehousing, BI, governance and analytics.' },
  { name: 'UI and UX design', tools: 'Figma, Adobe XD', text: 'Wireframes, mock-ups, style guides and user journey maps.' },
  { name: 'Quality assurance', tools: 'Selenium, JMeter', text: 'Automated and manual testing, CI/CD, load and API testing.' },
  { name: 'AI and machine learning', tools: 'OpenAI, TensorFlow', text: 'Predictive models, language processing, computer vision and recommendations.' },
  { name: 'Smart device integration', tools: 'IoT Core, Zigbee', text: 'Protocol integration, edge computing and automation.' },
]

export const STAFFING_SKILLS = ['Oracle Integration Cloud (OIC)', 'SAP PO', 'Java', 'Python', 'Oracle DBA', 'Oracle Apps DBA']

/** How GoTatva works: the rules the consultants, product pages and brochures follow. */
export const PRINCIPLES = [
  { title: 'Plain words', text: 'We use the industry term, then say what it means. An EDI 214 is a shipment status message, and we will say so.' },
  { title: 'Real screens', text: 'We show the product as it is, with sample data marked as sample, so you judge what you would actually use.' },
  { title: 'Nothing claimed that is not built', text: 'If a feature is on our site or in a brochure, it exists. Plans are called plans.' },
  { title: 'Security built in', text: 'SSO, tenant isolation, encryption, a Secret Vault and an audit trail of every change, on every GoHubX workspace.' },
]
