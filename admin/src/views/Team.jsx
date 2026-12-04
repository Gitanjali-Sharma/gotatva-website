// Team members on the Meet the team page, each with a profile page.
import { useMemo, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { useRepo } from '../store.jsx'
import { A, Button, Field, PageHead, Thumb, Toggle, useRoute } from '../ui.jsx'
import { PictureField, MarkdownField, PreviewFrame, usePreviewPictures, personStops } from '../editing.jsx'
import { useItemEditor, useSaveItem, EditorLayout, FormSection, PreviewTabs, MissingItem, BrokenItem, DeleteButton, FieldErrorsNotice } from './common.jsx'
import { blankPerson, writePerson, checkPerson, hasErrors, DIRS, UPLOADS, GROUPS, LIMITS } from '../lib/content.js'
import { personPreview } from '../lib/preview.js'

const Silhouette = () => (
  <span className="avatar avatar-empty" aria-hidden="true">
    <svg viewBox="0 0 120 150">
      <circle cx="60" cy="58" r="25" />
      <path d="M14 150c0-31 20.6-50 46-50s46 19 46 50z" />
    </svg>
  </span>
)

export function TeamList() {
  const { data } = useRepo()
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const match = (p) => !q || `${p.fields?.name} ${p.fields?.role}`.toLowerCase().includes(q)
  const shown = data.people.filter((p) => p.fields?.show).length
  return (
    <div className="page">
      <PageHead
        title="Team"
        lead={`People on the Meet the team page. ${shown} of ${data.people.length} are shown; the others are kept here without being published.`}
        actions={
          <A to="/team/new" className="btn btn-primary">
            <Plus size={16} aria-hidden="true" /> Add a person
          </A>
        }
      />
      <div className="search">
        <label htmlFor="team-search" className="visually-hidden">
          Find a person
        </label>
        <input id="team-search" className="input" type="search" placeholder="Find by name or job title" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {GROUPS.map((g) => {
        const people = data.people.filter((p) => (p.fields?.group || 'team') === g.value && match(p))
        if (!people.length) return null
        return (
          <section key={g.value} className="group">
            <h2 className="group-title">{g.label}</h2>
            <ul className="rows">
              {people.map((p) => (
                <li key={p.slug} className={`row row-person${p.fields?.show ? '' : ' row-muted'}`}>
                  <Thumb src={p.fields?.photo} className="avatar" fallback={<Silhouette />} />
                  <div className="row-main">
                    <A to={`/team/${p.slug}`} className="row-title">
                      {p.fields?.name || p.slug}
                    </A>
                    {p.error ? <p className="row-sub bad">This file has a problem: {p.error}</p> : <p className="row-sub">{p.fields.role}</p>}
                  </div>
                  <div className="row-meta">{p.fields && <span className="num">Order {p.fields.order}</span>}</div>
                  <p className="row-state">{p.fields ? (p.fields.show ? (p.fields.photo ? 'Shown' : 'Shown, no photo') : 'Hidden') : ''}</p>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      {q && !data.people.some(match) && <p className="muted">Nobody matches "{query}".</p>}
    </div>
  )
}

export function PersonEditor({ slug }) {
  const { data, exists, dims } = useRepo()
  const { navigate } = useRoute()
  const ed = useItemEditor({ items: data.people, slug, blank: blankPerson, write: writePerson, dir: DIRS.person, titleField: 'name' })
  const saveItem = useSaveItem()
  const [tag, setTag] = useState('')
  const { fields: f, set, isNew, item } = ed
  const back = { to: '/team', label: 'Team' }
  const { resolve, tick } = usePreviewPictures(f.photo ? [f.photo] : [])
  const html = useMemo(() => personPreview(f, resolve), [f, tick]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!isNew && !item) return <MissingItem back={back} what="person" />
  if (item?.error) return <BrokenItem back={back} item={item} />

  const ctx = { exists, dims, isNew, slugTaken: (s) => data.people.some((p) => p.slug === s) }
  const { errors: allErrors, warnings } = checkPerson(f, ed.fileSlug, ctx)
  const errors = ed.tried ? allErrors : {}

  const save = async () => {
    ed.setTried(true)
    if (hasErrors(allErrors)) return
    const snapshot = await saveItem(ed, { fields: f, message: `Website: ${isNew ? 'add' : 'update'} team member "${ed.fileSlug}"`, done: 'Saved. The team page shows the change after the next site build.' })
    if (snapshot && isNew) navigate(`/team/${ed.fileSlug}`, { force: true })
  }
  const addTag = () => {
    const t = tag.trim()
    if (!t || f.expertise.length >= LIMITS.expertise || f.expertise.includes(t)) return
    set('expertise', [...f.expertise, t])
    setTag('')
  }

  const actions = (
    <>
      {!isNew && <DeleteButton ed={ed} what="person" message={`Website: delete team member "${slug}"`} back="/team" />}
      <Button kind="primary" onClick={save} busy={ed.saving} disabled={!isNew && !ed.dirty}>
        {isNew ? 'Add person' : 'Save changes'}
      </Button>
    </>
  )

  const form = (
    <>
      <FieldErrorsNotice errors={errors} tried={ed.tried} action="save" />
      <FormSection title="Person">
        <div className="field-pair">
          <Field label="Name" error={errors.name || errors.slug}>
            {(a) => <input {...a} className="input input-title" value={f.name} onChange={(e) => set('name', e.target.value)} />}
          </Field>
          <Field label="Job title" error={errors.role} hint="As it should appear, for example Chief Marketing Officer.">
            {(a) => <input {...a} className="input" value={f.role} onChange={(e) => set('role', e.target.value)} />}
          </Field>
        </div>
        {isNew && f.name.trim() && <p className="address">Profile address: /company/team/{ed.fileSlug}/</p>}
        <div className="field-pair">
          <Field label="Section" error={errors.group}>
            {(a) => (
              <select {...a} className="input" value={f.group} onChange={(e) => set('group', e.target.value)}>
                {GROUPS.map((g) => (
                  <option key={g.value} value={g.value}>
                    {g.label}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Order" error={errors.order} hint="Lower numbers come first within the section.">
            {(a) => <input {...a} className="input input-num" type="number" min="0" step="1" value={f.order} onChange={(e) => set('order', e.target.value === '' ? '' : Number(e.target.value))} />}
          </Field>
        </div>
        <Toggle checked={f.show} onChange={(v) => set('show', v)} label="Show on the website" description={f.show ? 'On the team page, with a profile page.' : 'Kept here without being published.'} />
      </FormSection>

      <FormSection title="Photo">
        <PictureField label="Photo" optional shape="round" value={f.photo} onChange={(v) => set('photo', v)} role="person" folder={UPLOADS.person} uploads={ed.uploads} error={errors.photo} warning={warnings.photo} alt={f.name} hint="Head and shoulders, at least 800 pixels wide. It is shown in a circle. Without a photo, an outline is shown." />
      </FormSection>

      <FormSection title="Profile">
        <Field label="Areas of expertise" optional error={errors.expertise} hint={`Up to ${LIMITS.expertise} short areas taken from the bio, for example Oracle OTM. Shown under the job title.`}>
          {(a) => (
            <div className="tags-field">
              {f.expertise.length > 0 && (
                <ul className="tags">
                  {f.expertise.map((t) => (
                    <li key={t} className="tag">
                      {t}
                      <button type="button" aria-label={`Remove ${t}`} onClick={() => set('expertise', f.expertise.filter((x) => x !== t))}>
                        <X size={14} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {f.expertise.length < LIMITS.expertise && (
                <div className="tag-add">
                  <input
                    {...a}
                    className="input"
                    value={tag}
                    maxLength={LIMITS.expertiseLength}
                    onChange={(e) => setTag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addTag()
                      }
                    }}
                  />
                  <Button onClick={addTag} disabled={!tag.trim()}>
                    Add
                  </Button>
                </div>
              )}
            </div>
          )}
        </Field>
        <Field label="LinkedIn profile" optional error={errors.linkedin}>
          {(a) => <input {...a} className="input" inputMode="url" placeholder="https://www.linkedin.com/in/name/" value={f.linkedin} onChange={(e) => set('linkedin', e.target.value)} />}
        </Field>
        <MarkdownField label="Bio" value={f.body} onChange={(v) => set('body', v)} error={errors.body} tools={['bold', 'italic', 'link', 'ul']} rows={12} hint="Two or three short paragraphs in the third person. The first paragraph is shown on the team page." />
      </FormSection>
    </>
  )

  const preview = <PreviewTabs tabs={[{ id: 'site', label: 'Team page', render: () => <PreviewFrame html={html} title="Preview of the team card and profile" /> }]} />
  return <EditorLayout back={back} title={isNew ? 'New team member' : f.name || slug} stops={personStops(isNew ? null : item, isNew)} actions={actions} form={form} preview={preview} />
}
