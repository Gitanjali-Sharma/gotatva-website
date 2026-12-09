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

/** Integration projects delivered, from the GoTatva customer email and the GoHubX Products Overview of
 *  December 2026. gotatva.com still said 69+ when it was read; this newer figure is used everywhere here. */
export const PROJECTS = { total: 120, otm: 50 }

/** "Our impact, in numbers" on gotatva.com, with the newer project count. `plus` shows the number as a minimum;
 *  `icon` is the picture beside it on the home page's numbers card. */
export const IMPACT = [
  { value: FOUNDED, label: 'Founded', still: true, icon: 'calendar-days' },
  { value: PROJECTS.total, plus: true, label: 'Integration projects', icon: 'clipboard-check' },
  { value: 627, plus: true, label: 'TL and LTL carrier integrations', icon: 'truck' },
  { value: 316, plus: true, label: 'Collective years of experience', icon: 'clock' },
  { value: 40, plus: true, label: 'Integration specialists', icon: 'users' },
  { value: 16, plus: true, label: 'Oracle consultants', icon: 'database' },
  { value: 20, plus: true, label: 'Full-stack developers', icon: 'square-terminal' },
  { value: LOCATIONS.length, label: 'Locations', icon: 'map-pin' },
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

// GoHubX, the operating principle behind it and how it is run: from the GoTatva customer email and the GoHubX
// Products Overview, both December 2026, rewritten in the company's voice. Pages read them from here.

/** The operating principle, shown as the large statement on the home page. */
export const OPERATING_PRINCIPLE =
  'Integration is not a SaaS productivity tool. It is infrastructure. It sits between your ERP, WMS, carriers, suppliers and customers, and when it fails, shipments stall, invoices stop and your partners notice before you do. Operational excellence is not a feature. It is table stakes.'

/** One connected platform: what every GoHubX product shares. */
export const ONE_PLATFORM = [
  { label: 'One sign-on', icon: 'lock' },
  { label: 'One audit trail', icon: 'scroll-text' },
  { label: 'One support desk', icon: 'life-buoy' },
  { label: 'One contract', icon: 'file-pen' },
]

/** "Run as infrastructure, not just hosted". */
export const OPERATIONS = {
  title: 'Run as infrastructure, not just hosted',
  lead: 'Integration that is always on needs infrastructure and processes watched and managed 24x7. Change control, incident management and disaster recovery are documented, practised and backed by evidence, not just described on a product slide.',
  items: [
    { title: 'Watched 24x7', text: 'Continuous monitoring, with one support desk for every product.' },
    { title: '99.9% uptime', text: 'Hosted on AWS, with availability committed in the SLA.' },
    { title: 'One audit trail', text: 'Every flow can be traced, which matters more as AI agents start acting on your integrated data.' },
    { title: 'Security', text: 'Controls aligned with ISO 27001 and SOC 2.' },
  ],
  results: {
    title: 'Results as a Service',
    text: 'With most software you buy a licence and the rest is up to you. GoHubX is delivered as Results as a Service: GoTatva owns the outcomes that matter to you, such as partners connected, shipments visible and issues resolved, and stays accountable for them. You get the result, not just another login.',
  },
}

/** "GoHubX at a glance". `still` shows the value as written; `note` qualifies the label. */
export const GOHUBX_AT_A_GLANCE = [
  { value: 200, plus: true, label: 'Carrier network', note: 'Ready connections: TL, LTL, ocean, air and rail' },
  { value: 100, plus: true, label: 'Telematics network', note: 'Ready connections' },
  { value: PROJECTS.total, plus: true, label: 'Projects delivered', note: `${PROJECTS.otm}+ on Oracle OTM` },
  { value: '1 day', still: true, label: 'Integration go-live', note: 'With specs and rules' },
  { value: 'Days', still: true, label: 'Carrier onboarding', note: 'Days, not months' },
  { value: '24x7', still: true, label: 'Operations', note: 'One support desk' },
]

/** The questions every integration vendor should answer, and the review GoTatva offers against them. */
export const READINESS_REVIEW = {
  lead: 'Whether you stay where you are or look at alternatives, put these to any integration vendor.',
  questions: [
    'Walk me through your change management: approvals, windows, rollback and customer notification.',
    'Show me your SLA commitments and the last 90 days of measurement against them.',
    'When did you last test disaster recovery? Show me the results, not the plan.',
    'How are my integration processes and connections proactively monitored to prevent business impact?',
    'What is my contractual remedy if you deploy outside an agreed change window?',
  ],
  offer: {
    title: 'A 30-minute Operational Readiness Review',
    text: 'A short review with no obligation. We go through these questions against your current set-up, then answer every one of them for GoHubX, with our own evidence on the table. It is not a migration pitch: you come away with a clear view of where your integration risk sits today.',
    migration: 'If the review does point to a move, the risk is low. Automated migration tools carry your partner connections, maps and EDI flows across, old and new run side by side, and you cut over only when the results match.',
    cta: 'Book your review',
  },
}
