// What the post, job and team editors have in common: the editing state, the layout and deleting.
import { useMemo, useRef, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { useRepo } from '../store.jsx'
import { A, Button, Dialog, Notice, PageHead, Track, useLeaveGuard, useRoute, useToast, errorText } from '../ui.jsx'
import { usePendingUploads } from '../editing.jsx'
import { slugify } from '../lib/content.js'

/**
 * Editing state for one file. `items` is the collection, `slug` the item or 'new'.
 * write(fields, previousText) gives the file's text.
 */
export function useItemEditor({ items, slug, blank, write, dir, titleField }) {
  const isNew = slug === 'new'
  const item = isNew ? null : items.find((i) => i.slug === slug)
  const startFields = () => (item?.fields ? JSON.parse(JSON.stringify(item.fields)) : blank())
  const [fields, setFields] = useState(startFields)
  const initial = useRef(JSON.stringify(fields))
  const base = useRef({ sha: item?.sha ?? null, text: item?.text ?? '' })
  const [address, setAddress] = useState(null)
  const uploads = usePendingUploads()
  const [tried, setTried] = useState(false)
  const [saving, setSaving] = useState(false)

  const set = (key, value) => setFields((f) => ({ ...f, [key]: value }))
  const fileSlug = isNew ? (address ?? slugify(fields[titleField] || '')) : slug
  const path = `${dir}/${fileSlug}.md`
  const dirty = JSON.stringify(fields) !== initial.current
  useLeaveGuard(dirty && !saving)

  return {
    isNew,
    item,
    fields,
    set,
    setFields,
    fileSlug,
    path,
    address,
    setAddress,
    dirty,
    uploads,
    tried,
    setTried,
    saving,
    setSaving,
    text: (f = fields) => write(f, base.current.text || undefined),
    base,
    /** After a save: what is saved now becomes the starting point. */
    settle(snapshot, savedFields) {
      base.current = { sha: snapshot.files.get(path)?.sha ?? null, text: snapshot.texts.get(path) ?? '' }
      initial.current = JSON.stringify(savedFields)
      uploads.clear()
    },
  }
}

/** Saves one item's file with its uploads. Returns the snapshot after the save, or null if it failed. */
export function useSaveItem() {
  const { save } = useRepo()
  const toast = useToast()
  return async (ed, { fields, message, done }) => {
    ed.setSaving(true)
    try {
      const result = await save({ message, texts: { [ed.path]: ed.text(fields) }, uploads: ed.uploads.list, base: { [ed.path]: ed.isNew ? null : ed.base.current.sha } })
      const n = result.unused.length
      toast(done + (n ? ` ${n === 1 ? 'A picture nothing uses any more was' : `${n} pictures nothing uses any more were`} removed too.` : ''))
      ed.settle(result.snapshot, fields)
      return result.snapshot
    } catch (e) {
      toast(errorText(e), 'bad')
      return null
    } finally {
      ed.setSaving(false)
    }
  }
}

export function EditorLayout({ back, title, stops, actions, notice, form, preview }) {
  return (
    <div className="page page-editor">
      <PageHead back={back} title={title} actions={actions} />
      {stops && <Track stops={stops} />}
      {notice}
      <div className="editor">
        <div className="editor-form">{form}</div>
        <aside className="editor-preview" aria-label="Preview">
          {preview}
        </aside>
      </div>
    </div>
  )
}

export function FormSection({ title, children, lead }) {
  return (
    <section className="form-section">
      <h2>{title}</h2>
      {lead && <p className="form-lead">{lead}</p>}
      {children}
    </section>
  )
}

/** Tabs for the preview pane. tabs: [{ id, label, render }] */
export function PreviewTabs({ tabs }) {
  const [active, setActive] = useState(tabs[0].id)
  const current = tabs.find((t) => t.id === active) || tabs[0]
  if (tabs.length === 1) return <div className="preview-pane">{current.render()}</div>
  return (
    <div className="preview-pane">
      <div className="tabs" role="tablist" aria-label="Preview">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={t.id === current.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={t.id === current.id ? 0 : -1}
            className="tab"
            onClick={() => setActive(t.id)}
            onKeyDown={(e) => {
              if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
              const i = tabs.findIndex((x) => x.id === current.id)
              const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]
              setActive(next.id)
              document.getElementById(`tab-${next.id}`)?.focus()
            }}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${current.id}`} aria-labelledby={`tab-${current.id}`} className="tab-panel">
        {current.render()}
      </div>
    </div>
  )
}

export function MissingItem({ back, what }) {
  return (
    <div className="page">
      <PageHead back={back} title={`This ${what} is not here`} lead="It may have been deleted or renamed. Go back to the list to find it." />
    </div>
  )
}

export function BrokenItem({ back, item }) {
  const { settings, branch } = useRepo()
  return (
    <div className="page">
      <PageHead back={back} title={`${item.path} cannot be opened here`} />
      <Notice tone="bad" title="The file's fields could not be read">
        <p>{item.error}</p>
        <p>
          Fix it on GitHub:{' '}
          <a href={`https://github.com/${settings.repo}/edit/${branch}/${item.path}`} target="_blank" rel="noopener">
            edit {item.path}
          </a>
          . The site build stops on this file until it is fixed.
        </p>
      </Notice>
    </div>
  )
}

/**
 * Deleting an item: shows what goes with it (pictures nothing else uses), then makes one commit and
 * goes back to the list.
 */
export function DeleteButton({ ed, what, message, back }) {
  const { save, planSave } = useRepo()
  const { navigate } = useRoute()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const plan = useMemo(() => (open ? planSave({ [ed.path]: null }) : null), [open, planSave, ed.path])
  const go = async () => {
    setBusy(true)
    try {
      await save({ message, texts: { [ed.path]: null }, base: { [ed.path]: ed.base.current.sha } })
      toast('Deleted. It leaves the website with the next site build.')
      navigate(back, { force: true })
    } catch (e) {
      toast(errorText(e), 'bad')
      setBusy(false)
    }
  }
  return (
    <>
      <Button kind="danger-quiet" onClick={() => setOpen(true)} disabled={ed.saving}>
        <Trash2 size={16} aria-hidden="true" /> Delete
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={`Delete this ${what}?`}
        actions={
          <>
            <Button onClick={() => setOpen(false)}>Keep it</Button>
            <Button kind="danger" busy={busy} onClick={go}>
              Delete {what}
            </Button>
          </>
        }
      >
        <p>It leaves the website with the next site build. GitHub keeps the file's history, so a developer can bring it back.</p>
        {plan?.unused.length > 0 && (
          <>
            <p>These pictures go too, because nothing else on the site uses them:</p>
            <ul className="file-list">
              {plan.unused.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
          </>
        )}
      </Dialog>
    </>
  )
}

export function FieldErrorsNotice({ errors, tried, action }) {
  if (!tried || !Object.keys(errors).length) return null
  return (
    <Notice tone="bad" title={`Fix the ${Object.keys(errors).length === 1 ? 'marked field' : `${Object.keys(errors).length} marked fields`} before you ${action}.`}>
      <ul className="error-list">
        {Object.entries(errors).map(([k, m]) => (
          <li key={k}>{m}</li>
        ))}
      </ul>
    </Notice>
  )
}

export { A }
