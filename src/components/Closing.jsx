import { COMPANY } from '../data/site.js'
import { Button } from './ui.jsx'
import Words from './Words.jsx'

/** The closing call to action: book a demo, or write to us. Each page passes its own heading, and its interest
 *  so the contact form opens on the right topic, and `email` when that topic goes to another address than
 *  sales (the Careers page passes HR's). */
export default function Closing({ title = 'Start with the problem that costs you most.', text, interest, cta = 'Talk to us', email = COMPANY.email }) {
  const href = `/contact/${interest ? `?interest=${interest}` : ''}`
  return (
    <section className="band closing" aria-label="Contact">
      <div className="wrap closing-inner" data-reveal>
        <div>
          <h2 className="h2"><Words text={title} /></h2>
          <p>{text || 'Tell us which systems, partners or products are involved. A GoTatva integration specialist will come back to you.'}</p>
          <div className="closing-actions">
            <Button to={COMPANY.booking}>Book a demo</Button>
            <Button to={href} kind="outline">{cta}</Button>
            <a className="closing-mail" href={`mailto:${email}`}>{email}</a>
          </div>
        </div>
        <ConnectedSystems />
      </div>
    </section>
  )
}

/** Line drawing: two systems joined by one message on its way. Decorative. */
function ConnectedSystems() {
  return (
    <svg className="closing-art" viewBox="0 0 360 220" aria-hidden="true" focusable="false">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <rect x="14" y="128" width="104" height="72" rx="12" stroke="#0a1324" strokeWidth="2.5" />
        <path d="M34 152h64M34 168h44M34 184h54" stroke="#98a2b3" strokeWidth="2.5" />
        <rect x="242" y="20" width="104" height="72" rx="12" stroke="#0a1324" strokeWidth="2.5" />
        <path d="M262 44h64M262 60h44M262 76h54" stroke="#98a2b3" strokeWidth="2.5" />
        <path d="M118 150 C 190 150 170 70 242 70" stroke="#0a1324" strokeWidth="2.5" strokeDasharray="2 10" />
        <rect x="160" y="92" width="44" height="30" rx="6" fill="#daa520" stroke="#0a1324" strokeWidth="2.5" />
        <path d="M168 100l14 9 14-9" stroke="#0a1324" strokeWidth="2.5" />
      </g>
    </svg>
  )
}
