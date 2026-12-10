// Blog listings. The newest post leads with its picture; earlier posts read as a dated list, so the
// order of the blog is visible at a glance. Hovering a post starts loading its text.
import { useRef } from 'react'
import { Link } from '../router.jsx'
import { loadPostBody } from '../blog.js'
import { Icon } from './ui.jsx'
import { at, atSrcset } from '../base.js'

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
        <img className="post-feature-img" src={at(post.cover.src)} srcSet={atSrcset(post.cover.srcset) || undefined} sizes="(min-width: 900px) 58vw, 92vw" alt="" width={post.cover.width} height={post.cover.height} decoding="async" />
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
            {p.cover && <img className="post-row-img" src={at(p.cover.src)} srcSet={atSrcset(p.cover.srcset) || undefined} sizes="200px" alt="" width={p.cover.width} height={p.cover.height} loading="lazy" decoding="async" />}
          </article>
        </li>
      ))}
    </ol>
  )
}

/** A horizontally scrollable selection of the newest posts, with visible previous/next controls. */
export function RecentPostsSlider({ posts, level = 3 }) {
  const track = useRef(null)
  const H = `h${level}`
  const move = (direction) => track.current?.scrollBy({ left: track.current.clientWidth * direction * 0.86, behavior: 'smooth' })
  return (
    <div className="post-slider">
      {posts.length > 1 && (
        <div className="post-slider-controls" aria-label="Recent posts controls">
          <button type="button" className="post-slider-button" onClick={() => move(-1)} aria-label="Show previous posts">
            <Icon name="arrow-left" size={18} />
          </button>
          <button type="button" className="post-slider-button" onClick={() => move(1)} aria-label="Show next posts">
            <Icon name="arrow-right" size={18} />
          </button>
        </div>
      )}
      <ol ref={track} className="post-slider-track" aria-label="Recent posts">
        {posts.map((post) => (
          <li key={post.slug}>
            <article className="post-slide" onPointerEnter={preload(post.slug)}>
              {post.cover && <img src={at(post.cover.src)} srcSet={atSrcset(post.cover.srcset) || undefined} sizes="(min-width: 760px) 360px, 82vw" alt="" width={post.cover.width} height={post.cover.height} loading="lazy" decoding="async" />}
              <div className="post-slide-copy">
                {post.topic && <p className="post-topic">{post.topic}</p>}
                <H className="post-slide-title"><Link to={post.path} className="post-link">{post.title}</Link></H>
                <p className="post-summary">{post.summary}</p>
                <PostMeta post={post} />
              </div>
            </article>
          </li>
        ))}
      </ol>
    </div>
  )
}
