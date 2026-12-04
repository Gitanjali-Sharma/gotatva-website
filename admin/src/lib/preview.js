// HTML for the editor previews, in the same markup the site uses, so the preview pane (which loads
// the site's own stylesheet) shows a post, a job or a profile the way it will look. The Markdown rules
// follow the site build: the title is the only main heading, raw HTML shows as text, and pictures
// must be on this site.
import { Marked, Renderer } from 'marked'
import { dateLabel } from './content.js'

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** resolve(src) gives the address to show a picture from (a local preview of an upload, for example). */
function articleMarkdown(resolve) {
  const md = new Marked({ gfm: true })
  md.use({
    renderer: {
      heading({ tokens, depth }) {
        const level = Math.min(Math.max(depth, 2), 4)
        return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`
      },
      html({ text }) {
        return esc(text)
      },
      image({ href, title, text }) {
        const src = href.startsWith('/') ? resolve(href) : ''
        const img = src ? `<img src="${esc(src)}" alt="${esc(text)}">` : `<span class="preview-missing">Picture not shown: ${esc(href)}</span>`
        return title ? `<figure>${img}<figcaption>${esc(title)}</figcaption></figure>` : img
      },
      code({ text, lang }) {
        return `<pre><code${lang ? ` class="language-${esc(lang.split(/\s/)[0])}"` : ''}>${esc(text)}</code></pre>\n`
      },
      table(token) {
        return `<div class="table-wrap">${Renderer.prototype.table.call(this, token)}</div>\n`
      },
    },
  })
  return md
}

function shortMarkdown() {
  const md = new Marked({ gfm: true })
  md.use({
    renderer: {
      html({ text }) {
        return esc(text)
      },
      heading({ tokens, depth }) {
        const level = Math.min(6, depth + 2)
        return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`
      },
      image() {
        return ''
      },
    },
  })
  return md
}

const unwrapFigures = (html) => html.replace(/<p>(<figure>.*?<\/figure>)<\/p>/g, '$1').replace(/<p>(<img [^>]+>)<\/p>/g, '<figure>$1</figure>')
const minutes = (body) => Math.max(1, Math.round(body.replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter(Boolean).length / 220))
const plain = (html) => html.replace(/<\/?(?:p|br|li|ul|ol|h[1-6]|blockquote|div|pre)\b[^>]*>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim()

export function postPreview(f, resolve) {
  const body = unwrapFigures(articleMarkdown(resolve).parse(f.body || ''))
  const cover = f.cover && resolve(f.cover)
  const meta = [f.date && `<time>${esc(dateLabel(f.date))}</time>`, `<span>${minutes(f.body || '')} minute read</span>`, f.author.trim() && `<span>By ${esc(f.author.trim())}</span>`].filter(Boolean).join('')
  return `<section class="hero band-dark hero-page hero-compact hero-post${cover ? ' has-cover' : ''}"><div class="wrap hero-grid"><div class="hero-copy">
<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a>Blog</a></li><li aria-current="page">${esc(f.title || 'Untitled post')}</li></ol></nav>
<h1 class="h1">${esc(f.title || 'Untitled post')}</h1>${f.summary.trim() ? `<p class="hero-lead">${esc(f.summary)}</p>` : ''}<div class="hero-actions"><p class="post-meta">${meta}</p></div></div></div></section>
<article class="band band-light post-band"><div class="wrap">${cover ? `<figure class="post-cover"><img src="${esc(cover)}" alt="${esc(f.cover_alt)}"></figure>` : ''}<div class="post-layout"><div class="post-body">${body || '<p class="preview-empty">The post text shows here as you write.</p>'}</div></div></div></article>`
}

export function jobPreview(f) {
  const body = f.body.trim() ? shortMarkdown().parse(f.body) : ''
  const title = esc(f.title || 'Role')
  return `<section class="band band-light band-first"><div class="wrap"><ul class="jobs"><li><article class="job"><h3>${title}</h3><p class="job-where">${esc(f.location || 'Location')}</p>${body ? `<div class="job-body">${body}</div>` : ''}<a class="arrow-link">Apply for ${title}</a></article></li></ul></div></section>`
}

export function personPreview(f, resolve) {
  const html = shortMarkdown().parse(f.body || '')
  const intro = plain(html.match(/<p>([\s\S]*?)<\/p>/)?.[1] ?? html)
  const src = f.photo && resolve(f.photo)
  const photo = src
    ? `<span class="person-photo person-photo-round"><img src="${esc(src)}" alt=""></span>`
    : '<span class="person-photo person-placeholder person-photo-round" aria-hidden="true"><svg viewBox="0 0 120 150"><circle cx="60" cy="58" r="25" /><path d="M14 150c0-31 20.6-50 46-50s46 19 46 50z" /></svg></span>'
  const tags = f.expertise.map((t) => t.trim()).filter(Boolean)
  return `<section class="band band-soft band-first"><div class="wrap"><ul class="people-cards"><li><article class="person-panel">${photo}<h3 class="person-name"><a class="person-link">${esc(f.name || 'Name')}</a></h3><p class="person-role">${esc(f.role || 'Job title')}</p><p class="person-intro">${esc(intro)}</p><span class="person-more">Read full profile</span></article></li></ul></div></section>
<section class="band band-light"><div class="wrap"><div class="post-body">${tags.length ? `<ul class="person-tags">${tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${html || '<p class="preview-empty">The bio shows here as you write.</p>'}</div></div></section>`
}
