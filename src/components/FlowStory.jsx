// Scroll story: one message travels through an integration, station by station. On wide screens the
// rail and message card stay pinned while the steps scroll; on phones each step carries its own card.
import { useEffect, useRef, useState } from 'react'
import { Icon } from './ui.jsx'

const STEPS = [
  {
    icon: 'inbox', title: 'Receive', text: 'Load tenders, orders and status messages arrive by AS2, SFTP or API, from carriers, suppliers and your own systems.',
    card: { label: 'Inbound · EDI X12 204', lines: ['ST*204*0001~', 'B2**DEMO**SH-10234**PP~', 'S5*1*LD~', 'N1*SH*CHICAGO DC~', 'S5*2*UL~', 'N1*CN*ATLANTA STORE 12~'], mono: true },
  },
  {
    icon: 'git-merge', title: 'Translate', text: 'EDI X12, EDIFACT, XML and JSON become one canonical message per interface, so each system is mapped once.',
    card: { label: 'Canonical message', lines: ['{', '  "type": "LoadTender",', '  "shipment": "SH-10234",', '  "from": "CHICAGO_DC",', '  "to": "ATLANTA_STORE_12",', '  "stops": 2', '}'], mono: true },
  },
  {
    icon: 'search-check', title: 'Check', text: 'Locations, partners and codes are checked against the target system’s master data before anything is posted.',
    card: { label: 'Checks', checks: [['Location CHICAGO_DC exists', true], ['Location ATLANTA_STORE_12 exists', true], ['Carrier code is active', true], ['Weight within equipment limit', true]] },
  },
  {
    icon: 'send', title: 'Deliver', text: 'The message lands in Oracle OTM, your ERP, TMS or WMS, and the reply travels back the same way.',
    card: { label: 'Delivered', lines: ['Target  Oracle OTM', 'Result  Order release created', 'Reply   990 sent to partner'], mono: true },
  },
  {
    icon: 'activity', title: 'Watch', text: 'Every transmission, transaction and alert is in one place, with message replay when a partner asks.',
    card: { label: 'Monitor', rows: [['204', 'SH-10234', 'Delivered'], ['990', 'SH-10234', 'Delivered'], ['214', 'SH-10229', 'Retrying']] },
  },
]

function MessageCard({ card }) {
  return (
    <div className="msg-card">
      <span className="msg-label">{card.label}</span>
      {card.lines && (
        <pre className={card.mono ? 'msg-code' : ''}><code>{card.lines.join('\n')}</code></pre>
      )}
      {card.checks && (
        <ul className="msg-checks">
          {card.checks.map(([t]) => <li key={t}><Icon name="check" size={16} />{t}</li>)}
        </ul>
      )}
      {card.rows && (
        <ul className="msg-rows">
          {card.rows.map(([code, ref, st]) => (
            <li key={code + ref}><code>{code}</code><span>{ref}</span><span className={`pill ${st === 'Delivered' ? 'ok' : 'warn'}`}>{st}</span></li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function FlowStory() {
  const [active, setActive] = useState(0)
  const steps = useRef([])

  useEffect(() => {
    const stepObserver = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) setActive(Number(e.target.dataset.step))
      }),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    steps.current.forEach((el) => el && stepObserver.observe(el))
    return () => stepObserver.disconnect()
  }, [])

  return (
    <div className="flow">
      <div className="flow-pin" aria-hidden="true">
        <div className="flow-rail" style={{ '--active': active, '--count': STEPS.length }}>
          <span className="flow-progress" />
          {STEPS.map((s, i) => (
            <span key={s.title} className={`flow-station${i <= active ? ' on' : ''}`}>
              <Icon name={s.icon} size={18} />
              <b>{s.title}</b>
            </span>
          ))}
        </div>
        <div className="flow-cards">
          {STEPS.map((s, i) => (
            <div key={s.title} className={`flow-card${i === active ? ' on' : ''}`}>
              <MessageCard card={s.card} />
            </div>
          ))}
        </div>
        <p className="flow-note">Sample message</p>
      </div>
      <ol className="flow-steps">
        {STEPS.map((s, i) => (
          <li key={s.title} ref={(el) => { steps.current[i] = el }} data-step={i} className={i === active ? 'on' : ''}>
            <span className="flow-num"><Icon name={s.icon} size={20} /></span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            <div className="flow-inline"><MessageCard card={s.card} /></div>
          </li>
        ))}
      </ol>
    </div>
  )
}
