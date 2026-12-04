import { Link } from '../router.jsx'
import { DOWNLOADS, OTM_CAPABILITIES, PRODUCT_BY_ID, familyOf, productsIn } from '../data/site.js'
import { Button, Chips, Head, Icon, Section } from '../components/ui.jsx'
import LayerStack from '../components/LayerStack.jsx'
import EdiSequence from '../components/EdiSequence.jsx'
import ProductCard from '../components/ProductCard.jsx'
import ProductScreen from '../components/ProductScreen.jsx'
import Closing from '../components/Closing.jsx'
import Words from '../components/Words.jsx'
import { OraclePartner } from '../components/Partners.jsx'

const otm = familyOf('otm')
const otmProducts = productsIn('otm')

const WORK = [
  { icon: 'route', title: 'Integration architecture', text: 'How OTM exchanges orders, shipments, rates and invoices with your ERP, warehouses and partners, designed before the first interface is built.' },
  { icon: 'truck', title: 'Carrier connectivity', text: 'Tenders, responses, status and invoices with each carrier, by EDI or API, onboarded one carrier at a time.', product: null },
  { icon: 'database', title: 'Rates and master data', text: 'Bids, rates, commitments and master data loaded into OTM from the workbooks you already have.', product: 'gocontract' },
  { icon: 'refresh-cw', title: 'OTM migration', text: 'Moves and upgrades planned as a journey of stages, so you always know where the cut-over stands.', product: 'gomigratepro' },
]

export default function OracleOtm() {
  const pdf = DOWNLOADS.find((d) => d.title === 'GoBeyond-OTM')
  return (
    <>
      <section data-scroll="leave" className="hero band-dark hero-page" aria-labelledby="otm-title">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1 id="otm-title" className="h1"><Words text="Oracle OTM and logistics integration" /></h1>
            <p className="hero-lead">Integration architecture, carrier connectivity and purpose-built products for Oracle Transportation Management (OTM): from GoTatva’s OTM consultants and the GoHubX integration platform.</p>
            <Chips items={OTM_CAPABILITIES} tone="dark" />
            <div className="hero-actions">
              <Button to="/contact/?interest=otm">Talk to an OTM consultant</Button>
              <Button to={pdf.file} kind="ghost" icon="download" download>GoBeyond-OTM brochure</Button>
            </div>
          </div>
          <div className="hero-art">
            <LayerStack
              label="Diagram: carriers and partners connect to Oracle OTM through GoHubX."
              layers={[{ label: 'Carriers and partners' }, { label: 'GoHubX', tone: 'gold' }, { label: 'Oracle OTM' }]}
            />
          </div>
        </div>
      </section>

      <Section id="edi" label="EDI tender cycle">
        <div className="split">
          <Head title="The tender cycle, message by message" align="stack" lead="Four X12 messages carry a load from offer to invoice. GoHubX translates each one between OTM and the carrier’s own format, and keeps every transmission for replay." />
          <EdiSequence />
        </div>
      </Section>

      <Section tone="soft" label="OTM services">
        <Head title="What our OTM consultants do" lead="The integration work around OTM, and the products that take the manual work out of running it." />
        <div className="work">
          {WORK.map((w, i) => {
            const p = w.product && PRODUCT_BY_ID[w.product]
            return (
              <div key={w.title} className="work-item" data-reveal style={{ '--i': i }}>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
                {p && <Link to={p.href} className="arrow-link">With {p.name}</Link>}
              </div>
            )
          })}
        </div>
      </Section>

      <Section tone="dark" label="Screens" scroll="expand">
        <Head title="See your OTM without opening OTM" lead="Sample screens from GoInspect and GoMigratePro, two of the GoBeyond-OTM products." />
        <div className="duo">
          {['goinspect', 'gomigratepro'].map((id, i) => {
            const p = PRODUCT_BY_ID[id]
            return (
              <Link key={id} to={p.href} className="bento-tile" data-reveal style={{ '--i': i }}>
                <span className="bento-copy"><strong>{p.name}</strong><span>{p.line}</span></span>
                <ProductScreen product={p} compact />
              </Link>
            )
          })}
        </div>
      </Section>

      <Section id="gobeyond-otm" label="GoBeyond-OTM products">
        <Head title={`GoBeyond-OTM: ${otm.promise.charAt(0).toLowerCase()}${otm.promise.slice(1)}`} lead={`${otmProducts.length} products, each sold on its own, for teams that run Oracle OTM.`} />
        <div className="pgrid">
          {otmProducts.map((p, i) => <ProductCard key={p.id} product={p} style={{ '--i': i % 3 }} />)}
        </div>
      </Section>

      <Section tone="soft" label="Oracle partner">
        <OraclePartner>
          <Link to="/services/oracle-fusion/" className="arrow-link">Oracle Fusion consulting</Link>
        </OraclePartner>
      </Section>

      <Closing title="Make OTM faster, cheaper and easier to run." interest="otm" cta="Talk to an OTM consultant" />
    </>
  )
}
