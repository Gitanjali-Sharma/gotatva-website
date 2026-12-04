// The first screen: what needs attention, shortcuts to start something, and the latest changes.
import { useEffect, useState } from 'react'
import { ExternalLink, Plus } from 'lucide-react'
import { useRepo } from '../store.jsx'
import { A, Ago, Notice, PageHead, errorText } from '../ui.jsx'

const BUILD = { success: { tone: 'ok', text: 'The last site build finished.' }, pending: { tone: 'info', text: 'The site is building now.' }, failure: { tone: 'bad', text: 'The last site build failed.' }, error: { tone: 'bad', text: 'The last site build failed.' } }

export default function Overview() {
  const { data, gh, branch, snap } = useRepo()
  const [recent, setRecent] = useState({ list: null, error: null })
  const [build, setBuild] = useState(null)
  useEffect(() => {
    let live = true
    gh.recentCommits(branch, 8).then(
      (list) => live && setRecent({ list, error: null }),
      (error) => live && setRecent({ list: null, error }),
    )
    gh.buildStatus(snap.head).then((s) => live && setBuild(s))
    return () => {
      live = false
    }
  }, [gh, branch, snap.head])

  const drafts = data.posts.filter((p) => p.fields?.draft)
  const placeholders = data.partners.photos.filter((x) => x.show && /\/placeholder-[^/]*$/.test(x.image)).length
  const noPhoto = data.people.filter((p) => p.fields?.show && !p.fields.photo)
  const broken = [...data.posts, ...data.people, ...data.jobs].filter((i) => i.error)

  const todo = [
    broken.length > 0 && { tone: 'bad', text: `${broken.length} ${broken.length === 1 ? 'file has' : 'files have'} a problem the dashboard cannot read, and the site build stops on ${broken.length === 1 ? 'it' : 'them'}.`, to: broken[0].kind === 'post' ? `/posts/${broken[0].slug}` : broken[0].kind === 'job' ? `/jobs/${broken[0].slug}` : `/team/${broken[0].slug}`, link: 'See the problem' },
    data.partners.error && { tone: 'bad', text: 'The partners file has a problem, and the site build stops on it.', to: '/partners', link: 'See the problem' },
    drafts.length > 0 && { tone: 'info', text: `${drafts.length} blog ${drafts.length === 1 ? 'post is a draft' : 'posts are drafts'}, not on the website yet.`, to: '/posts', link: 'See drafts' },
    placeholders > 0 && { tone: 'warn', text: `${placeholders} placeholder ${placeholders === 1 ? 'photo is' : 'photos are'} showing on the partners page.`, to: '/partners', link: 'Replace or hide them' },
    noPhoto.length > 0 && { tone: 'warn', text: `${noPhoto.length} ${noPhoto.length === 1 ? 'person' : 'people'} on the team page ${noPhoto.length === 1 ? 'has' : 'have'} no photo.`, to: `/team/${noPhoto[0].slug}`, link: noPhoto.length === 1 ? 'Add the photo' : 'Start with the first' },
  ].filter(Boolean)

  return (
    <div className="page">
      <PageHead title="Overview" lead="What needs attention on the website, and the latest changes." />

      <section className="group" aria-labelledby="todo-title">
        <h2 id="todo-title" className="group-title">
          Needs attention
        </h2>
        {todo.length === 0 ? (
          <p className="muted">Nothing needs attention.</p>
        ) : (
          <ul className="todo">
            {todo.map((t) => (
              <li key={t.text} className={`todo-item todo-${t.tone}`}>
                <span>{t.text}</span>
                <A to={t.to}>{t.link}</A>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="group" aria-labelledby="start-title">
        <h2 id="start-title" className="group-title">
          Start something
        </h2>
        <div className="starts">
          <A to="/posts/new" className="btn btn-quiet">
            <Plus size={16} aria-hidden="true" /> Write a blog post
          </A>
          <A to="/jobs/new" className="btn btn-quiet">
            <Plus size={16} aria-hidden="true" /> Add an open position
          </A>
          <A to="/team/new" className="btn btn-quiet">
            <Plus size={16} aria-hidden="true" /> Add a team member
          </A>
          <A to="/partners" className="btn btn-quiet">
            <Plus size={16} aria-hidden="true" /> Add a partner logo or photo
          </A>
        </div>
      </section>

      <section className="group" aria-labelledby="recent-title">
        <h2 id="recent-title" className="group-title">
          Recent changes
        </h2>
        {build && BUILD[build.state] && (
          <p className={`build build-${BUILD[build.state].tone}`}>
            {BUILD[build.state].text}{' '}
            {build.statuses?.[0]?.target_url && (
              <a href={build.statuses[0].target_url} target="_blank" rel="noopener">
                Details <ExternalLink size={14} aria-hidden="true" />
              </a>
            )}
          </p>
        )}
        {recent.error ? (
          <Notice tone="bad">{errorText(recent.error)}</Notice>
        ) : !recent.list ? (
          <p className="muted">Loading…</p>
        ) : (
          <ul className="rows">
            {recent.list.map((c) => (
              <li key={c.sha} className="row row-commit">
                <div className="row-main">
                  <p className="row-title">{c.commit.message.split('\n')[0]}</p>
                  <p className="row-sub">
                    {c.author?.login || c.commit.author?.name}, <Ago at={c.commit.author?.date} />
                  </p>
                </div>
                <a className="row-link" href={c.html_url} target="_blank" rel="noopener">
                  On GitHub <ExternalLink size={14} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
