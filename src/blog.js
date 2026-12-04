// Blog posts, read from content/blog/*.md at build time (see the blog() plugin in vite.config.js).
// Every page gets the list of posts; a post's text is a separate file, loaded for that post only.

const metas = import.meta.glob('/content/blog/*.md', { query: '?meta', import: 'default', eager: true })
const loaders = import.meta.glob('/content/blog/*.md', { query: '?body', import: 'default' })

/** Published posts, newest first. Drafts (draft: true) load as null and are left out. */
export const POSTS = Object.values(metas).filter(Boolean).sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
export const POST_BY_SLUG = Object.fromEntries(POSTS.map((p) => [p.slug, p]))
/** The blog appears in menus only once there is something to read. */
export const HAS_BLOG = POSTS.length > 0

const fileOf = (slug) => `/content/blog/${slug}.md`
const bodies = new Map()

/** A post's HTML if it is already loaded, otherwise undefined. */
export const postBody = (slug) => bodies.get(slug)

/** Loads a post's HTML (once) and returns it. */
export async function loadPostBody(slug) {
  if (!bodies.has(slug)) {
    const load = loaders[fileOf(slug)]
    if (!load) throw new Error(`No blog post "${slug}"`)
    bodies.set(slug, await load())
  }
  return bodies.get(slug)
}

/** For the prerender: every post's HTML up front, so pages render in one pass. */
export function primeBodies(all) {
  for (const [file, html] of Object.entries(all)) bodies.set(file.split('/').pop().replace(/\.md$/, ''), html)
}

/** Other posts to read next: the same topic first, then the newest. */
export function relatedPosts(post, count = 3) {
  const others = POSTS.filter((p) => p.slug !== post.slug)
  const same = others.filter((p) => post.topic && p.topic === post.topic)
  return [...same, ...others.filter((p) => !same.includes(p))].slice(0, count)
}
