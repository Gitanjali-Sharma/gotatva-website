// Writes one static HTML file per route into dist/, so the site works on any static host
// (no server rewrites needed), and search engines and link previews get real content.
// Also writes the blog's RSS feed, the sitemap, robots.txt and 404.html. The admin dashboard (/admin/)
// is built separately by admin/vite.config.mjs.
// SITE_URL (scripts/site-url.mjs) sets the public address used in canonical links, the sitemap, the feed and Open Graph tags.
import { access, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { SITE_BASE, SITE_URL } from './site-url.mjs'
import { readPosts } from './blog-content.mjs'
import { companyContent } from './company-content.mjs'
import sharp from 'sharp'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const ssrDir = join(root, 'dist-ssr')

const { render, allPaths, metaFor, COMPANY, POSTS, TEAM } = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href)
const template = await readFile(join(dist, 'index.html'), 'utf8')
if (!template.includes('<!--head-->') || !template.includes('<div id="root"><!--app--></div>')) throw new Error('dist/index.html is missing the <!--head--> or <!--app--> marker')

// Preload the Latin Inter file so headlines render in Inter from the first paint, instead of
// wrapping differently in the fallback font and shifting the page when Inter arrives.
const interLatin = (await readdir(join(dist, 'assets'))).find((f) => /^inter-latin-opsz-normal-.*\.woff2$/.test(f))
if (!interLatin) throw new Error('Could not find the Latin Inter font in dist/assets to preload')

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const json = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`
const abs = (p) => `${SITE_URL}${p}`
// Pages are written with addresses inside the site's folder (SITE_BASE, '/' unless SITE_URL ends in a
// folder). `local` adds the folder to a site path; `sitePathOf` takes it off an address in the HTML.
const local = (p) => `${SITE_BASE}${p.replace(/^\//, '')}`
const sitePathOf = (href) => (href.startsWith(SITE_BASE) ? `/${href.slice(SITE_BASE.length)}` : null)
const hasBlog = POSTS.length > 0
const FEED = '/blog/rss.xml'

const { FOUNDED, HQ, PHONE, SERVICES } = await import(pathToFileURL(join(root, 'src', 'data', 'company.js')).href)

// Search engine ownership tags, for verifying the site in Google Search Console and Bing Webmaster
// Tools by meta tag. Optional: set them in the host's build settings, or verify by DNS instead.
const VERIFY = [
  ['GOOGLE_SITE_VERIFICATION', 'google-site-verification'],
  ['BING_SITE_VERIFICATION', 'msvalidate.01'],
].flatMap(([env, name]) => {
  const v = (process.env[env] || '').trim()
  if (!v) return []
  if (!/^[A-Za-z0-9_-]{6,200}$/.test(v)) throw new Error(`${env} must be only the code from the verification tag (letters, digits, - and _), not the whole tag. Got: ${v.slice(0, 80)}`)
  return [`<meta name="${name}" content="${v}" />`]
})
const founder = TEAM.find((p) => /founder/i.test(p.role))
const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: COMPANY.name,
  legalName: COMPANY.legal,
  url: SITE_URL,
  foundingDate: String(FOUNDED),
  address: { '@type': 'PostalAddress', addressLocality: HQ.place, addressRegion: HQ.region.replace(/\s*\d+$/, ''), postalCode: HQ.region.match(/\d+$/)?.[0], addressCountry: 'IN' },
  telephone: PHONE.href.replace(/^tel:/, ''),
  ...(founder ? { founder: { '@type': 'Person', name: founder.name, jobTitle: founder.role, url: abs(founder.path) } } : {}),
  logo: abs('/icon-512.png'),
  email: COMPANY.email,
  description: COMPANY.statement,
  sameAs: [...COMPANY.sites.map((s) => s.href).filter((h) => !h.startsWith(SITE_URL)), COMPANY.linkedin],
  contactPoint: [
    { '@type': 'ContactPoint', contactType: 'sales', email: COMPANY.email },
    { '@type': 'ContactPoint', contactType: 'customer support', email: COMPANY.support },
  ],
}

const provider = { '@type': 'Organization', name: COMPANY.name, url: SITE_URL }

/** schema.org data for the site itself, on the home page. */
const website = { '@context': 'https://schema.org', '@type': 'WebSite', name: COMPANY.name, url: abs('/'), inLanguage: 'en', publisher: provider }

/** schema.org data for a service page, from SERVICES in src/data/company.js. */
const SERVICE_BY_PATH = Object.fromEntries(SERVICES.map((s) => [s.href, s]))
function serviceData(s) {
  return { '@context': 'https://schema.org', '@type': 'Service', name: s.name, serviceType: s.name, description: s.line, url: abs(s.href), provider }
}

/** Breadcrumbs for search results, read from the breadcrumb trail the page shows, with Home first. */
const unescape = (t) => t.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim()
function breadcrumbs(html, path) {
  const nav = html.match(/<nav class="crumbs"[^>]*>([\s\S]*?)<\/nav>/)
  if (!nav) return null
  const items = [...nav[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map(([, li]) => {
    const href = li.match(/href="([^"]+)"/)?.[1]
    return { name: unescape(li), url: abs((href && sitePathOf(href)) || path), fragment: href?.includes('#') }
  }).filter((it) => !it.fragment) // a link to a part of another page names no page of its own
  if (!items.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', url: abs('/') }, ...items].map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })),
  }
}

/** schema.org data for a blog post: who published it, when, and its picture. */
function blogPosting(post) {
  const publisher = { '@type': 'Organization', name: COMPANY.name, logo: { '@type': 'ImageObject', url: abs('/icon-512.png') } }
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    mainEntityOfPage: abs(post.path),
    url: abs(post.path),
    ...(post.cover ? { image: abs(post.cover.src) } : {}),
    ...(post.topic ? { articleSection: post.topic } : {}),
    author: post.author ? { '@type': 'Person', name: post.author } : { '@type': 'Organization', name: COMPANY.name, url: SITE_URL },
    publisher,
  }
}

/** schema.org data for a team member's profile page. */
function personData(p) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: p.name,
    jobTitle: p.role,
    description: p.summary,
    url: abs(p.path),
    ...(p.photo ? { image: abs(p.photo.src) } : {}),
    ...(p.linkedin ? { sameAs: [p.linkedin] } : {}),
    worksFor: { '@type': 'Organization', name: COMPANY.name, url: SITE_URL },
  }
}

function head(meta, { index, body }) {
  const url = abs(meta.path)
  const post = meta.post
  const person = meta.person
  const image = post?.cover
    ? { src: abs(post.cover.src), w: post.cover.width, h: post.cover.height, alt: post.cover.alt }
    : person?.photo
      ? { src: abs(person.photo.src), w: person.photo.width, h: person.photo.height, alt: person.name }
      : { src: abs('/og-image.png'), w: 1200, h: 630 }
  const tags = [
    `<link rel="preload" href="${local(`/assets/${interLatin}`)}" as="font" type="font/woff2" crossorigin />`,
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    index ? `<link rel="canonical" href="${esc(url)}" />` : '<meta name="robots" content="noindex" />',
    hasBlog ? `<link rel="alternate" type="application/rss+xml" title="GoTatva blog" href="${local(FEED)}" />` : '',
    `<meta property="og:type" content="${post ? 'article' : person ? 'profile' : 'website'}" />`,
    '<meta property="og:site_name" content="GoTatva" />',
    `<meta property="og:title" content="${esc(post ? post.title : person ? `${person.name}, ${person.role}` : meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    index ? `<meta property="og:url" content="${esc(url)}" />` : '',
    `<meta property="og:image" content="${esc(image.src)}" />`,
    `<meta property="og:image:width" content="${image.w}" />`,
    `<meta property="og:image:height" content="${image.h}" />`,
    image.alt ? `<meta property="og:image:alt" content="${esc(image.alt)}" />` : '',
    post ? `<meta property="article:published_time" content="${post.date}" />` : '',
    post?.updated ? `<meta property="article:modified_time" content="${post.updated}" />` : '',
    '<meta name="twitter:card" content="summary_large_image" />',
  ]
  if (meta.path === '/') tags.push(...VERIFY, json(organization), json(website))
  if (index && SERVICE_BY_PATH[meta.path]) tags.push(json(serviceData(SERVICE_BY_PATH[meta.path])))
  const trail = index && breadcrumbs(body, meta.path)
  if (trail) tags.push(json(trail))
  if (post) tags.push(json(blogPosting(post)))
  if (person) tags.push(json(personData(person)))
  return tags.filter(Boolean).join('\n    ')
}

function page(path, meta, { index = true } = {}) {
  const body = render(path)
  return template
    .replace('<!--head-->', head(meta, { index, body }))
    .replace('<div id="root"><!--app--></div>', `<div id="root" data-path="${esc(path)}">${body}</div>`)
}

// An empty blog or team page stays reachable but out of search results until it has content.
const indexable = (path) => (path !== '/blog/' || hasBlog) && (path !== '/company/team/' || TEAM.length > 0)

const paths = allPaths()
const written = []
for (const path of paths) {
  const meta = metaFor(path)
  if (meta.page === 'notfound') throw new Error(`Route ${path} resolved to the 404 page`)
  const file = join(dist, path, 'index.html')
  const html = page(path, meta, { index: indexable(path) })
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
  written.push([path, html])
}

// RSS feed of the newest posts, for feed readers and for tools that watch the blog.
const rfc822 = (iso) => new Date(`${iso}T00:00:00Z`).toUTCString()
if (hasBlog) {
  const items = POSTS.slice(0, 50).map((p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${abs(p.path)}</link>
      <guid isPermaLink="true">${abs(p.path)}</guid>
      <pubDate>${rfc822(p.date)}</pubDate>
      <description>${esc(p.summary)}</description>${p.topic ? `\n      <category>${esc(p.topic)}</category>` : ''}${p.author ? `\n      <dc:creator>${esc(p.author)}</dc:creator>` : ''}
    </item>`)
  await writeFile(join(dist, 'blog', 'rss.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>GoTatva blog</title>
    <link>${abs('/blog/')}</link>
    <atom:link href="${abs(FEED)}" rel="self" type="application/rss+xml" />
    <description>Posts from the GoTatva team on enterprise integration, Oracle OTM, EDI and the GoHubX platform.</description>
    <language>en</language>
    <lastBuildDate>${rfc822(POSTS[0].updated || POSTS[0].date)}</lastBuildDate>
${items.join('\n')}
  </channel>
</rss>
`)
}

// Blog and team pictures as WebP at the widths their srcset lists (see variantsFor in blog-content.mjs),
// and partner logos trimmed and scaled (see trimmedLogo in company-content.mjs).
const resized = new Map()
for (const p of readPosts({ withBody: true, variants: true })) for (const img of p.images) for (const v of img.variants) resized.set(v.src, { file: img.file, width: v.width })
const company = await companyContent({ build: true })
for (const img of company.images) for (const v of img.variants) resized.set(v.src, { file: img.file, width: v.width })
for (const logo of company.logos) {
  const dest = join(dist, logo.out)
  await mkdir(dirname(dest), { recursive: true })
  await writeFile(dest, logo.data)
}
for (const [out, { file, width }] of resized) {
  const dest = join(dist, out)
  await mkdir(dirname(dest), { recursive: true })
  await sharp(file).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toFile(dest)
}

// Every internal link, image and download must point at a file that exists, inside the site's folder,
// or the build fails.
const srcsetUrls = (html) => [...html.matchAll(/\bsrcset="([^"]+)"/g)].flatMap(([, set]) => set.split(',').map((s) => s.trim().split(/\s+/)[0]))
const exists = (f) => access(f).then(() => true, () => false)
const broken = []
for (const [from, html] of written) {
  for (const href of [...[...html.matchAll(/\b(?:href|src)="(\/(?!\/)[^"#?]*)/g)].map((m) => m[1]), ...srcsetUrls(html).filter((u) => u.startsWith('/') && !u.startsWith('//'))]) {
    const path = sitePathOf(href)
    if (!path) {
      broken.push(`${from} -> ${href} (outside ${SITE_BASE}, the folder in SITE_URL: write the address with at() from src/base.js)`)
      continue
    }
    const target = path.endsWith('/') ? join(dist, path, 'index.html') : join(dist, decodeURIComponent(path))
    if (!(await exists(target))) broken.push(`${from} -> ${href}`)
  }
}
if (broken.length) throw new Error(`Broken internal links:\n  ${[...new Set(broken)].join('\n  ')}`)

// Static hosts (Netlify, Cloudflare Pages, GitHub Pages, S3 + CloudFront, Vercel) serve 404.html for unknown paths.
const missing = '/404/'
await writeFile(join(dist, '404.html'), page(missing, metaFor(missing), { index: false }))

// Only blog posts carry a real "last changed" date. Other pages leave lastmod out: a build date on
// every page would tell search engines that everything changed on every deploy, and they learn to ignore it.
const lastmod = (path) => {
  if (path === '/blog/' && hasBlog) return POSTS.map((p) => p.updated || p.date).sort().at(-1)
  const post = metaFor(path).post
  return post ? post.updated || post.date : null
}
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.filter(indexable).map((p) => `  <url><loc>${abs(p)}</loc>${lastmod(p) ? `<lastmod>${lastmod(p)}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`
await writeFile(join(dist, 'sitemap.xml'), sitemap)
await writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: ${local('/admin/')}\n\nSitemap: ${abs('/sitemap.xml')}\n`)

await rm(ssrDir, { recursive: true, force: true })

console.log(`Prerendered ${paths.length} pages (${POSTS.length} blog posts, ${TEAM.length} team profiles, ${resized.size} resized pictures, ${company.logos.length} logos) and 404.html for ${SITE_URL}; all internal links resolve`)
