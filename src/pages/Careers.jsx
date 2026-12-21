// Careers: open positions (content/jobs, edited in the admin dashboard), the work of each team, and
// how to apply through the contact form (topic "Careers", with the role filled in).
import { COMPANY } from '../data/site.js'
import { JOBS } from '../company.js'
import { ArrowLink, Button, Head, PageHero, Section } from '../components/ui.jsx'
import { TeamWork } from '../components/People.jsx'
import Closing from '../components/Closing.jsx'
import { atHtml } from '../base.js'

export default function Careers() {
  return (
    <>
      <PageHero
        id="ca-title"
        className="hero-compact"
        title="Careers at GoTatva"
        lead={`${JOBS.length ? `We are hiring for ${JOBS.length} ${JOBS.length === 1 ? 'role' : 'roles'}. ` : ''}GoTatva has three teams: integration consultants, Oracle OTM consultants, and the engineers who build GoHubX.`}
        actions={
          <>
            {JOBS.length > 0 ? <Button to="#openings" icon="chevron-down">See open positions</Button> : <Button to="/contact/?interest=careers">Write to us about a role</Button>}
            <Button to={COMPANY.linkedin} kind="ghost" icon="arrow-up-right">GoTatva on LinkedIn</Button>
          </>
        }
      />

      {JOBS.length > 0 && (
        <Section id="openings" label="Open positions" className="band-first">
          <Head title="Open positions" lead="Apply through the contact form: the role is filled in for you." />
          <ul className="jobs">
            {JOBS.map((j, i) => (
              <li key={j.slug} data-reveal style={{ '--i': i % 3 }}>
                <article className="job">
                  <h3>{j.title}</h3>
                  <p className="job-where">{j.location}</p>
                  {/* Made at build time from the Markdown file, with raw HTML escaped (scripts/company-content.mjs). */}
                  {/* eslint-disable-next-line react/no-danger */}
                  {j.html && <div className="job-body" dangerouslySetInnerHTML={{ __html: atHtml(j.html) }} />}
                  <ArrowLink to={`/contact/?interest=careers&role=${encodeURIComponent(j.title)}`}>Apply for {j.title}</ArrowLink>
                </article>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section label="Teams" tone={JOBS.length ? 'soft' : 'light'} className={JOBS.length ? '' : 'band-first'}>
        <Head title="The work each team does" lead="Consultants integrate the systems our clients already run. Engineers build GoHubX, the integration platform and products our consultants and clients use." />
        <TeamWork />
      </Section>

      <Section tone={JOBS.length ? 'light' : 'soft'} id="apply" label="How to apply">
        <div className="apply" data-reveal>
          <Head title="How to apply" align="stack" />
          <div className="apply-steps">
            <p>{JOBS.length ? 'For an open position, use its Apply link. For any other role, write' : 'Write'} to us through the contact form with <strong>Careers</strong> as the topic.</p>
            <ol>
              <li>Say which role or team you want to join, and why.</li>
              <li>Describe the systems and projects you have worked on.</li>
              <li>Include a link to your CV or your LinkedIn profile.</li>
            </ol>
            <div className="apply-actions">
              <Button to="/contact/?interest=careers" kind="ink">Write to us about a role</Button>
              <ArrowLink to={COMPANY.linkedin}>Follow GoTatva on LinkedIn</ArrowLink>
            </div>
          </div>
        </div>
      </Section>

      <Closing title="Questions before you apply?" text="Write to us with Careers as the topic, and name the team you are interested in." interest="careers" cta="Write to us" email={COMPANY.careers} />
    </>
  )
}
