// Meet the team: the leadership, then everyone else marked "show" in content/team (admin dashboard).
import { JOBS, LEADERSHIP, STAFF } from '../company.js'
import { IMPACT } from '../data/company.js'
import { ArrowLink, Button, Head, PageHero, Section } from '../components/ui.jsx'
import { PeopleCards, TeamWork } from '../components/People.jsx'
import { Impact } from '../components/Partners.jsx'

// The team numbers from gotatva.com: experience and the size of each discipline.
const TEAM_NUMBERS = ['Collective years of experience', 'Integration specialists', 'Oracle consultants', 'Full-stack developers']
import Closing from '../components/Closing.jsx'

export default function Team() {
  const roles = JOBS.length
  return (
    <>
      <PageHero
        id="team-title"
        className="hero-compact"
        crumbs={[['Company', '/company/'], ['Meet the team']]}
        title="Meet the team"
        lead={STAFF.length ? 'The people who lead GoTatva, and the consultants and engineers who build and run our clients’ integrations.' : 'The people who lead GoTatva.'}
        actions={<Button to="/careers/" kind="ghost">{roles ? `Join us: ${roles} open ${roles === 1 ? 'role' : 'roles'}` : 'Work at GoTatva'}</Button>}
      />

      {LEADERSHIP.length > 0 && (
        <Section tone="soft" label="Our leadership" className="band-first">
          <Head title="Our leadership" align="center" />
          <PeopleCards people={LEADERSHIP} eager />
        </Section>
      )}

      <Section label="What the team brings">
        <Head title="What the team brings" lead="Consultants and engineers across integration, Oracle and the GoHubX platform, and the systems each team works with." />
        <Impact items={TEAM_NUMBERS.map((label) => IMPACT.find((n) => n.label === label)).filter(Boolean)} />
        <div className="team-work">
          <TeamWork />
        </div>
      </Section>

      {STAFF.length > 0 && (
        <Section tone="soft" label="The team">
          <Head title="The team" align="center" lead="Consultants and engineers across integration, Oracle and the GoHubX platform." />
          <PeopleCards people={STAFF} />
        </Section>
      )}

      <Section tone={STAFF.length ? 'light' : 'soft'} label="Join the team">
        <div className="team-join" data-reveal>
          <h2 className="h3">Join the team</h2>
          <p>{roles ? `We are hiring for ${roles} ${roles === 1 ? 'role' : 'roles'}. See what each team does, and how to apply.` : 'See the work each team does, and how to apply.'}</p>
          <ArrowLink to="/careers/">Careers at GoTatva</ArrowLink>
        </div>
      </Section>

      <Closing title="Talk to the team." text="Tell us about your integration, Oracle programme or project, and the right person will reply." />
    </>
  )
}
