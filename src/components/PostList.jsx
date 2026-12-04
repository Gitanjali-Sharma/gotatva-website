// Blog listings. The newest post leads with its picture; earlier posts read as a dated list, so the
// order of the blog is visible at a glance. Hovering a post starts loading its text.
import { Link } from '../router.jsx'
import { loadPostBody } from '../blog.js'

const preload = (slug) => () => loadPostBody(slug).catch(() => {})

export function PostMeta({ post, author = false }) {
  return (
    <p className="post-meta">
      <time dateTime={post.date}>{post.dateLabel}</time>
      <span>{post.minutes} minute read</span>
      {author && post.author && <span>By {post.author}</span>}
    </p>
  )
}

export function FeaturedPost({ post, level = 2 }) {
  const H = `h${level}`
  return (
    <article className={`post-feature${post.cover ? '' : ' post-feature-text'}`} onPointerEnter={preload(post.slug)}>
      {post.cover && (
        <img className="post-feature-img" src={post.cover.src} srcSet={post.cover.srcset || undefined} sizes="(min-width: 900px) 58vw, 92vw" alt="" width={post.cover.width} height={post.cover.height} decoding="async" />
      )}
      <div className="post-feature-copy">
        {post.topic && <p className="post-topic">{post.topic}</p>}
        <H className="post-feature-title">
          <Link to={post.path} className="post-link">{post.title}</Link>
        </H>
        <p className="post-summary">{post.summary}</p>
        <PostMeta post={post} author />
      </div>
    </article>
  )
}

export function PostRows({ posts, level = 3 }) {
  const H = `h${level}`
  return (
    <ol className="post-rows">
      {posts.map((p) => (
        <li key={p.slug}>
          <article className="post-row" onPointerEnter={preload(p.slug)}>
            <time className="post-row-date" dateTime={p.date}>{p.dateLabel}</time>
            <div className="post-row-copy">
              {p.topic && <p className="post-topic">{p.topic}</p>}
              <H className="post-row-title">
                <Link to={p.path} className="post-link">{p.title}</Link>
              </H>
              <p className="post-summary">{p.summary}</p>
              <p className="post-row-minutes">{p.minutes} minute read</p>
            </div>
            {p.cover && <img className="post-row-img" src={p.cover.src} srcSet={p.cover.srcset || undefined} sizes="200px" alt="" width={p.cover.width} height={p.cover.height} loading="lazy" decoding="async" />}
          </article>
        </li>
      ))}
    </ol>
  )
}
