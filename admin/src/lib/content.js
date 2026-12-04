// The dashboard's view of the site's content files: reading them into form fields, checking the
// fields, and writing them back. The rules match what the site build checks (scripts/blog-content.mjs
// and scripts/company-content.mjs), so anything the dashboard saves also builds; the build stays the
// final check. No browser APIs here, so the tests run it in Node too.
import { parseDocument, Document, isScalar, isMap, isSeq } from 'yaml'
import { Marked } from 'marked'

/** Topics a post can be filed under; they match the sections of the site. */
export const TOPICS = ['Enterprise integration', 'Oracle OTM', 'EDI', 'GoHubX', 'Company news']
export const GROUPS = [
  { value: 'leadership', label: 'Leadership' },
  { value: 'team', label: 'Team' },
]

export const DIRS = { post: 'content/blog', person: 'content/team', job: 'content/jobs' }
export const PARTNERS_FILE = 'content/partners.yml'
/** Where uploads go: the address on the site. The file is public/ + this. */
export const UPLOADS = { post: '/uploads/blog', person: '/uploads/team', logo: '/uploads/partners', photo: '/uploads/partners/photos' }

export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/
const LINKEDIN_PROFILE = /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[^\s/]+\/?$/
export const LIMITS = { postTitle: 120, summary: 300, name: 80, role: 100, jobTitle: 100, location: 80, expertise: 4, expertiseLength: 40 }
/** Partner photos fill a 3:2 frame up to about 420px wide, so the build needs them at least twice that. */
export const PHOTO_MIN_WIDTH = 840
/** Advice, not a rule: below these sizes pictures look soft on large screens. */
export const ADVISED = { cover: { width: 1200, height: 630 }, person: { width: 800 } }

/** Is this repository path one of the text files the dashboard edits? */
export const isContentText = (path) => /^content\/(blog|team|jobs)\/[^/]+\.md$/.test(path) || path === PARTNERS_FILE

export function slugify(text) {
  return String(text)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70)
    .replace(/-+$/, '')
}

export const today = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export function dateLabel(iso) {
  const m = String(iso || '').match(DATE)
  return m ? `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` : ''
}
function validDate(text) {
  const m = String(text || '').match(DATE)
  if (!m) return false
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
  return d.getUTCMonth() === +m[2] - 1
}

// ---------- files with fields between --- lines ----------

const asText = (v) => (v == null ? '' : v instanceof Date ? v.toISOString().slice(0, 10) : typeof v === 'object' ? '' : String(v))
const isObject = (v) => v != null && typeof v === 'object' && !Array.isArray(v)

export function splitFile(text) {
  const t = String(text).replace(/^﻿/, '').replace(/\r\n?/g, '\n')
  const m = t.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!m) return { error: 'The file does not start with its fields between two --- lines.' }
  const doc = parseDocument(m[1])
  if (doc.errors.length) return { error: `The fields are not valid YAML: ${doc.errors[0].message.split('\n')[0]}` }
  const data = doc.toJS() ?? {}
  if (!isObject(data)) return { error: 'The fields must be a set of names and values.' }
  return { doc, data, body: m[2].replace(/^\n+/, '') }
}

/** Sets a field, keeping its place and quoting in an existing file; an empty value removes the field. */
function put(doc, key, value) {
  const empty = value == null || value === '' || (Array.isArray(value) && value.length === 0)
  if (empty) {
    doc.delete(key)
    return
  }
  const node = doc.get(key, true)
  if (isScalar(node) && typeof value !== 'object') node.value = value
  else if (Array.isArray(value)) doc.set(key, scalarList(doc, node, value))
  else doc.set(key, doc.createNode(value))
}

// Rebuilding a list from scratch would change the quoting and layout of entries nobody edited, and
// every save would show unrelated lines as changed. These keep the YAML node of each entry that is
// still in the list, so only what was edited changes in the file.

/** A list of plain values, such as a team member's areas of expertise. */
function scalarList(doc, existing, values) {
  const pool = isSeq(existing) ? existing.items.filter(isScalar) : []
  const seq = isSeq(existing) ? existing : doc.createNode([])
  seq.items = values.map((v) => {
    const i = pool.findIndex((n) => n.value === v)
    return i >= 0 ? pool.splice(i, 1)[0] : doc.createNode(v)
  })
  return seq
}

/** A list of entries known by one field (a partner by its logo, a photo by its file); new entries are written on one line. */
function entryList(doc, existing, values, idField) {
  const pool = isSeq(existing) ? existing.items.filter(isMap) : []
  const seq = isSeq(existing) ? existing : doc.createNode([])
  seq.items = values.map((v) => {
    const i = pool.findIndex((n) => n.get(idField) === v[idField])
    if (i < 0) {
      const node = doc.createNode(v)
      node.flow = true
      return node
    }
    const node = pool.splice(i, 1)[0]
    setFields(doc, node, v)
    return node
  })
  return seq
}

/** Gives a map exactly these fields, in this order, keeping the quoting of values that stay. */
function setFields(doc, map, values) {
  const keys = Object.keys(values)
  const nameOf = (pair) => String(isScalar(pair.key) ? pair.key.value : pair.key)
  for (const k of keys) {
    const node = map.get(k, true)
    if (isScalar(node) && typeof values[k] !== 'object') node.value = values[k]
    else map.set(k, doc.createNode(values[k]))
  }
  map.items = map.items.filter((p) => keys.includes(nameOf(p))).sort((a, b) => keys.indexOf(nameOf(a)) - keys.indexOf(nameOf(b)))
}

function startDoc(text) {
  if (text) {
    const s = splitFile(text)
    if (!s.error) return s.doc
  }
  return new Document({})
}

function joinFile(doc, body) {
  const fields = isMap(doc.contents) && doc.contents.items.length ? doc.toString({ lineWidth: 0 }).trimEnd() : ''
  const text = String(body || '').replace(/\r\n?/g, '\n').replace(/^\n+/, '').trimEnd()
  return `---\n${fields}\n---\n${text ? `${text}\n` : ''}`
}

const slugOfPath = (path) => path.split('/').pop().replace(/\.md$/, '')

// ---------- blog posts ----------

export function blankPost(now) {
  return { title: '', summary: '', date: today(now), updated: '', author: '', topic: '', cover: '', cover_alt: '', draft: true, body: '' }
}

export function readPost(path, text) {
  const base = { kind: 'post', path, slug: slugOfPath(path), text }
  const s = splitFile(text)
  if (s.error) return { ...base, error: s.error }
  const d = s.data
  return {
    ...base,
    fields: {
      title: asText(d.title),
      summary: asText(d.summary),
      date: asText(d.date).trim().slice(0, 10),
      updated: asText(d.updated).trim().slice(0, 10),
      author: asText(d.author),
      topic: asText(d.topic),
      cover: asText(d.cover),
      cover_alt: asText(d.cover_alt),
      draft: d.draft === true,
      body: s.body,
    },
  }
}

export function writePost(f, previousText) {
  const doc = startDoc(previousText)
  put(doc, 'title', f.title.trim())
  put(doc, 'summary', f.summary.trim())
  put(doc, 'date', f.date)
  put(doc, 'updated', f.updated)
  put(doc, 'author', f.author.trim())
  put(doc, 'topic', f.topic)
  put(doc, 'cover', f.cover)
  put(doc, 'cover_alt', f.cover ? f.cover_alt.trim() : '')
  // LinkedIn sharing was removed from the site; an old file's LinkedIn settings go with its next save.
  doc.delete('linkedin')
  put(doc, 'draft', f.draft ? true : null)
  return joinFile(doc, f.body)
}

// ---------- team members ----------

export function blankPerson() {
  return { name: '', role: '', group: 'team', order: '', show: true, photo: '', expertise: [], linkedin: '', body: '' }
}

export function readPerson(path, text) {
  const base = { kind: 'person', path, slug: slugOfPath(path), text }
  const s = splitFile(text)
  if (s.error) return { ...base, error: s.error }
  const d = s.data
  return {
    ...base,
    fields: {
      name: asText(d.name),
      role: asText(d.role),
      group: asText(d.group) || 'team',
      order: Number.isInteger(d.order) ? d.order : asText(d.order),
      show: d.show === true,
      photo: asText(d.photo),
      expertise: Array.isArray(d.expertise) ? d.expertise.map(asText) : [],
      linkedin: asText(d.linkedin),
      body: s.body,
    },
  }
}

export function writePerson(f, previousText) {
  const doc = startDoc(previousText)
  put(doc, 'name', f.name.trim())
  put(doc, 'role', f.role.trim())
  put(doc, 'group', f.group)
  put(doc, 'order', toOrder(f.order))
  doc.set('show', !!f.show)
  put(doc, 'photo', f.photo)
  put(doc, 'expertise', f.expertise.map((t) => t.trim()).filter(Boolean))
  put(doc, 'linkedin', f.linkedin.trim())
  return joinFile(doc, f.body)
}

const toOrder = (v) => (v === '' || v == null ? null : Number(v))

// ---------- open positions ----------

export function blankJob() {
  return { title: '', location: '', order: '', show: true, body: '' }
}

export function readJob(path, text) {
  const base = { kind: 'job', path, slug: slugOfPath(path), text }
  const s = splitFile(text)
  if (s.error) return { ...base, error: s.error }
  const d = s.data
  return {
    ...base,
    fields: {
      title: asText(d.title),
      location: asText(d.location),
      order: Number.isInteger(d.order) ? d.order : asText(d.order),
      show: d.show === true,
      body: s.body,
    },
  }
}

export function writeJob(f, previousText) {
  const doc = startDoc(previousText)
  put(doc, 'title', f.title.trim())
  put(doc, 'location', f.location.trim())
  put(doc, 'order', toOrder(f.order))
  doc.set('show', !!f.show)
  // As for posts: LinkedIn sharing was removed, so an old file's LinkedIn settings go with its next save.
  doc.delete('linkedin')
  return joinFile(doc, f.body)
}

// ---------- partners.yml ----------

export function readPartnersFile(text) {
  const doc = parseDocument(text ?? '')
  if (doc.errors.length) return { error: `content/partners.yml is not valid YAML: ${doc.errors[0].message.split('\n')[0]}`, logos: [], photos: [] }
  const data = doc.toJS() ?? {}
  if (!isObject(data)) return { error: 'content/partners.yml must hold a set of fields', logos: [], photos: [] }
  const list = (v) => (Array.isArray(v) ? v.filter(isObject) : [])
  return {
    logos: list(data.partners).map((p) => ({ name: asText(p.name), logo: asText(p.logo), website: asText(p.website), show: p.show === true })),
    photos: list(data.photos).map((p) => ({ image: asText(p.image), alt: asText(p.alt), caption: asText(p.caption), show: p.show === true })),
  }
}

export function writePartnersFile(logos, photos, previousText) {
  const doc = previousText ? parseDocument(previousText) : new Document({})
  if (!isMap(doc.contents)) doc.contents = doc.createNode({})
  const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v != null))
  doc.set('partners', entryList(doc, doc.get('partners', true), logos.map((p) => clean({ name: p.name.trim(), logo: p.logo, website: p.website.trim(), show: !!p.show })), 'logo'))
  doc.set('photos', entryList(doc, doc.get('photos', true), photos.map((p) => clean({ image: p.image, alt: p.alt.trim(), caption: p.caption.trim(), show: !!p.show })), 'image'))
  return `${doc.toString({ lineWidth: 0 }).trimEnd()}\n`
}

// ---------- checks ----------

const markdown = new Marked({ gfm: true })
/** Every picture in a Markdown text: { href, alt }. */
export function imagesIn(body) {
  const found = []
  markdown.walkTokens(markdown.lexer(String(body || '')), (t) => {
    if (t.type === 'image') found.push({ href: t.href, alt: t.text })
  })
  return found
}

const ext = (src) => (String(src).match(/\.([a-z0-9]+)$/i)?.[1] || '').toLowerCase()

/**
 * ctx: { exists(src) -> boolean, dims(src) -> { width, height } | null, slugTaken(slug) -> boolean, isNew }
 * Returns { errors: { field: message }, warnings: { field: message } }. Field names match the form.
 */
export function checkPost(f, slug, ctx, { publish }) {
  const errors = {}
  const warnings = {}
  if (ctx.isNew) {
    if (!slug) errors.slug = 'Write a title first: the address is made from it.'
    else if (!SLUG.test(slug)) errors.slug = 'Use lowercase letters, digits and single hyphens only.'
    else if (ctx.slugTaken(slug)) errors.slug = `There is already a post at /blog/${slug}/. Change the address.`
  }
  if (!f.title.trim()) errors.title = 'Write a title.'
  else if (f.title.trim().length > LIMITS.postTitle) errors.title = `Keep the title to ${LIMITS.postTitle} characters; it has ${f.title.trim().length}.`
  if (f.summary.trim().length > LIMITS.summary) errors.summary = `Keep the summary to ${LIMITS.summary} characters; it has ${f.summary.trim().length}.`
  if (f.cover) {
    if (!ctx.exists(f.cover)) errors.cover = `The picture ${f.cover} is not in the site any more. Choose it again.`
    else if (!['jpg', 'jpeg', 'png'].includes(ext(f.cover))) errors.cover = 'Use a JPG or PNG cover: it is also the picture in link previews, where those formats work everywhere.'
    const d = ctx.dims(f.cover)
    if (!errors.cover && d && (d.width < ADVISED.cover.width || d.height < ADVISED.cover.height)) warnings.cover = `This picture is ${d.width} × ${d.height}. At least ${ADVISED.cover.width} × ${ADVISED.cover.height} looks sharp on large screens and in link previews.`
    if (!f.cover_alt.trim()) (publish ? errors : warnings).cover_alt = 'Describe the picture for people who cannot see it.'
  }
  for (const img of imagesIn(f.body)) {
    if (!img.href.startsWith('/')) errors.body = `The picture ${img.href} is on another website. Use Insert picture to upload it here instead.`
    else if (!img.alt.trim()) errors.body = `The picture ${img.href} has no description. Write one between the square brackets.`
    else if (!ctx.exists(img.href)) errors.body = `The picture ${img.href} is not in the site. Insert it again.`
    if (errors.body) break
  }
  if (publish) {
    if (!f.summary.trim()) errors.summary = 'Write a one or two sentence summary.'
    if (!validDate(f.date)) errors.date = 'Choose the publish date.'
    if (f.updated && !validDate(f.updated)) errors.updated = 'Choose a date, or clear it.'
    else if (f.updated && validDate(f.date) && f.updated < f.date) errors.updated = 'The update date is before the publish date.'
    if (!f.body.trim()) errors.body = errors.body || 'The post has no text yet.'
  }
  return { errors, warnings }
}

export function checkPerson(f, slug, ctx) {
  const errors = {}
  const warnings = {}
  if (ctx.isNew) {
    if (!slug) errors.slug = 'Write the name first: the profile address is made from it.'
    else if (!SLUG.test(slug)) errors.slug = 'Use lowercase letters, digits and single hyphens only.'
    else if (ctx.slugTaken(slug)) errors.slug = `There is already a profile at /company/team/${slug}/. Change the address.`
  }
  if (!f.name.trim()) errors.name = 'Write the name.'
  else if (f.name.trim().length > LIMITS.name) errors.name = `Keep the name to ${LIMITS.name} characters.`
  if (!f.role.trim()) errors.role = 'Write the job title.'
  else if (f.role.trim().length > LIMITS.role) errors.role = `Keep the job title to ${LIMITS.role} characters.`
  if (!GROUPS.some((g) => g.value === f.group)) errors.group = 'Choose Leadership or Team.'
  if (!isOrder(f.order)) errors.order = 'Write a whole number, 0 or more. Lower numbers come first.'
  if (f.linkedin.trim() && !LINKEDIN_PROFILE.test(f.linkedin.trim())) errors.linkedin = 'Use a LinkedIn profile address, like https://www.linkedin.com/in/name/'
  const tags = f.expertise.map((t) => t.trim()).filter(Boolean)
  if (tags.length > LIMITS.expertise) errors.expertise = `Up to ${LIMITS.expertise} areas.`
  const long = tags.find((t) => t.length > LIMITS.expertiseLength)
  if (long) errors.expertise = `Keep each area to ${LIMITS.expertiseLength} characters: "${long}" has ${long.length}.`
  if (!f.body.trim()) errors.body = 'Write a short bio.'
  else if (imagesIn(f.body).length) errors.body = 'Pictures are not allowed in the bio. Use the photo field.'
  if (f.photo) {
    if (!ctx.exists(f.photo)) errors.photo = `The photo ${f.photo} is not in the site any more. Choose it again.`
    const d = ctx.dims(f.photo)
    if (!errors.photo && d && d.width < ADVISED.person.width) warnings.photo = `This photo is ${d.width} pixels wide. At least ${ADVISED.person.width} looks sharp.`
  }
  return { errors, warnings }
}

export function checkJob(f, slug, ctx) {
  const errors = {}
  if (ctx.isNew) {
    if (!slug) errors.slug = 'Write the role first.'
    else if (!SLUG.test(slug)) errors.slug = 'Use lowercase letters, digits and single hyphens only.'
    else if (ctx.slugTaken(slug)) errors.slug = 'There is already a position with this name. Change the role or the address.'
  }
  if (!f.title.trim()) errors.title = 'Write the role.'
  else if (f.title.trim().length > LIMITS.jobTitle) errors.title = `Keep the role to ${LIMITS.jobTitle} characters.`
  if (!f.location.trim()) errors.location = 'Write where the role is based, for example Hyderabad, India, or Remote.'
  else if (f.location.trim().length > LIMITS.location) errors.location = `Keep the location to ${LIMITS.location} characters.`
  if (!isOrder(f.order)) errors.order = 'Write a whole number, 0 or more. Lower numbers come first.'
  if (imagesIn(f.body).length) errors.body = 'Pictures are not allowed here.'
  return { errors, warnings: {} }
}

const isOrder = (v) => v !== '' && Number.isInteger(Number(v)) && Number(v) >= 0

/** Checks every logo and photo. Returns { logos: [{field: message}], photos: [...] } with one entry per row. */
export function checkPartners(logos, photos, ctx) {
  const seen = new Map()
  const logoErrors = logos.map((p) => {
    const e = {}
    const name = p.name.trim()
    if (!name) e.name = 'Write the company name.'
    else if (seen.has(name)) e.name = `${name} is listed twice.`
    seen.set(name, true)
    if (!p.logo) e.logo = 'Upload the logo.'
    else if (!['png', 'jpg', 'jpeg', 'webp'].includes(ext(p.logo))) e.logo = 'Use a PNG, JPG or WebP file.'
    else if (!ctx.exists(p.logo)) e.logo = `The logo ${p.logo} is not in the site any more. Upload it again.`
    if (p.website.trim() && !/^https:\/\/[^\s/]+/.test(p.website.trim())) e.website = 'Start the address with https://'
    return e
  })
  const photoErrors = photos.map((p) => {
    const e = {}
    if (!p.image) e.image = 'Upload the photo.'
    else if (!['png', 'jpg', 'jpeg', 'webp'].includes(ext(p.image))) e.image = 'Use a PNG, JPG or WebP file.'
    else if (!ctx.exists(p.image)) e.image = `The photo ${p.image} is not in the site any more. Upload it again.`
    else {
      const d = ctx.dims(p.image)
      if (d && d.width < PHOTO_MIN_WIDTH) e.image = `This photo is ${d.width} pixels wide; the partners page needs at least ${PHOTO_MIN_WIDTH}.`
      else if (d && d.width <= d.height) e.image = 'Use a landscape photo (wider than it is tall).'
    }
    if (!p.alt.trim()) e.alt = 'Describe what the photo shows.'
    return e
  })
  return { logos: logoErrors, photos: photoErrors }
}

export const hasErrors = (e) => Object.keys(e).length > 0

// ---------- pictures nothing uses any more ----------

const UPLOAD_REF = /\/uploads\/[A-Za-z0-9_.%/-]+\.(?:png|jpe?g|webp|gif|svg|avif)/gi
export const uploadsIn = (text) => new Set(String(text || '').match(UPLOAD_REF) || [])

/**
 * Uploaded pictures that the content used before a change and nothing uses after it, so the change
 * can remove them too. `before` and `after` map repository path -> text of every content file.
 * Pictures the site's code uses directly (protected) are kept.
 */
export function unusedAfter(before, after, protectedUploads = []) {
  const used = new Set()
  for (const text of after.values()) for (const u of uploadsIn(text)) used.add(u)
  const keep = new Set(protectedUploads)
  const out = new Set()
  for (const text of before.values()) for (const u of uploadsIn(text)) if (!used.has(u) && !keep.has(u)) out.add(u)
  return [...out].sort()
}

/** A free file name for an upload in a folder: lowercase, hyphens, and -2, -3... if taken. */
export function uploadName(folder, fileName, taken, extension) {
  const base = slugify(fileName.replace(/\.[^.]+$/, '')) || 'picture'
  const dot = (extension || ext(fileName) || 'jpg').replace(/^jpeg$/, 'jpg')
  for (let n = 1; ; n++) {
    const url = `${folder}/${base}${n > 1 ? `-${n}` : ''}.${dot}`
    if (!taken(url)) return url
  }
}
