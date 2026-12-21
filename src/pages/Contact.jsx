// Contact form. With VITE_CONTACT_ENDPOINT set at build time it posts JSON to that endpoint;
// without it, it opens the visitor's email app with the message filled in. It never claims a
// message was sent unless the endpoint said so. Each topic names who receives it: Careers goes to
// HR (COMPANY.careers), every other topic to the sales address (COMPANY.email).
import { useEffect, useId, useRef, useState } from 'react'
import { COMPANY, DOWNLOADS, PRODUCTS } from '../data/site.js'
import { LOCATIONS, PHONE } from '../data/company.js'
import { JOBS } from '../company.js'
import { Icon } from '../components/ui.jsx'
import Words from '../components/Words.jsx'
import { at } from '../base.js'

const INTERESTS = [
  { id: 'integration', label: 'Integration services' },
  { id: 'otm', label: 'Oracle OTM' },
  { id: 'oracle', label: 'Oracle Fusion' },
  { id: 'software', label: 'Software development' },
  { id: 'staffing', label: 'Staff augmentation' },
  { id: 'gohubx', label: 'GoHubX products' },
  { id: 'careers', label: 'Careers', to: COMPANY.careers, team: 'HR team' },
  { id: 'other', label: 'Something else' },
]
const ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT || ''

/** The address and team a message on this topic goes to. A topic without its own `to` goes to sales. */
function recipientFor(interest) {
  const topic = INTERESTS.find((i) => i.id === interest)
  return { email: topic?.to || COMPANY.email, team: topic?.team || 'team' }
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const EMPTY = { name: '', email: '', company: '', interest: 'integration', product: '', role: '', message: '', website: '' }

function validate(f) {
  const e = {}
  if (!f.name.trim()) e.name = 'Enter your name.'
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a work email address, like name@company.com.'
  if (!f.company.trim()) e.company = 'Enter your company name.'
  if (f.message.trim().length < 10) e.message = 'Tell us a little more: at least 10 characters.'
  return e
}

function Field({ id, label, error, hint, children }) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && <p className="hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="error" id={`${id}-error`}>{error}</p>}
    </div>
  )
}

export default function Contact() {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const formRef = useRef(null)
  const uid = useId()
  const id = (k) => `${uid}-${k}`
  const to = recipientFor(form.interest)

  // Links such as /contact/?interest=otm&product=GoInspect or ?interest=careers&role=... open the form on the right topic.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    const interest = q.get('interest')
    const product = PRODUCTS.find((p) => p.name === q.get('product'))
    const role = JOBS.find((j) => j.title === q.get('role'))
    setForm((f) => ({
      ...f,
      interest: INTERESTS.some((i) => i.id === interest) ? interest : product ? 'gohubx' : role ? 'careers' : f.interest,
      product: product ? product.name : f.product,
      role: role ? role.title : f.role,
    }))
  }, [])

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }))
  }
  const describedBy = (k, hint) => (errors[k] ? `${id(k)}-error` : hint ? `${id(k)}-hint` : undefined)

  const submit = async (e) => {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) {
      formRef.current?.querySelector(`#${CSS.escape(id(Object.keys(found)[0]))}`)?.focus()
      return
    }
    if (form.website) return // filled only by bots
    const interest = INTERESTS.find((i) => i.id === form.interest).label
    const detail = form.interest === 'gohubx' ? form.product : form.interest === 'careers' ? form.role : ''
    const topic = detail ? `${interest} · ${detail}` : interest
    if (!ENDPOINT) {
      const body = [`Name: ${form.name}`, `Company: ${form.company}`, `Email: ${form.email}`, `Topic: ${topic}`, '', form.message].join('\n')
      window.location.href = `mailto:${to.email}?subject=${encodeURIComponent(`Website enquiry: ${topic}`)}&body=${encodeURIComponent(body)}`
      setStatus('mail')
      return
    }
    setStatus('sending')
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, company: form.company, topic, to: to.email, message: form.message, page: window.location.href }),
      })
      setStatus(res.ok ? 'sent' : 'error')
      if (res.ok) setForm({ ...EMPTY, interest: form.interest })
    } catch {
      setStatus('error')
    }
  }

  return (
    <section className="band band-light contact" aria-labelledby="ct-title">
      <div className="wrap contact-grid">
        <div className="contact-intro">
          <h1 id="ct-title" className="h1"><Words text="Tell us what costs you most." /></h1>
          <p className="lead-lg">Write to us about an integration, Oracle, software, staffing, a GoHubX product or a role at GoTatva. A specialist in that area will reply.</p>
          <ul className="contact-direct">
            <li>
              <Icon name="mail" size={22} />
              <span><strong>Email</strong><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></span>
            </li>
            <li>
              <Icon name="life-buoy" size={22} />
              <span><strong>Customer support</strong><a href={`mailto:${COMPANY.support}`}>{COMPANY.support}</a></span>
            </li>
            <li>
              <Icon name="phone" size={22} />
              <span><strong>Phone</strong><a href={PHONE.href}>{PHONE.label}</a></span>
            </li>
            <li>
              <Icon name="map-pin" size={22} />
              <span><strong>Locations</strong>{LOCATIONS.map((l) => <span key={l.place}>{l.place}, {l.country}{l.hq ? ' (headquarters)' : ''}</span>)}</span>
            </li>
            <li>
              <Icon name="globe" size={22} />
              <span><strong>Online</strong>{COMPANY.sites.map((s) => <a key={s.href} href={s.href}>{s.label}</a>)}<a href={COMPANY.linkedin}>GoTatva on LinkedIn</a></span>
            </li>
          </ul>
          <h2 className="h3">Brochures</h2>
          <ul className="contact-docs">
            {DOWNLOADS.map((d) => (
              <li key={d.file}><a href={at(d.file)} download><Icon name="download" size={18} />{d.title}<span>PDF</span></a></li>
            ))}
          </ul>
        </div>

        <form ref={formRef} className="form" onSubmit={submit} noValidate aria-describedby={id('req')}>
          <p id={id('req')} className="form-note">All fields are required unless marked optional.</p>
          <div className="form-row">
            <Field id={id('name')} label="Full name" error={errors.name}>
              <input id={id('name')} name="name" autoComplete="name" value={form.name} onChange={set('name')} aria-invalid={!!errors.name} aria-describedby={describedBy('name')} />
            </Field>
            <Field id={id('company')} label="Company" error={errors.company}>
              <input id={id('company')} name="company" autoComplete="organization" value={form.company} onChange={set('company')} aria-invalid={!!errors.company} aria-describedby={describedBy('company')} />
            </Field>
          </div>
          <Field id={id('email')} label="Work email" error={errors.email}>
            <input id={id('email')} name="email" type="email" autoComplete="email" inputMode="email" value={form.email} onChange={set('email')} aria-invalid={!!errors.email} aria-describedby={describedBy('email')} />
          </Field>
          <fieldset className="field">
            <legend>What is it about?</legend>
            <div className="pills">
              {INTERESTS.map((i) => (
                <label key={i.id} className="pill-radio">
                  <input type="radio" name="interest" value={i.id} checked={form.interest === i.id} onChange={set('interest')} />
                  <span>{i.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {form.interest === 'careers' && JOBS.length > 0 && (
            <Field id={id('role')} label="Role (optional)">
              <select id={id('role')} name="role" value={form.role} onChange={set('role')}>
                <option value="">Another role</option>
                {JOBS.map((j) => <option key={j.slug} value={j.title}>{j.title}, {j.location}</option>)}
              </select>
            </Field>
          )}
          {form.interest === 'gohubx' && (
            <Field id={id('product')} label="Product (optional)">
              <select id={id('product')} name="product" value={form.product} onChange={set('product')}>
                <option value="">Not sure yet</option>
                {PRODUCTS.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
              </select>
            </Field>
          )}
          <Field id={id('message')} label="How can we help?" error={errors.message} hint="Which systems, partners or products are involved, and what should change.">
            <textarea id={id('message')} name="message" rows={5} value={form.message} onChange={set('message')} aria-invalid={!!errors.message} aria-describedby={describedBy('message', true)} />
          </Field>
          <div className="hp" aria-hidden="true">
            <label htmlFor={id('website')}>Website</label>
            <input id={id('website')} name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
          </div>
          <button type="submit" className="btn btn-gold btn-block" disabled={status === 'sending'}>
            <span>{status === 'sending' ? 'Sending…' : ENDPOINT ? 'Send message' : 'Write the email'}</span>
            <Icon name="send" size={18} />
          </button>
          <div role="status" className="form-status">
            {status === 'sent' && <p className="ok"><Icon name="check" size={18} /> Thank you. Your message has reached the GoTatva team.</p>}
            {status === 'mail' && <p>Your email app should open with the message filled in. If it does not, write to <a href={`mailto:${to.email}`}>{to.email}</a>.</p>}
            {status === 'error' && <p className="err">The message could not be sent. Please email <a href={`mailto:${to.email}`}>{to.email}</a> instead.</p>}
          </div>
          <p className="form-privacy">Your message goes to the GoTatva {to.team} at {to.email}.</p>
        </form>
      </div>
    </section>
  )
}
