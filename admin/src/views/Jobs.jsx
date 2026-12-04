// Open positions on the careers page: the list and the editor.
import { useMemo } from 'react'
import { Plus } from 'lucide-react'
import { useRepo } from '../store.jsx'
import { A, Button, Field, PageHead, Toggle, Track, useRoute } from '../ui.jsx'
import { MarkdownField, PreviewFrame, jobStops } from '../editing.jsx'
import { useItemEditor, useSaveItem, EditorLayout, FormSection, PreviewTabs, MissingItem, BrokenItem, DeleteButton, FieldErrorsNotice } from './common.jsx'
import { blankJob, writeJob, checkJob, hasErrors, DIRS } from '../lib/content.js'
import { jobPreview } from '../lib/preview.js'

export function JobsList() {
  const { data } = useRepo()
  const shown = data.jobs.filter((j) => j.fields?.show).length
  return (
    <div className="page">
      <PageHead
        title="Open positions"
        lead={`Roles on the careers page, in order. ${shown} of ${data.jobs.length} ${data.jobs.length === 1 ? 'is' : 'are'} shown. Hide a role when it is filled, or delete it.`}
        actions={
          <A to="/jobs/new" className="btn btn-primary">
            <Plus size={16} aria-hidden="true" /> New position
          </A>
        }
      />
      {data.jobs.length === 0 ? (
        <div className="empty">
          <h2>No open positions</h2>
          <p>The careers page then invites people to write in about any role. Add a position when you are hiring.</p>
        </div>
      ) : (
        <ul className="rows">
          {data.jobs.map((j) => (
              <li key={j.slug} className={`row${j.fields?.show ? '' : ' row-muted'}`}>
                <div className="row-main">
                  <A to={`/jobs/${j.slug}`} className="row-title">
                    {j.fields?.title || j.slug}
                  </A>
                  {j.error ? <p className="row-sub bad">This file has a problem: {j.error}</p> : <p className="row-sub">{j.fields.location}</p>}
                </div>
                <div className="row-meta">{j.fields && <span className="num">Order {j.fields.order}</span>}</div>
                {j.fields && <Track compact stops={jobStops(j)} />}
                <p className="row-state">{!j.fields ? '' : !j.fields.show ? 'Hidden' : 'Shown'}</p>
              </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function JobEditor({ slug }) {
  const { data, exists, dims } = useRepo()
  const { navigate } = useRoute()
  const ed = useItemEditor({ items: data.jobs, slug, blank: blankJob, write: writeJob, dir: DIRS.job, titleField: 'title' })
  const saveItem = useSaveItem()
  const { fields: f, set, isNew, item } = ed
  const back = { to: '/jobs', label: 'Open positions' }
  const html = useMemo(() => jobPreview(f), [f])

  if (!isNew && !item) return <MissingItem back={back} what="position" />
  if (item?.error) return <BrokenItem back={back} item={item} />

  const ctx = { exists, dims, isNew, slugTaken: (s) => data.jobs.some((j) => j.slug === s) }
  const { errors: allErrors } = checkJob(f, ed.fileSlug, ctx)
  const errors = ed.tried ? allErrors : {}

  const save = async () => {
    ed.setTried(true)
    if (hasErrors(allErrors)) return
    const snapshot = await saveItem(ed, {
      fields: f,
      message: `Website: ${isNew ? 'add' : 'update'} open position "${ed.fileSlug}"`,
      done: 'Saved. The careers page shows the change after the next site build.',
    })
    if (snapshot && isNew) navigate(`/jobs/${ed.fileSlug}`, { force: true })
  }

  const actions = (
    <>
      {!isNew && <DeleteButton ed={ed} what="position" message={`Website: delete open position "${slug}"`} back="/jobs" />}
      <Button kind="primary" onClick={save} busy={ed.saving} disabled={!isNew && !ed.dirty}>
        {isNew ? 'Add position' : 'Save changes'}
      </Button>
    </>
  )

  const form = (
    <>
      <FieldErrorsNotice errors={errors} tried={ed.tried} action="save" />
      <FormSection title="Position">
        <Field label="Role" error={errors.title || errors.slug}>
          {(a) => <input {...a} className="input input-title" value={f.title} onChange={(e) => set('title', e.target.value)} />}
        </Field>
        <div className="field-pair">
          <Field label="Location" error={errors.location} hint="For example Hyderabad, India, or Remote.">
            {(a) => <input {...a} className="input" value={f.location} onChange={(e) => set('location', e.target.value)} />}
          </Field>
          <Field label="Order" error={errors.order} hint="Lower numbers come first.">
            {(a) => <input {...a} className="input input-num" type="number" min="0" step="1" value={f.order} onChange={(e) => set('order', e.target.value === '' ? '' : Number(e.target.value))} />}
          </Field>
        </div>
        <Toggle checked={f.show} onChange={(v) => set('show', v)} label="Show on the careers page" description={f.show ? 'Listed with an Apply link.' : 'Kept here, not shown. Turn this off when the role is filled.'} />
        <MarkdownField label="What the role needs" optional value={f.body} onChange={(v) => set('body', v)} error={errors.body} tools={['bold', 'italic', 'link', 'ul']} rows={9} hint="A short bulleted list of skills and experience." />
      </FormSection>

    </>
  )

  const preview = (
    <PreviewTabs
      tabs={[
        { id: 'site', label: 'Careers page', render: () => <PreviewFrame html={html} title="Preview of the position on the careers page" /> },
      ]}
    />
  )

  return <EditorLayout back={back} title={isNew ? 'New position' : f.title || slug} stops={jobStops(isNew ? null : item, isNew)} actions={actions} form={form} preview={preview} />
}
