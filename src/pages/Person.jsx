// One team member's profile: photo, role and bio, from content/team/<slug>.md.
import { LEADERSHIP, STAFF } from '../company.js'
import { ArrowLink, Button, PageHero, Section } from '../components/ui.jsx'
import { PeopleGrid, PersonPhoto, PersonTags } from '../components/People.jsx'
import Closing from '../components/Closing.jsx'

function PersonView({ person }) {
  const group = person.group === 'leadership' ? LEADERSHIP : STAFF
  const others = group.filter((p) => p.slug !== person.slug).slice(0, 4)
  return (
    <>
      <PageHero
        id="person-title"
        className="hero-compact hero-person"
        crumbs={[['Company', '/company/'], ['Meet the team', '/company/team/'], [person.name]]}
        title={person.name}
        lead={person.role}
      />
      <Section label={`About ${person.name}`} className="band-first">
        <div className="profile">
          <PersonPhoto person={person} sizes="(min-width: 900px) 360px, 70vw" eager className="profile-photo" />
          <div className="profile-copy">
            {person.expertise.length > 0 && <PersonTags items={person.expertise} />}
            {/* Made at build time from the Markdown bio, with raw HTML escaped (scripts/company-content.mjs). */}
            {/* eslint-disable-next-line react/no-danger */}
            <div className="profile-bio" dangerouslySetInnerHTML={{ __html: person.html }} />
            {(person.linkedin || others.length === 0) && (
              <div className="profile-actions">
                {person.linkedin && <Button to={person.linkedin} kind="ink" icon="arrow-up-right">{person.name} on LinkedIn</Button>}
                {others.length === 0 && <ArrowLink to="/company/team/">Meet the team</ArrowLink>}
              </div>
            )}
          </div>
        </div>
      </Section>
      {others.length > 0 && (
        <Section tone="soft" label={person.group === 'leadership' ? 'More of the leadership' : 'More of the team'}>
          <div className="post-more-head" data-reveal>
            <h2 className="h2">{person.group === 'leadership' ? 'Leadership' : 'The team'}</h2>
            <ArrowLink to="/company/team/">Meet the team</ArrowLink>
          </div>
          <PeopleGrid people={others} size={person.group === 'leadership' ? 'lead' : 'team'} />
        </Section>
      )}
      <Closing title={`Write to ${person.name.split(' ')[0]} and the team.`} text="Tell us what you are working on, and we will put you in touch with the right person." />
    </>
  )
}

export default function Person({ meta }) {
  return <PersonView key={meta.slug} person={meta.person} />
}
