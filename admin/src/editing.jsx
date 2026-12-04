// Pieces the editors share: picture fields, the Markdown editor, the live preview in the site's own
// styles, and where an item stands (its track).
import { useEffect, useMemo, useRef, useState } from 'react'
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Quote, Upload, X } from 'lucide-react'
import siteCss from '../../src/styles/global.css?inline'
import fontCss from '@fontsource-variable/inter/opsz.css?inline'
import { useRepo, useLoadPictures } from './store.jsx'
import { Button, Dialog, Field, Thumb, Track, useToast } from './ui.jsx'
import { preparePicture, acceptLabel, ACCEPT, PictureError } from './lib/pictures.js'
import { uploadName, imagesIn } from './lib/content.js'

/** Lets an editor collect the pictures it uploads, so a save includes them. */
export function usePendingUploads() {
  const [list, setList] = useState([])
  return { list, add: (url) => setList((l) => (l.includes(url) ? l : [...l, url])), clear: () => setList([]) }
}

/** Opens a file picker or takes a dropped file, prepares the picture and registers it. Returns its address. */
function usePictureUpload(role, folder, onUploaded) {
  const { addPending, exists } = useRepo()
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const take = async (file) => {
    if (!file) return
    setBusy(true)
    try {
      const pic = await preparePicture(file, role)
      const url = uploadName(folder, file.name, exists, pic.extension)
      addPending(url, pic)
      onUploaded(url, pic)
      if (pic.resized) toast(`${file.name} was large, so it was resized to ${pic.width} × ${pic.height} pixels.`, 'info')
    } catch (e) {
      toast(e instanceof PictureError ? e.message : `Could not read ${file.name}: ${e.message}`, 'bad')
    } finally {
      setBusy(false)
    }
  }
  return { busy, take }
}

/** A picture field: shows the current picture, and lets the person upload, replace or remove it. */
export function PictureField({ label, hint, value, onChange, role, folder, error, warning, optional, shape = 'wide', uploads, alt = '' }) {
  const input = useRef(null)
  const [over, setOver] = useState(false)
  const { busy, take } = usePictureUpload(role, folder, (url) => {
    uploads.add(url)
    onChange(url)
  })
  return (
    <Field label={label} hint={hint} error={error} warning={warning} optional={optional}>
      {(aria) => (
        <div
          className={`picture-field picture-${shape}${over ? ' is-over' : ''}`}
          onDragOver={(e) => {
            e.preventDefault()
            setOver(true)
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault()
            setOver(false)
            take(e.dataTransfer.files[0])
          }}
        >
          <div className="picture-frame">{value ? <Thumb src={value} alt={alt} /> : <span className="picture-empty">No picture</span>}</div>
          <div className="picture-actions">
            <input ref={input} type="file" accept={ACCEPT[role].join(',')} className="visually-hidden" tabIndex={-1} onChange={(e) => take(e.target.files[0]).then(() => (e.target.value = ''))} />
            <Button {...aria} onClick={() => input.current.click()} busy={busy}>
              <Upload size={16} aria-hidden="true" /> {value ? 'Replace picture' : 'Upload picture'}
            </Button>
            {value && optional && (
              <Button onClick={() => onChange('')}>
                <X size={16} aria-hidden="true" /> Remove
              </Button>
            )}
            <p className="picture-note">{acceptLabel(role)}. You can also drop a file here.</p>
          </div>
        </div>
      )}
    </Field>
  )
}

// ---------- Markdown editor ----------

const TOOLS = {
  h2: { icon: Heading2, label: 'Heading', line: '## ' },
  h3: { icon: Heading3, label: 'Smaller heading', line: '### ' },
  bold: { icon: Bold, label: 'Bold', wrap: ['**', '**'] },
  italic: { icon: Italic, label: 'Italic', wrap: ['_', '_'] },
  link: { icon: Link2, label: 'Link' },
  ul: { icon: List, label: 'Bulleted list', line: '- ' },
  ol: { icon: ListOrdered, label: 'Numbered list', line: '1. ' },
  quote: { icon: Quote, label: 'Quote', line: '> ' },
}

/**
 * A plain-text editor for Markdown with a toolbar. tools: names from TOOLS; pictures: { folder, uploads }
 * to allow inserting pictures.
 */
export function MarkdownField({ label, hint, value, onChange, error, tools, pictures, rows = 16, optional }) {
  const area = useRef(null)
  const file = useRef(null)
  const [link, setLink] = useState(null)
  const [pic, setPic] = useState(null)
  const upload = usePictureUpload('inline', pictures?.folder || '', (url) => {
    pictures.uploads.add(url)
    setPic({ url, alt: '' })
  })

  const edit = (fn) => {
    const el = area.current
    const { selectionStart: a, selectionEnd: b } = el
    const { text, start, end } = fn(value, a, b)
    onChange(text)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(start, end)
    })
  }
  const apply = (name) => {
    const t = TOOLS[name]
    if (name === 'link') {
      const el = area.current
      setLink({ text: value.slice(el.selectionStart, el.selectionEnd), url: 'https://', a: el.selectionStart, b: el.selectionEnd })
      return
    }
    if (t.wrap) {
      edit((v, a, b) => {
        const inner = v.slice(a, b) || 'text'
        return { text: v.slice(0, a) + t.wrap[0] + inner + t.wrap[1] + v.slice(b), start: a + t.wrap[0].length, end: a + t.wrap[0].length + inner.length }
      })
      return
    }
    edit((v, a, b) => {
      const from = v.lastIndexOf('\n', a - 1) + 1
      const block = v.slice(from, b)
      const lines = block.split('\n').map((l, i) => (t.line === '1. ' ? `${i + 1}. ` : t.line) + l.replace(/^(#{1,6} |[-*] |\d+\. |> )/, ''))
      const out = lines.join('\n')
      return { text: v.slice(0, from) + out + v.slice(b), start: from, end: from + out.length }
    })
  }
  const insert = (snippet) =>
    edit((v, a, b) => {
      const before = v.slice(0, a)
      const pad = before && !before.endsWith('\n\n') ? (before.endsWith('\n') ? '\n' : '\n\n') : ''
      const text = before + pad + snippet + '\n\n' + v.slice(b).replace(/^\n+/, '')
      const pos = (before + pad + snippet).length
      return { text, start: pos, end: pos }
    })

  return (
    <Field label={label} hint={hint} error={error} optional={optional}>
      {(aria) => (
        <div className="md">
          <div className="md-tools" role="toolbar" aria-label={`${label}: formatting`}>
            {tools.map((name) => {
              const T = TOOLS[name]
              return (
                <button key={name} type="button" className="md-tool" title={T.label} aria-label={T.label} onClick={() => apply(name)}>
                  <T.icon size={17} aria-hidden="true" />
                </button>
              )
            })}
            {pictures && (
              <>
                <span className="md-sep" aria-hidden="true" />
                <input ref={file} type="file" accept={ACCEPT.inline.join(',')} className="visually-hidden" tabIndex={-1} onChange={(e) => upload.take(e.target.files[0]).then(() => (e.target.value = ''))} />
                <button type="button" className="md-tool md-tool-text" onClick={() => file.current.click()} aria-busy={upload.busy || undefined}>
                  <ImagePlus size={17} aria-hidden="true" /> Insert picture
                </button>
              </>
            )}
          </div>
          <textarea ref={area} {...aria} className="md-text" rows={rows} value={value} onChange={(e) => onChange(e.target.value)} spellCheck="true" />
          <Dialog
            open={!!link}
            onClose={() => setLink(null)}
            title="Add a link"
            actions={
              <>
                <Button onClick={() => setLink(null)}>Cancel</Button>
                <Button
                  kind="primary"
                  disabled={!link?.text.trim() || !/^(https?:\/\/[^\s]+|\/[^\s]*|mailto:[^\s]+)$/.test(link?.url || '')}
                  onClick={() => {
                    const md = `[${link.text.trim()}](${link.url.trim()})`
                    onChange(value.slice(0, link.a) + md + value.slice(link.b))
                    setLink(null)
                  }}
                >
                  Add link
                </Button>
              </>
            }
          >
            {link && (
              <>
                <Field label="Text to show">{(a) => <input {...a} className="input" value={link.text} onChange={(e) => setLink({ ...link, text: e.target.value })} autoFocus />}</Field>
                <Field label="Address" hint="A full address starting with https://, or a page on this site starting with /, like /contact/.">
                  {(a) => <input {...a} className="input" value={link.url} onChange={(e) => setLink({ ...link, url: e.target.value })} inputMode="url" />}
                </Field>
              </>
            )}
          </Dialog>
          <Dialog
            open={!!pic}
            onClose={() => setPic(null)}
            title="Describe the picture"
            actions={
              <>
                <Button onClick={() => setPic(null)}>Cancel</Button>
                <Button
                  kind="primary"
                  disabled={!pic?.alt.trim()}
                  onClick={() => {
                    insert(`![${pic.alt.trim().replace(/[[\]]/g, '')}](${pic.url}${pic.caption?.trim() ? ` "${pic.caption.trim().replace(/"/g, "'")}"` : ''})`)
                    setPic(null)
                  }}
                >
                  Insert picture
                </Button>
              </>
            }
          >
            {pic && (
              <>
                <div className="dialog-picture">
                  <Thumb src={pic.url} alt="" />
                </div>
                <Field label="Description" hint="What the picture shows, for people who cannot see it.">
                  {(a) => <input {...a} className="input" value={pic.alt} onChange={(e) => setPic({ ...pic, alt: e.target.value })} autoFocus />}
                </Field>
                <Field label="Caption" optional hint="Shown under the picture.">
                  {(a) => <input {...a} className="input" value={pic.caption || ''} onChange={(e) => setPic({ ...pic, caption: e.target.value })} />}
                </Field>
              </>
            )}
          </Dialog>
        </div>
      )}
    </Field>
  )
}

// ---------- live preview ----------

// The preview is redrawn on every keystroke, so the site's entrance animations are turned off there:
// otherwise they would start again each time and the text would flicker.
const FRAME_CSS = `html,body{margin:0}body{background:#fff}.preview-empty{color:#667085}.preview-missing{display:block;padding:24px;border:1px dashed #cdd3dd;border-radius:12px;color:#667085;font-size:15px}a{pointer-events:none}[data-reveal]{opacity:1!important;transform:none!important}*,*::before,*::after{animation:none!important;transition:none!important}`

/** The site's own styles in a sandboxed frame; `html` is replaced as the person types, keeping the scroll. */
export function PreviewFrame({ html, title }) {
  const ref = useRef(null)
  const [ready, setReady] = useState(false)
  const doc = useMemo(() => `<!doctype html><html lang="en"><head><meta charset="utf-8"><base href="${window.location.origin}/"><style>${fontCss}\n${siteCss}\n${FRAME_CSS}</style></head><body><main id="preview"></main></body></html>`, [])
  useEffect(() => {
    if (!ready) return
    const main = ref.current?.contentDocument?.getElementById('preview')
    if (main) main.innerHTML = html
  }, [html, ready])
  return <iframe ref={ref} className="preview-frame" title={title} srcDoc={doc} sandbox="allow-same-origin" onLoad={() => setReady(true)} />
}

/** Previews need the pictures they show; this starts loading them and gives a sync lookup. */
export function usePreviewPictures(urls) {
  const { peekPicture } = useRepo()
  const tick = useLoadPictures(urls)
  return { resolve: (u) => peekPicture(u) || '', tick }
}
export const picturesInBody = (body) => imagesIn(body).map((i) => i.href).filter((h) => h.startsWith('/'))

// ---------- where an item stands ----------

export function postStops(item, isNew) {
  const draft = item?.fields?.draft ?? true
  return [
    { label: 'Saved', state: isNew ? 'todo' : 'done', note: isNew ? 'Not yet' : draft ? 'Draft' : 'Saved' },
    { label: 'Website', state: draft ? 'todo' : 'live', note: draft ? 'Not published' : 'Published' },
  ]
}
export function jobStops(item, isNew) {
  const show = item?.fields?.show ?? false
  return [
    { label: 'Saved', state: isNew ? 'todo' : 'done', note: isNew ? 'Not yet' : 'Saved' },
    { label: 'Careers page', state: !isNew && show ? 'live' : 'off', note: isNew ? 'Not yet' : show ? 'Shown' : 'Hidden' },
  ]
}
export function personStops(item, isNew) {
  const show = item?.fields?.show ?? false
  return [
    { label: 'Saved', state: isNew ? 'todo' : 'done', note: isNew ? 'Not yet' : 'Saved' },
    { label: 'Team page', state: !isNew && show ? 'live' : 'off', note: isNew ? 'Not yet' : show ? 'Shown' : 'Hidden' },
  ]
}

export { Track }
