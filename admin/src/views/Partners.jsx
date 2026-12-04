// Partner and customer logos (home, company and partners pages) and the partner photos (the moving
// strip on the partners page). Both live in content/partners.yml, so changes here are collected and
// saved together.
import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react'
import { useRepo } from '../store.jsx'
import { Button, Dialog, Field, Notice, PageHead, Thumb, Toggle, useLeaveGuard, useToast, errorText } from '../ui.jsx'
import { PictureField, usePendingUploads } from '../editing.jsx'
import { checkPartners, writePartnersFile, PARTNERS_FILE, UPLOADS, PHOTO_MIN_WIDTH } from '../lib/content.js'

const BLANK = {
  logos: () => ({ name: '', logo: '', website: '', show: true }),
  photos: () => ({ image: '', alt: '', caption: '', show: true }),
}

export default function Partners() {
  const { data, save, exists, dims, settings, branch } = useRepo()
  const toast = useToast()
  const p = data.partners
  const [logos, setLogos] = useState(p.logos)
  const [photos, setPhotos] = useState(p.photos)
  const initial = useRef(JSON.stringify([p.logos, p.photos]))
  const base = useRef(p.sha)
  const uploads = usePendingUploads()
  const [editing, setEditing] = useState(null)
  const [tried, setTried] = useState(false)
  const [saving, setSaving] = useState(false)
  const dirty = JSON.stringify([logos, photos]) !== initial.current
  useLeaveGuard(dirty && !saving)

  // Someone else saved the file and nothing is being edited here: show their version.
  useEffect(() => {
    if (p.sha === base.current || dirty) return
    setLogos(p.logos)
    setPhotos(p.photos)
    initial.current = JSON.stringify([p.logos, p.photos])
    base.current = p.sha
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.sha])

  if (p.error) {
    return (
      <div className="page">
        <PageHead title="Partners" />
        <Notice tone="bad" title="content/partners.yml cannot be read">
          <p>{p.error}</p>
          <p>
            <a href={`https://github.com/${settings.repo}/edit/${branch}/${PARTNERS_FILE}`} target="_blank" rel="noopener">
              Fix it on GitHub
            </a>
            . The site build stops on this file until it is fixed.
          </p>
        </Notice>
      </div>
    )
  }

  const ctx = { exists, dims }
  const check = checkPartners(logos, photos, ctx)
  const problems = [...check.logos, ...check.photos].filter((e) => Object.keys(e).length).length
  const lists = { logos: [logos, setLogos], photos: [photos, setPhotos] }
  const placeholders = photos.filter((x) => x.show && /\/placeholder-[^/]*$/.test(x.image)).length

  const move = (which, i, by) => {
    const [list, setList] = lists[which]
    const next = [...list]
    const [item] = next.splice(i, 1)
    next.splice(i + by, 0, item)
    setList(next)
  }
  const patch = (which, i, change) => {
    const [list, setList] = lists[which]
    setList(list.map((x, j) => (j === i ? { ...x, ...change } : x)))
  }
  const remove = (which, i) => {
    const [list, setList] = lists[which]
    setList(list.filter((_, j) => j !== i))
  }

  const saveAll = async () => {
    setTried(true)
    if (problems) return
    setSaving(true)
    try {
      const result = await save({ message: 'Website: update partner logos and photos', texts: { [PARTNERS_FILE]: writePartnersFile(logos, photos, p.text) }, uploads: uploads.list, base: { [PARTNERS_FILE]: base.current } })
      base.current = result.snapshot.files.get(PARTNERS_FILE)?.sha ?? null
      initial.current = JSON.stringify([logos, photos])
      uploads.clear()
      setTried(false)
      const n = result.unused.length
      toast(`Saved. The pages show the change after the next site build.${n ? ` ${n === 1 ? 'A picture nothing uses any more was' : `${n} pictures nothing uses any more were`} removed too.` : ''}`)
    } catch (e) {
      toast(errorText(e), 'bad')
    } finally {
      setSaving(false)
    }
  }
  const discard = () => {
    setLogos(p.logos)
    setPhotos(p.photos)
    setTried(false)
  }

  return (
    <div className="page">
      <PageHead title="Partners" lead="Logos of the companies GoTatva works with, and photos from partner meetings and events. Show a company's logo only with its permission." />
      {placeholders > 0 && (
        <Notice tone="warn" title={`${placeholders} placeholder ${placeholders === 1 ? 'photo is' : 'photos are'} showing on the partners page`}>
          Replace them with real photos, or hide them, before the site launches.
        </Notice>
      )}
      {tried && problems > 0 && <Notice tone="bad" title={`Fix the ${problems === 1 ? 'entry' : `${problems} entries`} marked below before saving.`} />}

      <section className="group" aria-labelledby="logos-title">
        <div className="group-head">
          <h2 id="logos-title" className="group-title">
            Logos <span className="count">{logos.filter((x) => x.show).length} shown of {logos.length}</span>
          </h2>
          <Button onClick={() => setEditing({ which: 'logos', index: -1, draft: BLANK.logos() })}>
            <Plus size={16} aria-hidden="true" /> Add logo
          </Button>
        </div>
        <p className="group-lead">Shown in this order on the home, company and partners pages.</p>
        <ul className="rows">
          {logos.map((x, i) => (
            <Row key={`${x.name}-${i}`} which="logos" item={x} index={i} count={logos.length} error={tried ? check.logos[i] : {}} onMove={move} onPatch={patch} onEdit={() => setEditing({ which: 'logos', index: i, draft: { ...x } })} onRemove={remove} />
          ))}
        </ul>
      </section>

      <section className="group" aria-labelledby="photos-title">
        <div className="group-head">
          <h2 id="photos-title" className="group-title">
            Photos <span className="count">{photos.filter((x) => x.show).length} shown of {photos.length}</span>
          </h2>
          <Button onClick={() => setEditing({ which: 'photos', index: -1, draft: BLANK.photos() })}>
            <Plus size={16} aria-hidden="true" /> Add photo
          </Button>
        </div>
        <p className="group-lead">The moving photo strip on the partners page, in this order. Landscape, at least {PHOTO_MIN_WIDTH} pixels wide.</p>
        {photos.length === 0 ? (
          <p className="muted">No photos. The partners page leaves the photo strip out until there is one.</p>
        ) : (
          <ul className="rows">
            {photos.map((x, i) => (
              <Row key={`${x.image}-${i}`} which="photos" item={x} index={i} count={photos.length} error={tried ? check.photos[i] : {}} onMove={move} onPatch={patch} onEdit={() => setEditing({ which: 'photos', index: i, draft: { ...x } })} onRemove={remove} />
            ))}
          </ul>
        )}
      </section>

      {dirty && (
        <div className="savebar" role="region" aria-label="Unsaved changes">
          <p>You have changes to the partners page that are not saved.</p>
          <div className="row-actions">
            <Button onClick={discard} disabled={saving}>
              Discard
            </Button>
            <Button kind="primary" onClick={saveAll} busy={saving}>
              Save changes
            </Button>
          </div>
        </div>
      )}

      <EditDialog
        editing={editing}
        uploads={uploads}
        ctx={ctx}
        others={editing ? lists[editing.which][0].filter((_, j) => j !== editing.index) : []}
        onClose={() => setEditing(null)}
        onDone={(draft) => {
          const [list, setList] = lists[editing.which]
          setList(editing.index === -1 ? [...list, draft] : list.map((x, j) => (j === editing.index ? draft : x)))
          setEditing(null)
        }}
      />
    </div>
  )
}

function Row({ which, item, index, count, error, onMove, onPatch, onEdit, onRemove }) {
  const logo = which === 'logos'
  const label = logo ? item.name || 'Unnamed logo' : item.alt || 'Photo without a description'
  const bad = Object.values(error || {})
  return (
    <li className={`row row-partner${item.show ? '' : ' row-muted'}${bad.length ? ' row-bad' : ''}`}>
      <span className={logo ? 'logo-tile-sm' : 'photo-tile-sm'}>
        <Thumb src={logo ? item.logo : item.image} alt="" />
      </span>
      <div className="row-main">
        <p className="row-title">{label}</p>
        <p className="row-sub">{logo ? item.website || 'No website link' : item.caption || 'No caption'}</p>
        {bad.map((m) => (
          <p key={m} className="field-error">
            {m}
          </p>
        ))}
      </div>
      <div className="row-tools">
        <label className="mini-toggle">
          <input type="checkbox" checked={item.show} onChange={(e) => onPatch(which, index, { show: e.target.checked })} />
          Shown
        </label>
        <button type="button" className="icon-btn" aria-label={`Move ${label} up`} disabled={index === 0} onClick={() => onMove(which, index, -1)}>
          <ArrowUp size={16} aria-hidden="true" />
        </button>
        <button type="button" className="icon-btn" aria-label={`Move ${label} down`} disabled={index === count - 1} onClick={() => onMove(which, index, 1)}>
          <ArrowDown size={16} aria-hidden="true" />
        </button>
        <button type="button" className="icon-btn" aria-label={`Edit ${label}`} onClick={onEdit}>
          <Pencil size={16} aria-hidden="true" />
        </button>
        <button type="button" className="icon-btn icon-btn-danger" aria-label={`Remove ${label}`} onClick={() => onRemove(which, index)}>
          <Trash2 size={16} aria-hidden="true" />
        </button>
      </div>
    </li>
  )
}

function EditDialog({ editing, uploads, ctx, others, onClose, onDone }) {
  const [draft, setDraft] = useState(null)
  const [tried, setTried] = useState(false)
  useEffect(() => {
    setDraft(editing ? editing.draft : null)
    setTried(false)
  }, [editing])
  if (!editing || !draft) return <Dialog open={false} onClose={onClose} />
  const logo = editing.which === 'logos'
  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }))
  const errs = logo ? checkPartners([...others, draft], [], ctx).logos.at(-1) : checkPartners([], [draft], ctx).photos[0]
  const e = tried ? errs : {}
  const isNew = editing.index === -1
  return (
    <Dialog
      open
      wide
      onClose={onClose}
      title={logo ? (isNew ? 'Add a logo' : 'Edit logo') : isNew ? 'Add a photo' : 'Edit photo'}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            kind="primary"
            onClick={() => {
              setTried(true)
              if (!Object.keys(errs).length) onDone(draft)
            }}
          >
            {isNew ? (logo ? 'Add logo' : 'Add photo') : 'Done'}
          </Button>
        </>
      }
    >
      {logo ? (
        <>
          <Field label="Company name" error={e.name} hint="Also the logo's description for people who cannot see it.">
            {(a) => <input {...a} className="input" value={draft.name} onChange={(ev) => set('name', ev.target.value)} autoFocus />}
          </Field>
          <PictureField label="Logo" value={draft.logo} onChange={(v) => set('logo', v)} role="logo" folder={UPLOADS.logo} uploads={uploads} error={e.logo} alt={draft.name} hint="A PNG with a transparent background is best. Empty margins are trimmed when the site is built." />
          <Field label="Website" optional error={e.website} hint="Makes the logo a link.">
            {(a) => <input {...a} className="input" inputMode="url" placeholder="https://" value={draft.website} onChange={(ev) => set('website', ev.target.value)} />}
          </Field>
        </>
      ) : (
        <>
          <PictureField label="Photo" value={draft.image} onChange={(v) => set('image', v)} role="photo" folder={UPLOADS.photo} uploads={uploads} error={e.image} alt={draft.alt} hint={`Landscape, at least ${PHOTO_MIN_WIDTH} pixels wide. It is cropped to 3:2, so keep people away from the edges.`} />
          <Field label="Description" error={e.alt} hint="What the photo shows, for example: GoTatva and Oracle teams at an Oracle OTM user group meeting.">
            {(a) => <input {...a} className="input" value={draft.alt} onChange={(ev) => set('alt', ev.target.value)} />}
          </Field>
          <Field label="Caption" optional hint="Shown under the photo.">
            {(a) => <input {...a} className="input" value={draft.caption} onChange={(ev) => set('caption', ev.target.value)} />}
          </Field>
        </>
      )}
      <Toggle checked={draft.show} onChange={(v) => set('show', v)} label="Show on the website" />
    </Dialog>
  )
}
