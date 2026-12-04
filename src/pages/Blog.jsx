import { COMPANY } from '../data/site.js'
import { POSTS } from '../blog.js'
import { Button, PageHero, Section } from '../components/ui.jsx'
import { FeaturedPost, PostRows } from '../components/PostList.jsx'
import Closing from '../components/Closing.jsx'

export default function Blog() {
  const [latest, ...earlier] = POSTS
  return (
    <>
      <PageHero
        id="blog-title"
        className="hero-compact"
        title="Blog"
        lead="Posts from the GoTatva team on enterprise integration, Oracle OTM, EDI and the GoHubX platform."
        actions={
          <>
            <Button to={COMPANY.linkedin} kind="ghost" icon="arrow-up-right">Follow GoTatva on LinkedIn</Button>
            {latest && <a className="hero-feed" href="/blog/rss.xml">RSS feed</a>}
          </>
        }
      />
      <Section label="Posts" className="band-first blog-band">
        {latest ? (
          <>
            <h2 className="sr-only">Latest post</h2>
            <FeaturedPost post={latest} level={3} />
            {earlier.length > 0 && (
              <div className="blog-earlier">
                <h2 className="blog-earlier-title">Earlier posts</h2>
                <PostRows posts={earlier} />
              </div>
            )}
          </>
        ) : (
          <div className="blog-empty">
            <h2 className="h3">No posts yet</h2>
            <p>GoTatva shares news and updates on LinkedIn.</p>
            <Button to={COMPANY.linkedin} kind="ink" icon="arrow-up-right">GoTatva on LinkedIn</Button>
          </div>
        )}
      </Section>
      <Closing title="Have an integration question?" text="Write to us about the systems, partners or products involved. A GoTatva specialist will reply." interest="integration" />
    </>
  )
}
