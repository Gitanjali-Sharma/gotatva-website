// Team members: a photo (or a neutral silhouette until one is uploaded), the name and the role.
// Each card opens the person's profile page.
import { Link } from '../router.jsx'
import { TEAMS } from '../data/site.js'
import { Chips } from './ui.jsx'
import { at, atSrcset } from '../base.js'

export function PersonPhoto({ person, sizes, eager = false, className = '' }) {
  if (!person.photo) {
    // A placeholder, replaced as soon as a photo is uploaded in the admin dashboard.
    return (
      <span className={`person-photo person-placeholder ${className}`} aria-hidden="true">
        <svg viewBox="0 0 120 150" focusable="false">
          <circle cx="60" cy="58" r="25" />
          <path d="M14 150c0-31 20.6-50 46-50s46 19 46 50z" />
        </svg>
      </span>
    )
  }
  const { src, srcset, width, height } = person.photo
  return (
    <span className={`person-photo ${className}`}>
      <img src={at(src)} srcSet={atSrcset(srcset) || undefined} sizes={sizes} alt={person.name} width={width} height={height} loading={eager ? undefined : 'lazy'} decoding="async" />
    </span>
  )
}

/** A person's areas of expertise, from the "expertise" field. */
export function PersonTags({ items }) {
  return (
    <ul className="person-tags" aria-label="Expertise">
      {items.map((t) => <li key={t}>{t}</li>)}
    </ul>
  )
}

export function PersonCard({ person, level = 3, sizes, eager, showExpertise = false }) {
  const H = `h${level}`
  return (
    <article className="person-card">
      <PersonPhoto person={person} sizes={sizes} eager={eager} />
      <div className="person-copy">
        <H className="person-name">
          <Link to={person.path} className="person-link">{person.name}</Link>
        </H>
        <p className="person-role">{person.role}</p>
        {showExpertise && person.expertise?.length > 0 && <PersonTags items={person.expertise} />}
      </div>
    </article>
  )
}

/**
 * The team page's cards: a round photo, the name, the role and the first paragraph of the bio.
 * The whole card opens the person's profile, where the full bio is.
 */
export function PeopleCards({ people, level = 3, eager = false }) {
  const H = `h${level}`
  return (
    <ul className="people-cards">
      {people.map((p, i) => (
        <li key={p.slug} data-reveal style={{ '--i': i % 3 }}>
          <article className="person-panel">
            <PersonPhoto person={p} sizes="140px" eager={eager && i < 3} className="person-photo-round" />
            <H className="person-name">
              <Link to={p.path} className="person-link">{p.name}</Link>
            </H>
            <p className="person-role">{p.role}</p>
            <p className="person-intro">{p.intro}</p>
            <span className="person-more" aria-hidden="true">Read full profile</span>
          </article>
        </li>
      ))}
    </ul>
  )
}

/** The teams at GoTatva, what each does and the systems it works with (TEAMS in src/data/site.js). */
export function TeamWork() {
  return (
    <ol className="teams">
      {TEAMS.map((t, i) => (
        <li key={t.id} data-reveal style={{ '--i': i }}>
          <h3>{t.name}</h3>
          <p>{t.text}</p>
          <p className="teams-with">What they work with</p>
          <Chips items={t.tools} />
        </li>
      ))}
    </ol>
  )
}

/** A grid of people. `size` is "lead" for the leadership row and "team" for everyone else. */
export function PeopleGrid({ people, level = 3, size = 'lead', eager = false, showExpertise = false }) {
  const sizes = size === 'lead' ? '(min-width: 1100px) 280px, 46vw' : '(min-width: 1100px) 200px, (min-width: 640px) 30vw, 45vw'
  return (
    <ul className={`people people-${size}`}>
      {people.map((p, i) => (
        <li key={p.slug} data-reveal style={{ '--i': i % 4 }}>
          <PersonCard person={p} level={level} sizes={sizes} eager={eager && i < 4} showExpertise={showExpertise} />
        </li>
      ))}
    </ul>
  )
}
