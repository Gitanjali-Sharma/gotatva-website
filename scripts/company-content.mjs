// Reads the company content the admin dashboard edits: team members (content/team/*.md), open
// positions (content/jobs/*.md), and the partner and customer logos and partner photos
// (content/partners.yml).
// Like blog posts, anything missing or wrong stops the build with the file and field named,
// instead of publishing a half-filled profile or a broken logo.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { basename, join } from 'node:path'
import { parse as parseYaml } from 'yaml'
import { Marked } from 'marked'
import sharp from 'sharp'
import { ROOT, PostError as ContentError, localImage, variantsFor, srcsetOf } from './blog-content.mjs'

export { ContentError }
export const TEAM_DIR = join(ROOT, 'content', 'team')
export const JOBS_DIR = join(ROOT, 'content', 'jobs')
export const PARTNERS_FILE = join(ROOT, 'content', 'partners.yml')

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const GROUPS = ['leadership', 'team']
// Logos are shown at most 48px high; the build serves them trimmed, at twice that for sharp screens.
const LOGO_HEIGHT = 96

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function text(data, field, file, { required = false } = {}) {
  const v = data[field]
  if (v == null || v === '') {
    if (required) throw new ContentError(file, `"${field}" is required`)
    return ''
  }
  if (typeof v !== 'string' && typeof v !== 'number') throw new ContentError(file, `"${field}" must be text`)
  return String(v).trim()
}

function flag(data, field, file) {
  const v = data[field]
  if (typeof v !== 'boolean') throw new ContentError(file, `"${field}" must be true or false`)
  return v
}

/** An optional short list of text, such as a team member's areas of expertise. */
function tags(data, field, file, { max = 4, length = 40 } = {}) {
  const v = data[field]
  if (v == null) return []
  if (!Array.isArray(v)) throw new ContentError(file, `"${field}" must be a list`)
  if (v.length > max) throw new ContentError(file, `"${field}" can have at most ${max} entries, has ${v.length}`)
  return v.map((t, i) => {
    if (typeof t !== 'string' || !t.trim()) throw new ContentError(file, `"${field}" entry ${i + 1} must be text`)
    if (t.trim().length > length) throw new ContentError(file, `"${field}" entry ${i + 1} must be ${length} characters or fewer: "${t.trim()}"`)
    return t.trim()
  })
}

function number(data, field, file) {
  const v = data[field]
  if (!Number.isInteger(v) || v < 0) throw new ContentError(file, `"${field}" must be a whole number (it sets the order on the page)`)
  return v
}

/** Front matter and body of a Markdown file. */
function split(source, file) {
  const m = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!m) throw new ContentError(file, 'must start with its fields between two --- lines')
  let data
  try {
    data = parseYaml(m[1]) ?? {}
  } catch (e) {
    throw new ContentError(file, `the fields are not valid YAML: ${e.message.split('\n')[0]}`)
  }
  if (typeof data !== 'object' || Array.isArray(data)) throw new ContentError(file, 'the fields must be a set of names and values')
  return { data, body: m[2] }
}

/** Short Markdown (bios, role descriptions) to HTML: paragraphs, lists and links; raw HTML shown as text, no pictures. */
function markdown(file) {
  const md = new Marked({ gfm: true })
  md.use({
    renderer: {
      html({ text: t }) {
        return esc(t)
      },
      heading({ tokens, depth }) {
        return `<h${Math.min(6, depth + 2)}>${this.parser.parseInline(tokens)}</h${Math.min(6, depth + 2)}>\n`
      },
      image({ href }) {
        throw new ContentError(file, `pictures are not allowed here (${href}); use the photo field instead`)
      },
      link({ href, tokens }) {
        const out = /^https?:\/\//.test(href) ? ' rel="noopener"' : ''
        return `<a href="${esc(href)}"${out}>${this.parser.parseInline(tokens)}</a>`
      },
    },
  })
  return (body) => {
    try {
      return md.parse(body)
    } catch (e) {
      if (e instanceof ContentError) e.message = e.message.replace(/\s*Please report this to https:\/\/github\.com\/markedjs\/marked\.?\s*$/, '')
      throw e
    }
  }
}

// Block tags become a space between words; inline tags (bold, links) disappear, so "<b>OTM</b>." stays "OTM.".
const plain = (html) => html.replace(/<\/?(?:p|br|li|ul|ol|h[1-6]|blockquote|div|pre|table|tr|td|th)\b[^>]*>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim()
const firstSentence = (s) => (s.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? s).trim()
const initialsOf = (name) => name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase()

const filesIn = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md')).sort() : [])
const slugOf = (name) => {
  const slug = basename(name, '.md')
  if (!SLUG.test(slug)) throw new ContentError(name, 'file name must be lowercase letters, digits and single hyphens; it becomes the page address')
  return slug
}

/** One team member. `variants` adds the WebP sizes the build writes. */
export function parsePerson(source, file, { variants = false } = {}) {
  const name = basename(file)
  const slug = slugOf(name)
  const { data, body } = split(source, name)
  const person = {
    slug,
    path: `/company/team/${slug}/`,
    name: text(data, 'name', name, { required: true }),
    role: text(data, 'role', name, { required: true }),
    group: text(data, 'group', name, { required: true }),
    order: number(data, 'order', name),
    show: flag(data, 'show', name),
    linkedin: text(data, 'linkedin', name),
    expertise: tags(data, 'expertise', name),
    photo: null,
  }
  if (!GROUPS.includes(person.group)) throw new ContentError(name, `"group" must be ${GROUPS.join(' or ')}, got "${person.group}"`)
  if (person.linkedin && !/^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[^\s/]+\/?$/.test(person.linkedin)) {
    throw new ContentError(name, `"linkedin" must be a LinkedIn profile address like https://www.linkedin.com/in/name/, got "${person.linkedin}"`)
  }
  if (!body.trim()) throw new ContentError(name, 'the bio is empty')
  person.html = markdown(name)(body)
  person.summary = firstSentence(plain(person.html))
  // The first paragraph of the bio, shown on the team page's cards.
  person.intro = plain(person.html.match(/<p>([\s\S]*?)<\/p>/)?.[1] ?? person.html)
  person.initials = initialsOf(person.name)
  const src = text(data, 'photo', name)
  if (src) {
    const size = localImage(src, name)
    if (!size) throw new ContentError(name, `"photo" must be a picture uploaded to this site (a path starting with /), got ${src}`)
    const list = variants ? variantsFor(src, size.width) : []
    person.photo = { src, alt: person.name, width: size.width, height: size.height, file: size.path, srcset: srcsetOf(list), variants: list }
  }
  return person
}

/** One open position. The body (optional) lists what the role needs. */
export function parseJob(source, file) {
  const name = basename(file)
  const slug = slugOf(name)
  const { data, body } = split(source, name)
  return {
    slug,
    title: text(data, 'title', name, { required: true }),
    location: text(data, 'location', name, { required: true }),
    order: number(data, 'order', name),
    show: flag(data, 'show', name),
    html: body.trim() ? markdown(name)(body) : '',
  }
}

/** The partner and customer logos, in the order they are listed. */
export function parsePartners(source, file) {
  const name = basename(file)
  let data
  try {
    data = parseYaml(source) ?? {}
  } catch (e) {
    throw new ContentError(name, `not valid YAML: ${e.message.split('\n')[0]}`)
  }
  const list = data.partners ?? []
  if (!Array.isArray(list)) throw new ContentError(name, '"partners" must be a list')
  const seen = new Set()
  return list.map((p, i) => {
    const where = `${name} (partner ${i + 1})`
    if (typeof p !== 'object' || !p) throw new ContentError(where, 'must have a name, a logo and show')
    const partner = { name: text(p, 'name', where, { required: true }), show: flag(p, 'show', where), website: text(p, 'website', where) }
    if (seen.has(partner.name)) throw new ContentError(where, `"${partner.name}" is listed twice`)
    seen.add(partner.name)
    if (partner.website && !/^https:\/\/[^\s/]+/.test(partner.website)) throw new ContentError(where, `"website" must start with https://, got "${partner.website}"`)
    const src = text(p, 'logo', where, { required: true })
    if (!/\.(png|jpe?g|webp)$/i.test(src)) throw new ContentError(where, `"logo" must be a PNG, JPG or WebP file, got ${src}`)
    const size = localImage(src, where)
    if (!size) throw new ContentError(where, `"logo" must be uploaded to this site (a path starting with /), got ${src}`)
    return { ...partner, logo: { src, width: size.width, height: size.height, file: size.path } }
  })
}

// Partner photos fill a 3:2 frame up to about 420px wide, so they need to be at least twice that.
const PHOTO_MIN_WIDTH = 840

/**
 * The photos for the scrolling strip on the partners page: the "photos" list in partners.yml.
 * Each needs a picture uploaded to the site, landscape and at least PHOTO_MIN_WIDTH wide, a
 * description for people who cannot see it, and "show". `variants` adds the WebP sizes the build writes.
 */
export function parsePartnerPhotos(source, file, { variants = false } = {}) {
  const name = basename(file)
  let data
  try {
    data = parseYaml(source) ?? {}
  } catch (e) {
    throw new ContentError(name, `not valid YAML: ${e.message.split('\n')[0]}`)
  }
  const list = data.photos ?? []
  if (!Array.isArray(list)) throw new ContentError(name, '"photos" must be a list')
  return list.map((p, i) => {
    const where = `${name} (photo ${i + 1})`
    if (typeof p !== 'object' || !p) throw new ContentError(where, 'must have an image, a description (alt) and show')
    const src = text(p, 'image', where, { required: true })
    if (!/\.(png|jpe?g|webp)$/i.test(src)) throw new ContentError(where, `"image" must be a PNG, JPG or WebP file, got ${src}`)
    const size = localImage(src, where)
    if (!size) throw new ContentError(where, `"image" must be uploaded to this site (a path starting with /), got ${src}`)
    if (size.width < PHOTO_MIN_WIDTH) throw new ContentError(where, `"image" must be at least ${PHOTO_MIN_WIDTH} pixels wide, ${src} is ${size.width}`)
    if (size.width <= size.height) throw new ContentError(where, `"image" must be landscape (wider than it is tall), ${src} is ${size.width} by ${size.height}`)
    const list = variants ? variantsFor(src, size.width) : []
    return {
      alt: text(p, 'alt', where, { required: true }),
      caption: text(p, 'caption', where),
      show: flag(p, 'show', where),
      image: { src, width: size.width, height: size.height, file: size.path, srcset: srcsetOf(list), variants: list },
    }
  })
}

const byOrder = (a, b) => a.order - b.order || a.slug.localeCompare(b.slug)

export function readTeam({ dir = TEAM_DIR, variants = false } = {}) {
  return filesIn(dir).map((f) => parsePerson(readFileSync(join(dir, f), 'utf8'), join(dir, f), { variants })).sort(byOrder)
}

export function readJobs({ dir = JOBS_DIR } = {}) {
  return filesIn(dir).map((f) => parseJob(readFileSync(join(dir, f), 'utf8'), join(dir, f))).sort(byOrder)
}

export function readPartners({ file = PARTNERS_FILE } = {}) {
  return existsSync(file) ? parsePartners(readFileSync(file, 'utf8'), file) : []
}

export function readPartnerPhotos({ file = PARTNERS_FILE, variants = false } = {}) {
  return existsSync(file) ? parsePartnerPhotos(readFileSync(file, 'utf8'), file, { variants }) : []
}

/** A logo with its empty margins cut off, scaled to LOGO_HEIGHT, as WebP: the file and its size. */
export async function trimmedLogo(logo) {
  const { data, info } = await sharp(logo.file).trim({ threshold: 12 }).resize({ height: LOGO_HEIGHT, withoutEnlargement: true }).webp({ quality: 90 }).toBuffer({ resolveWithObject: true })
  return { src: `/_img${logo.src.replace(/\.[^./]+$/, '')}-logo.webp`, width: info.width, height: info.height, data }
}

/**
 * Everything the pages need, with only the entries marked "show". In the production build
 * (`build: true`) photos get their WebP sizes and logos their trimmed copies; `images` and `logos`
 * then list the files scripts/prerender.mjs writes.
 */
export async function companyContent({ build = false } = {}) {
  const team = readTeam({ variants: build }).filter((p) => p.show)
  const jobs = readJobs().filter((j) => j.show)
  const partners = readPartners().filter((p) => p.show)
  const photos = readPartnerPhotos({ variants: build }).filter((p) => p.show)
  const images = [
    ...team.filter((p) => p.photo).map((p) => ({ file: p.photo.file, variants: p.photo.variants })),
    ...photos.map((p) => ({ file: p.image.file, variants: p.image.variants })),
  ]
  const logos = []
  for (const p of partners) {
    if (!build) continue
    const t = await trimmedLogo(p.logo)
    logos.push({ out: t.src, data: t.data })
    p.logo = { ...p.logo, src: t.src, width: t.width, height: t.height }
  }
  // Paths on the build machine stay out of the pages.
  for (const p of team) if (p.photo) { delete p.photo.file; delete p.photo.variants }
  for (const p of partners) delete p.logo.file
  for (const p of photos) { delete p.image.file; delete p.image.variants }
  return { team, jobs, partners, photos, images, logos }
}
