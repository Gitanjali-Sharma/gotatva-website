// The X12 tender cycle as a sequence diagram: Oracle OTM on the left, the carrier on the right,
// GoHubX translating in the middle. Arrows draw in order when the diagram scrolls into view.
import { EDI_CYCLE } from '../data/site.js'

export default function EdiSequence() {
  return (
    <figure className="edi" data-reveal aria-label="EDI tender cycle between Oracle OTM and a carrier through GoHubX">
      <div className="edi-heads" aria-hidden="true">
        <span>Oracle OTM</span>
        <span className="mid">GoHubX</span>
        <span>Carrier</span>
      </div>
      <ol className="edi-rows">
        {EDI_CYCLE.map((m, i) => (
          <li key={m.code} className={`edi-row ${m.dir}`} style={{ '--i': i }}>
            <div className="edi-arrow" aria-hidden="true"><i /></div>
            <div className="edi-msg">
              <span className="edi-code">{m.code}</span>
              <span className="edi-text">
                <strong>{m.short}</strong>
                <span>{m.text}</span>
                <small>X12 {m.code}: {m.name}</small>
              </span>
            </div>
          </li>
        ))}
      </ol>
    </figure>
  )
}
