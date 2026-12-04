// Partners and customers: the logos and the partner photos from content/partners.yml (admin
// dashboard), each in rows that scroll sideways on their own, then the Oracle partnership.
import { PARTNERS, PARTNER_PHOTOS } from '../company.js'
import { ArrowLink, Button, Head, PageHero, Section } from '../components/ui.jsx'
import { LogoTile, MovingRows, OraclePartner, PhotoTile } from '../components/Partners.jsx'
import Closing from '../components/Closing.jsx'

// Twelve logos or more fill two rows that run in opposite directions.
const TWO_ROWS = 12

function logoRows() {
  if (PARTNERS.length < TWO_ROWS) return [PARTNERS]
  const half = Math.ceil(PARTNERS.length / 2)
  return [PARTNERS.slice(0, half), PARTNERS.slice(half)]
}

export default function PartnersPage() {
  return (
    <>
      <PageHero
        id="partners-title"
        className="hero-compact"
        crumbs={[['Company', '/company/'], ['Partners and customers']]}
        title="Partners and customers"
        lead="The companies GoTatva works with, and our partnership with Oracle."
        actions={<Button to="/contact/">Talk to us about working together</Button>}
      />

      {PARTNERS.length > 0 && (
        <section className="band band-light band-first strip-band" aria-labelledby="partners-logos">
          <div className="wrap">
            <div className="head head-center" data-reveal>
              <h2 id="partners-logos" className="h2">Companies we work with</h2>
            </div>
          </div>
          <MovingRows rows={logoRows()} label="Partner and customer logos" what="logos" render={(p, hidden) => <LogoTile partner={p} hidden={hidden} />} />
        </section>
      )}

      {PARTNER_PHOTOS.length > 0 && (
        <section className="band band-dark strip-band" aria-labelledby="partners-photos">
          <div className="wrap">
            <div className="head head-center" data-reveal>
              <h2 id="partners-photos" className="h2">With our partners</h2>
              <div className="lead"><p>Photos from partner meetings, events and projects.</p></div>
            </div>
          </div>
          <MovingRows rows={[PARTNER_PHOTOS]} label="Partner photos" what="photos" secondsPerItem={7} tone="dark" render={(p, hidden) => <PhotoTile photo={p} hidden={hidden} />} />
        </section>
      )}

      <Section label="Oracle partnership">
        <Head title="Our Oracle partnership" align="center" />
        <OraclePartner>
          <div className="oracle-links">
            <ArrowLink to="/oracle-otm/">Oracle OTM</ArrowLink>
            <ArrowLink to="/services/oracle-fusion/">Oracle Fusion consulting</ArrowLink>
          </div>
        </OraclePartner>
      </Section>

      <Closing title="Work with GoTatva." text="Tell us which systems and partners are involved, and the right person will reply." />
    </>
  )
}
