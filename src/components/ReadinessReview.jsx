import { COMPANY, inWords } from '../data/site.js'
import { READINESS_REVIEW } from '../data/company.js'
import { Button, Head, Section } from './ui.jsx'

/** The questions every integration vendor should answer, and the Operational Readiness Review GoTatva offers
 *  against them. Content: READINESS_REVIEW in src/data/company.js; the booking link: COMPANY.booking. */
export default function ReadinessReview() {
  const { lead, questions, offer } = READINESS_REVIEW
  const count = inWords(questions.length)
  return (
    <Section tone="dark" label="Operational Readiness Review" className="review">
      <Head title={`${count} questions worth asking any integration platform`} lead={lead} />
      <div className="review-grid">
        <div>
          <ol className="review-questions">
            {questions.map((q, i) => (
              <li key={q} data-reveal style={{ '--i': i }}>{q}</li>
            ))}
          </ol>
          <p className="review-verdict">If your current provider answers all {count.toLowerCase()} quickly and with evidence, you are in good hands.</p>
        </div>
        <div className="review-offer" data-reveal>
          <h3>{offer.title}</h3>
          <p>{offer.text}</p>
          <p>{offer.migration}</p>
          <Button to={COMPANY.booking}>{offer.cta}</Button>
        </div>
      </div>
    </Section>
  )
}
