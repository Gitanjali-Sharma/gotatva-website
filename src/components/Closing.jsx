import { COMPANY } from '../data/site.js'
import { Button } from './ui.jsx'
import Words from './Words.jsx'

/** The closing call to action: book a demo, or write to us. Each page passes its own heading, and its interest
 *  so the contact form opens on the right topic. */
export default function Closing({ title = 'Start with the problem that costs you most.', text, interest, cta = 'Talk to us' }) {
  const href = `/contact/${interest ? `?interest=${interest}` : ''}`
  return (
    <section className="band band-dark closing" aria-label="Contact" data-scroll="expand">
      <div className="wrap closing-inner" data-reveal>
        <div>
          <h2 className="h2"><Words text={title} /></h2>
          <p>{text || 'Tell us which systems, partners or products are involved. A GoTatva integration specialist will come back to you.'}</p>
        </div>
        <div className="closing-actions">
          <Button to={COMPANY.booking}>Book a demo</Button>
          <Button to={href} kind="ghost">{cta}</Button>
          <a className="closing-mail" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
        </div>
      </div>
    </section>
  )
}
