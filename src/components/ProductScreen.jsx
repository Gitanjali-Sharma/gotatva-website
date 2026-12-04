// Product screens drawn from each brochure's `mock` data: the same sample screen the printed
// brochure shows, rendered as live UI. Values are sample data and are labelled as such.

const STATUS_TONE = [
  [/deliver|loaded|approved|done|ready|passed|✓/i, 'ok'],
  [/transit|booked|assigned|road|progress|eta/i, 'info'],
  [/fix|diff|review|late|exception/i, 'warn'],
]
const tone = (s) => (STATUS_TONE.find(([re]) => re.test(String(s))) || [null, 'muted'])[1]
const score = (n) => (n >= 80 ? 'ok' : n >= 60 ? 'warn' : 'bad')

function TableMock({ m }) {
  const last = m.cols.length - 1
  return (
    <div className="ps-scroll">
      <table className="ps-table">
        <thead><tr>{m.cols.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>
          {m.rows.map((r) => (
            <tr key={r.join('|')}>
              {r.map((c, i) => <td key={i}>{i === last ? <span className={`pill ${tone(c)}`}>{c}</span> : c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function RatesMock({ m }) {
  return (
    <ul className="ps-rates">
      {m.rows.map(([carrier, service, transit, price, best]) => (
        <li key={carrier + service} className={best ? 'best' : ''}>
          <span><strong>{carrier}</strong> {service}</span>
          <span>{transit}</span>
          <span className="num">{price}</span>
          {best ? <span className="pill ok">Best</span> : <span />}
        </li>
      ))}
    </ul>
  )
}

function AuditMock({ m }) {
  return (
    <div className="ps-scroll">
      <table className="ps-table">
        <thead><tr><th scope="col">Charge</th><th scope="col">Billed</th><th scope="col">Agreed</th><th scope="col">Check</th></tr></thead>
        <tbody>
          {m.rows.map(([line, billed, agreed, st]) => (
            <tr key={line} className={st === 'diff' ? 'diff' : ''}>
              <td>{line}</td><td className="num">{billed}</td><td className="num">{agreed}</td>
              <td><span className={`pill ${st === 'ok' ? 'ok' : 'bad'}`}>{st === 'ok' ? 'Match' : 'Dispute'}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function KpiMock({ m }) {
  const max = Math.max(...m.bars)
  return (
    <>
      <div className="ps-kpis">
        {m.kpis.map(([k, v]) => (
          <div key={k}><span>{k}</span><strong>{v}</strong></div>
        ))}
      </div>
      <div className="ps-bars" aria-hidden="true">
        {m.bars.map((b, i) => <i key={i} style={{ height: `${(b / max) * 100}%` }} />)}
      </div>
    </>
  )
}

function BoardMock({ m }) {
  return (
    <div className="ps-board">
      {m.columns.map((c) => (
        <div key={c.name}>
          <span className="ps-col">{c.name} <em>{c.cards.length}</em></span>
          {c.cards.map((card) => <span key={card} className="ps-card">{card}</span>)}
        </div>
      ))}
    </div>
  )
}

const YARD = ['load', 'empty', 'load', 'live', 'empty', 'load', 'live', 'load']
const YARD_LABEL = { load: 'Loading', empty: 'Free', live: 'Unloading' }
function YardMock() {
  return (
    <>
      <div className="ps-yard">
        {YARD.map((s, i) => (
          <div key={i} className={`door ${s}`}><span>D{i + 1}</span><small>{YARD_LABEL[s]}</small></div>
        ))}
      </div>
      <div className="ps-legend"><span className="load">Loading 4</span><span className="live">Unloading 2</span><span className="empty">Free 2</span></div>
    </>
  )
}

function TimelineMock({ m }) {
  return (
    <ol className="ps-timeline">
      {m.events.map(([what, st]) => (
        <li key={what} className={st === 'Done' ? 'done' : st === 'Planned' ? 'planned' : 'now'}>
          <strong>{what}</strong><span>{st}</span>
        </li>
      ))}
    </ol>
  )
}

function ChatMock({ m }) {
  return (
    <div className="ps-chat">
      {m.messages.map(([who, text]) => <p key={text} className={who}>{text}</p>)}
    </div>
  )
}

function HealthMock({ m }) {
  return (
    <ul className="ps-health">
      {m.rows.map(([name, n]) => (
        <li key={name}>
          <code>{name}</code>
          <span className="meter"><i className={score(n)} style={{ width: `${n}%` }} /></span>
          <span className="num">{n}</span>
        </li>
      ))}
    </ul>
  )
}

function JourneyMock({ m }) {
  return (
    <>
      <ol className="ps-journey">
        {m.stages.map(([name, pct]) => (
          <li key={name}>
            <span>{name}</span>
            <span className="meter"><i className={pct === 100 ? 'ok' : 'info'} style={{ width: `${pct}%` }} /></span>
            <span className="num">{pct}%</span>
          </li>
        ))}
      </ol>
      {m.note && <p className="ps-note">{m.note}</p>}
    </>
  )
}

function FormMock({ m }) {
  return (
    <dl className="ps-form">
      {m.fields.map(([k, v]) => (
        <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
      ))}
    </dl>
  )
}

function SqlMock({ m }) {
  return (
    <>
      <pre className="ps-sql"><code>{m.sql}</code></pre>
      <div className="ps-scroll">
        <table className="ps-table">
          <tbody>{m.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} className={i === r.length - 1 ? 'num' : ''}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </>
  )
}

const KINDS = { table: TableMock, rates: RatesMock, audit: AuditMock, kpi: KpiMock, board: BoardMock, yard: YardMock, timeline: TimelineMock, chat: ChatMock, health: HealthMock, journey: JourneyMock, form: FormMock, sql: SqlMock }

export default function ProductScreen({ product, compact = false }) {
  const m = product.brochure?.mock
  const Body = m && KINDS[m.kind]
  if (!Body) throw new Error(`No screen renderer for ${product.id} (${m?.kind})`)
  return (
    <figure className={`screen${compact ? ' screen-compact' : ''}`}>
      <div className="screen-bar" aria-hidden="true">
        <span className="dots"><i /><i /><i /></span>
        <span className="screen-app">{product.name}</span>
      </div>
      <div className="screen-body">
        <p className="screen-title">{m.title}</p>
        <Body m={m} />
      </div>
      <figcaption className="screen-cap">{product.name} screen with sample data</figcaption>
    </figure>
  )
}
