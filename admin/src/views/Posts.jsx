// Blog posts: the list, and the editor with drafts, publishing, the cover picture and the text.
import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { useRepo } from '../store.jsx'
import { A, Button, Counter, Dialog, Field, PageHead, Track, useRoute } from '../ui.jsx'
import { PictureField, MarkdownField, PreviewFrame, usePreviewPictures, picturesInBody, postStops } from '../editing.jsx'
import { useItemEditor, useSaveItem, EditorLayout, FormSection, PreviewTabs, MissingItem, BrokenItem, DeleteButton, FieldErrorsNotice } from './common.jsx'
import { blankPost, writePost, checkPost, hasErrors, dateLabel, TOPICS, DIRS, UPLOADS, LIMITS, SLUG } from '../lib/content.js'
import { postPreview } from '../lib/preview.js'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'draft', label: 'Drafts' },
  { id: 'published', label: 'Published' },
]

export function PostsList() {
  const { data } = useRepo()
  const [filter, setFilter] = useState('all')
  const posts = data.posts.filter((p) => filter === 'all' || (p.fields && (filter === 'draft' ? p.fields.draft : !p.fields.draft)))
  return (
    <div className="page">
      <PageHead
        title="Blog posts"
        lead="Posts appear at /blog/ once published. Until then a post is a draft, visible only here."
        actions={
          <A to="/posts/new" className="btn btn-primary">
            <Plus size={16} aria-hidden="true" /> New post
          </A>
        }
      />
      {data.posts.length > 0 && (
        <div className="filters" role="group" aria-label="Show">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" className="filter" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
      )}
      {data.posts.length === 0 ? (
        <div className="empty">
          <h2>No posts yet</h2>
          <p>Write the first one. It stays a draft, visible only here, until you publish it.</p>
          <A to="/posts/new" className="btn btn-primary">
            <Plus size={16} aria-hidden="true" /> Write a post
          </A>
        </div>
      ) : posts.length === 0 ? (
        <p className="muted">No posts match.</p>
      ) : (
        <ul className="rows">
          {posts.map((p) => (
              <li key={p.slug} className="row">
                <div className="row-main">
                  <A to={`/posts/${p.slug}`} className="row-title">
                    {p.fields?.title || p.slug}
                  </A>
                  {p.error ? <p className="row-sub bad">This file has a problem: {p.error}</p> : <p className="row-sub">{p.fields.summary || 'No summary yet'}</p>}
                </div>
                <div className="row-meta">
                  {p.fields?.topic && <span>{p.fields.topic}</span>}
                  {p.fields?.date && <span className="num">{dateLabel(p.fields.date)}</span>}
                </div>
                {p.fields && <Track compact stops={postStops(p)} />}
                <p className="row-state">{p.fields ? (p.fields.draft ? 'Draft' : 'Published') : ''}</p>
              </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function PostEditor({ slug }) {
  const { data, exists, dims, settings } = useRepo()
  const { navigate } = useRoute()
  const ed = useItemEditor({ items: data.posts, slug, blank: blankPost, write: writePost, dir: DIRS.post, titleField: 'title' })
  const saveItem = useSaveItem()
  const [confirm, setConfirm] = useState(null)
  const { fields: f, set, isNew, item } = ed
  const back = { to: '/posts', label: 'Blog posts' }

  const pictures = useMemo(() => [f.cover, ...picturesInBody(f.body)].filter(Boolean), [f.cover, f.body])
  const { resolve, tick } = usePreviewPictures(pictures)
  const html = useMemo(() => postPreview(f, resolve), [f, tick]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!isNew && !item) return <MissingItem back={back} what="post" />
  if (item?.error) return <BrokenItem back={back} item={item} />

  const ctx = { exists, dims, isNew, slugTaken: (s) => data.posts.some((p) => p.slug === s) }
  const wasDraft = isNew || item.fields.draft
  const publishCheck = checkPost(f, ed.fileSlug, ctx, { publish: true })
  const draftCheck = checkPost(f, ed.fileSlug, ctx, { publish: false })
  const shown = ed.tried === 'publish' || !wasDraft ? publishCheck : draftCheck
  const errors = ed.tried ? shown.errors : {}
  const warnings = { ...shown.warnings }

  const run = async (kind) => {
    const publish = kind === 'publish' || (kind === 'save' && !wasDraft)
    const next = { ...f, draft: kind === 'draft' ? true : kind === 'unpublish' ? true : publish ? false : f.draft }
    const check = checkPost(next, ed.fileSlug, ctx, { publish: !next.draft })
    ed.setTried(next.draft ? 'draft' : 'publish')
    if (hasErrors(check.errors)) return
    const verb = isNew ? 'add' : 'update'
    const message = `Website: ${verb} blog post "${ed.fileSlug}"${kind === 'publish' ? ' (publish)' : kind === 'unpublish' ? ' (move to drafts)' : ''}`
    const done = { draft: 'Draft saved. It is not on the website.', publish: 'Published. It appears on the website after the next site build.', unpublish: 'Moved to drafts. It leaves the website after the next site build.', save: 'Saved. The website shows the change after the next site build.' }[kind]
    const snapshot = await saveItem(ed, { fields: next, message, done })
    if (!snapshot) return
    ed.setFields(next)
    setConfirm(null)
    if (isNew) navigate(`/posts/${ed.fileSlug}`, { force: true })
  }

  const actions = (
    <>
      {!isNew && <DeleteButton ed={ed} what="post" message={`Website: delete blog post "${slug}"`} back="/posts" />}
      {!wasDraft && (
        <Button onClick={() => setConfirm('unpublish')} disabled={ed.saving}>
          Move to drafts
        </Button>
      )}
      {wasDraft ? (
        <>
          <Button onClick={() => run('draft')} busy={ed.saving && confirm === null}>
            Save draft
          </Button>
          <Button
            kind="primary"
            onClick={() => {
              ed.setTried('publish')
              if (!hasErrors(publishCheck.errors)) setConfirm('publish')
            }}
            disabled={ed.saving}
          >
            Publish
          </Button>
        </>
      ) : (
        <Button kind="primary" onClick={() => run('save')} busy={ed.saving} disabled={!ed.dirty}>
          Save changes
        </Button>
      )}
    </>
  )

  const form = (
    <>
      <FieldErrorsNotice errors={errors} tried={ed.tried} action={ed.tried === 'publish' ? 'publish' : 'save'} />
      <FormSection title="Post">
        <Field label="Title" error={errors.title} counter={<Counter value={f.title} max={LIMITS.postTitle} />} hint="Say what the reader learns. About 60 characters shows in full in search results.">
          {(a) => <input {...a} className="input input-title" value={f.title} onChange={(e) => set('title', e.target.value)} />}
        </Field>
        {isNew ? (
          <Field label="Address" error={errors.slug} hint="Made from the title. It cannot change after the first save, so links keep working.">
            {(a) => (
              <div className="input-affix">
                <span>/blog/</span>
                <input {...a} className="input" value={ed.fileSlug} onChange={(e) => ed.setAddress(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))} />
                <span>/</span>
              </div>
            )}
          </Field>
        ) : (
          <p className="address">
            Address:{' '}
            {wasDraft ? (
              <span>/blog/{slug}/</span>
            ) : (
              <a href={`${settings.siteUrl}/blog/${slug}/`} target="_blank" rel="noopener">
                {settings.siteUrl.replace(/^https:\/\//, '')}/blog/{slug}/
              </a>
            )}
          </p>
        )}
        <Field label="Summary" error={errors.summary} counter={<Counter value={f.summary} max={LIMITS.summary} />} hint="One or two sentences. Shown under the title, in search results and in link previews.">
          {(a) => <textarea {...a} className="input" rows={3} value={f.summary} onChange={(e) => set('summary', e.target.value)} />}
        </Field>
        <div className="field-pair">
          <Field label="Topic" optional>
            {(a) => (
              <select {...a} className="input" value={f.topic} onChange={(e) => set('topic', e.target.value)}>
                <option value="">No topic</option>
                {TOPICS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
                {f.topic && !TOPICS.includes(f.topic) && <option>{f.topic}</option>}
              </select>
            )}
          </Field>
          <Field label="Author" optional hint="Leave empty to publish it as GoTatva.">
            {(a) => <input {...a} className="input" value={f.author} onChange={(e) => set('author', e.target.value)} />}
          </Field>
        </div>
        <div className="field-pair">
          <Field label="Publish date" error={errors.date}>
            {(a) => <input {...a} type="date" className="input" value={f.date} onChange={(e) => set('date', e.target.value)} />}
          </Field>
          <Field label="Last updated" optional error={errors.updated} hint="Only after a meaningful change to a published post.">
            {(a) => <input {...a} type="date" className="input" value={f.updated} onChange={(e) => set('updated', e.target.value)} />}
          </Field>
        </div>
      </FormSection>

      <FormSection title="Cover picture">
        <PictureField label="Cover" optional value={f.cover} onChange={(v) => set('cover', v)} role="cover" folder={UPLOADS.post} uploads={ed.uploads} error={errors.cover} warning={warnings.cover} alt={f.cover_alt} hint="At least 1200 × 630 pixels. Also the picture in link previews when the post is shared." />
        {f.cover && (
          <Field label="Picture description" error={errors.cover_alt} warning={warnings.cover_alt} hint="What the picture shows, for people who cannot see it.">
            {(a) => <input {...a} className="input" value={f.cover_alt} onChange={(e) => set('cover_alt', e.target.value)} />}
          </Field>
        )}
      </FormSection>

      <FormSection title="Text">
        <MarkdownField label="Post text" value={f.body} onChange={(v) => set('body', v)} error={errors.body} tools={['h2', 'h3', 'bold', 'italic', 'link', 'ul', 'ol', 'quote']} pictures={{ folder: UPLOADS.post, uploads: ed.uploads }} rows={20} hint="Use Heading for sections; the title is already the main heading." />
      </FormSection>

    </>
  )

  const preview = (
    <PreviewTabs
      tabs={[
        { id: 'site', label: 'Website', render: () => <PreviewFrame html={html} title="Preview of the post on the website" /> },
      ]}
    />
  )

  return (
    <>
      <EditorLayout back={back} title={isNew ? 'New post' : f.title || slug} stops={postStops(isNew ? null : item, isNew)} actions={actions} form={form} preview={preview} />
      <Dialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm === 'publish' ? 'Publish this post?' : 'Move this post to drafts?'}
        actions={
          <>
            <Button onClick={() => setConfirm(null)}>Cancel</Button>
            <Button kind="primary" busy={ed.saving} onClick={() => run(confirm)}>
              {confirm === 'publish' ? 'Publish' : 'Move to drafts'}
            </Button>
          </>
        }
      >
        {confirm === 'publish' ? (
          <p>
            It appears at <b>/blog/{ed.fileSlug}/</b> after the next site build.
          </p>
        ) : (
          <p>It leaves the website after the next site build and stays here as a draft.</p>
        )}
      </Dialog>
    </>
  )
}

export { SLUG }
