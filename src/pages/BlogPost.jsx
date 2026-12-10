import { useEffect, useRef, useState } from 'react'
import { useRouter } from '../router.jsx'
import { loadPostBody, postBody, relatedPosts } from '../blog.js'
import { COMPANY } from '../data/site.js'
import { ArrowLink, Icon, PageHero } from '../components/ui.jsx'
import { PostMeta, PostRows } from '../components/PostList.jsx'
import Closing from '../components/Closing.jsx'
import { at, atHtml, atSrcset, sitePath } from '../base.js'

/** The article text. It is already in the page when the post is opened directly; after an in-site
 *  link it loads in a moment while the title and summary show. Links inside it stay in the site. */
function PostBody({ post }) {
  const { navigate } = useRouter()
  const [html, setHtml] = useState(() => postBody(post.slug))
  useEffect(() => {
    if (html !== undefined) return undefined
    let live = true
    loadPostBody(post.slug).then((h) => live && setHtml(h), () => live && setHtml(null))
    return () => {
      live = false
    }
  }, [post.slug, html])

  const onClick = (e) => {
    const a = e.target.closest('a[href^="/"]')
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const href = sitePath(a.getAttribute('href'))
    if (href.startsWith('/downloads/') || href.startsWith('/uploads/') || href.endsWith('.xml')) return
    e.preventDefault()
    navigate(href)
  }

  if (html === null) {
    return (
      <div className="post-body">
        <p>This post did not load. <a href={at(post.path)}>Open it again</a>.</p>
      </div>
    )
  }
  if (html === undefined) return <div className="post-body post-loading" aria-busy="true" />
  // The HTML is made at build time from the Markdown file, with raw HTML escaped (scripts/blog-content.mjs).
  // eslint-disable-next-line react/no-danger
  return <div className="post-body" onClick={onClick} dangerouslySetInnerHTML={{ __html: atHtml(html) }} />
}

function CopyLink({ url }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 2400)
    } catch {
      window.prompt('Copy this link', url)
    }
  }
  return (
    <>
      <button type="button" className="post-share-btn" onClick={copy}>
        <Icon name={copied ? 'check' : 'link'} size={18} />
        <span>{copied ? 'Link copied' : 'Copy link'}</span>
      </button>
      <span className="sr-only" aria-live="polite">{copied ? 'Link copied' : ''}</span>
    </>
  )
}

function PostView({ post }) {
  const url = `${__SITE_URL__}${post.path}`
  const more = relatedPosts(post)
  return (
    <>
      <PageHero
        id="post-title"
        className={`hero-compact hero-post${post.cover ? ' has-cover' : ''}`}
        crumbs={[['Blog', '/blog/'], [post.title]]}
        title={post.title}
        lead={post.summary}
        actions={<PostMeta post={post} author />}
      />
      <article className="band band-light post-band" aria-labelledby="post-title">
        <div className="wrap">
          {post.cover && (
            <figure className="post-cover">
              <img src={at(post.cover.src)} srcSet={atSrcset(post.cover.srcset) || undefined} sizes="(min-width: 1320px) 1240px, 92vw" alt={post.cover.alt} width={post.cover.width} height={post.cover.height} fetchPriority="high" decoding="async" />
            </figure>
          )}
          <div className="post-layout">
            <PostBody post={post} />
            <aside className="post-aside" aria-label="About this post">
              <dl className="post-facts">
                <div><dt>Published</dt><dd><time dateTime={post.date}>{post.dateLabel}</time></dd></div>
                {post.updated && <div><dt>Updated</dt><dd><time dateTime={post.updated}>{post.updatedLabel}</time></dd></div>}
                {post.topic && <div><dt>Topic</dt><dd>{post.topic}</dd></div>}
                <div><dt>Written by</dt><dd>{post.author || COMPANY.name}</dd></div>
              </dl>
              <div className="post-share">
                <p>Share</p>
                <a className="post-share-btn" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}>
                  <Icon name="arrow-up-right" size={18} />
                  <span>Share on LinkedIn</span>
                </a>
                <CopyLink url={url} />
              </div>
            </aside>
          </div>
        </div>
      </article>
      {more.length > 0 && (
        <section className="band band-soft post-more" aria-labelledby="more-title">
          <div className="wrap">
            <div className="post-more-head">
              <h2 id="more-title" className="h2">More from the blog</h2>
              <ArrowLink to="/blog/">All posts</ArrowLink>
            </div>
            <PostRows posts={more} />
          </div>
        </section>
      )}
      <Closing title="Questions about this post?" text="Write to us and we will put you in touch with the person who works on it." interest="integration" />
    </>
  )
}

export default function BlogPost({ meta }) {
  // A new key for each post, so moving from one post to the next starts with that post's own text.
  return <PostView key={meta.slug} post={meta.post} />
}
