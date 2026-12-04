// Reads blog posts: Markdown files with YAML front matter in content/blog/, written by the admin
// dashboard (/admin/) or by hand. A post with `draft: true` is a draft: it is kept in the repository
// but left out of the site, the feed and the sitemap, and its other fields are not checked until it
// is published. Everything that reads posts goes through this file, so a post that is wrong in any
// way fails the same way everywhere, with the file and field named, instead of publishing half-filled.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { basename, join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse as parseYaml } from 'yaml'
import { Marked, Renderer } from 'marked'
import { imageSize } from 'image-size'

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const BLOG_DIR = join(ROOT, 'content', 'blog')
export const PUBLIC_DIR = join(ROOT, 'public')

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/

export class PostError extends Error {
  constructor(file, message) {
    super(`${file}: ${message}`)
    this.name = 'PostError'
  }
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** "2026-12-03" or a full ISO timestamp -> { iso: '2026-12-03', label: '3 December 2026' }. */
function readDate(value, file, field) {
  const text = value instanceof Date ? value.toISOString().slice(0, 10) : String(value ?? '').trim().slice(0, 10)
  const m = text.match(DATE)
  const d = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
  if (!m || d.getUTCMonth() !== +m[2] - 1) throw new PostError(file, `"${field}" must be a date like 2026-12-03, got ${JSON.stringify(value)}`)
  return { iso: text, label: `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` }
}

function requiredText(data, field, file) {
  const v = data[field]
  if (typeof v !== 'string' || !v.trim()) throw new PostError(file, `"${field}" is required`)
  return v.trim()
}

function optionalText(data, field, file) {
  const v = data[field]
  if (v == null || v === '') return ''
  if (typeof v !== 'string') throw new PostError(file, `"${field}" must be text`)
  return v.trim()
}

/** Width and height of an image under public/, so pages reserve its space before it loads. */
export function localImage(src, file) {
  if (!src.startsWith('/')) return null
  const path = join(PUBLIC_DIR, decodeURIComponent(src.split(/[?#]/)[0]))
  if (!path.startsWith(PUBLIC_DIR) || !existsSync(path)) throw new PostError(file, `image ${src} is not in public${src}`)
  const { width, height } = imageSize(readFileSync(path))
  return { path, width, height }
}

// Pictures are also served as WebP at a few widths, so phones download a small file. The original
// JPG/PNG stays as the fallback and for link previews. scripts/prerender.mjs makes the files.
const VARIANT_WIDTHS = [400, 800, 1200, 1600, 2000]
export function variantsFor(src, width) {
  if (!/\.(jpe?g|png|webp)$/i.test(src)) return []
  return [...VARIANT_WIDTHS.filter((w) => w < width), width].map((w) => ({ width: w, src: `/_img${src.replace(/\.[^./]+$/, '')}-${w}.webp` }))
}
export const srcsetOf = (variants) => variants.map((v) => `${v.src} ${v.width}w`).join(', ')
// The article column is at most about 720px wide.
const BODY_SIZES = '(min-width: 1000px) 720px, 92vw'

const slugify = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Markdown to HTML in the site's own style: the post title is the page's only h1, raw HTML is shown
 *  as text, local images carry their size, and wide tables and code scroll inside their own box. */
function renderer(file, images, variants) {
  const ids = new Map()
  const md = new Marked({ gfm: true })
  md.use({
    renderer: {
      heading({ tokens, depth }) {
        const level = Math.min(Math.max(depth, 2), 4)
        const inner = this.parser.parseInline(tokens)
        const base = slugify(inner) || 'section'
        const n = ids.get(base) ?? 0
        ids.set(base, n + 1)
        return `<h${level} id="${n ? `${base}-${n}` : base}">${inner}</h${level}>\n`
      },
      html({ text }) {
        return esc(text)
      },
      image({ href, title, text }) {
        // Only pictures stored on this site: an image from another website would be loaded from that
        // company's servers by every reader, which the privacy notice says this site does not do.
        if (!href.startsWith('/')) throw new PostError(file, `the image ${href} is on another website. Upload it in the admin dashboard instead, so it is served from this site.`)
        if (!text.trim()) throw new PostError(file, `the image ${href} has no description. Write one in the image's alt text for people who cannot see it.`)
        const size = localImage(href, file)
        const dims = size ? ` width="${size.width}" height="${size.height}"` : ''
        const vs = size && variants ? variantsFor(href, size.width) : []
        if (size) images.push({ src: href, file: size.path, variants: vs })
        const set = vs.length ? ` srcset="${esc(srcsetOf(vs))}" sizes="${BODY_SIZES}"` : ''
        const img = `<img src="${esc(href)}"${set} alt="${esc(text)}"${dims} loading="lazy" decoding="async">`
        return title ? `<figure>${img}<figcaption>${esc(title)}</figcaption></figure>` : img
      },
      code({ text, lang }) {
        const cls = lang ? ` class="language-${esc(lang.split(/\s/)[0])}"` : ''
        return `<pre tabindex="0"><code${cls}>${esc(text)}</code></pre>\n`
      },
      table(token) {
        const html = Renderer.prototype.table.call(this, token)
        return `<div class="table-wrap" tabindex="0" role="region" aria-label="Table">${html}</div>\n`
      },
      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens)
        const t = title ? ` title="${esc(title)}"` : ''
        const ext = /^https?:\/\//.test(href) ? ' rel="noopener"' : ''
        return `<a href="${esc(href)}"${t}${ext}>${inner}</a>`
      },
    },
  })
  return md
}

/** A paragraph that holds only an image becomes the figure itself, not a figure inside a <p>. */
const unwrapFigures = (html) => html.replace(/<p>(<figure>.*?<\/figure>)<\/p>/g, '$1').replace(/<p>(<img [^>]+>)<\/p>/g, '<figure>$1</figure>')

/** Splits a file into its front matter and Markdown body. */
function split(source, file) {
  const text = source.replace(/^﻿/, '').replace(/\r\n?/g, '\n')
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!m) throw new PostError(file, 'must start with front matter between two --- lines')
  let data
  try {
    data = parseYaml(m[1]) ?? {}
  } catch (e) {
    throw new PostError(file, `front matter is not valid YAML: ${e.message.split('\n')[0]}`)
  }
  if (typeof data !== 'object' || Array.isArray(data)) throw new PostError(file, 'front matter must be a set of fields')
  return { data, body: m[2] }
}

/**
 * Parses one post. `withBody: false` skips rendering the Markdown, for callers that only need the
 * fields. `variants: true` adds the resized WebP files to images (the production build;
 * `npm run dev` serves the originals). Returns the fields every page, feed and share uses, and in
 * `images` every local picture the post shows, for scripts/prerender.mjs to resize.
 */
export function parsePost(source, file, { withBody = true, variants = false } = {}) {
  const name = basename(file)
  const slug = name.replace(/\.md$/, '')
  if (!SLUG.test(slug)) throw new PostError(name, 'file name must be lowercase letters, digits and single hyphens, e.g. edi-204-explained.md; it becomes the post address')
  const { data, body } = split(source, name)
  if (data.draft != null && typeof data.draft !== 'boolean') throw new PostError(name, '"draft" must be true or false')
  if (data.draft === true) return { slug, draft: true, images: [] }

  const title = requiredText(data, 'title', name)
  const summary = requiredText(data, 'summary', name)
  const date = readDate(data.date, name, 'date')
  const updated = data.updated ? readDate(data.updated, name, 'updated') : null
  if (updated && updated.iso < date.iso) throw new PostError(name, '"updated" is earlier than "date"')
  if (!body.trim()) throw new PostError(name, 'the post has no text')

  const images = []
  const coverSrc = optionalText(data, 'cover', name)
  const coverAlt = optionalText(data, 'cover_alt', name)
  let cover = null
  if (coverSrc) {
    if (!coverAlt) throw new PostError(name, '"cover_alt" is required when there is a cover image: describe the picture for people who cannot see it')
    const size = localImage(coverSrc, name)
    if (!size) throw new PostError(name, `"cover" must be an image uploaded to this site (a path starting with /), got ${coverSrc}`)
    const vs = variants ? variantsFor(coverSrc, size.width) : []
    cover = { src: coverSrc, alt: coverAlt, width: size.width, height: size.height, file: size.path, srcset: vs.length ? srcsetOf(vs) : '' }
    images.push({ src: coverSrc, file: size.path, variants: vs })
  }

  const words = body.replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter(Boolean).length
  const post = {
    slug,
    path: `/blog/${slug}/`,
    title,
    summary,
    date: date.iso,
    dateLabel: date.label,
    updated: updated?.iso ?? null,
    updatedLabel: updated?.label ?? null,
    author: optionalText(data, 'author', name),
    topic: optionalText(data, 'topic', name),
    cover,
    minutes: Math.max(1, Math.round(words / 220)),
    draft: false,
  }
  if (withBody) post.html = unwrapFigures(renderMarkdown(renderer(name, images, variants), body))
  post.images = images
  return post
}

/** marked adds a "please report this" line to any error thrown while rendering; a problem in the post itself is not a marked bug. */
function renderMarkdown(md, body) {
  try {
    return md.parse(body)
  } catch (e) {
    if (e instanceof PostError) e.message = e.message.replace(/\s*Please report this to https:\/\/github\.com\/markedjs\/marked\.?\s*$/, '')
    throw e
  }
}

/** Every published post in content/blog (drafts left out), newest first. Throws on the first post that is wrong. */
export function readPosts({ dir = BLOG_DIR, withBody = false, variants = false } = {}) {
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => parsePost(readFileSync(join(dir, f), 'utf8'), join(dir, f), { withBody, variants }))
    .filter((p) => !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
}
