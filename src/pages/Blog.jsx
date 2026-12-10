import { COMPANY } from '../data/site.js'
import { POSTS } from '../blog.js'
import { Button, PageHero, Section } from '../components/ui.jsx'
import { PostRows } from '../components/PostList.jsx'
import Closing from '../components/Closing.jsx'
import { at } from '../base.js'

export default function Blog() {
  const hasPosts = POSTS.length > 0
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
            {hasPosts && <a className="hero-feed" href={at('/blog/rss.xml')}>RSS feed</a>}
          </>
        }
      />
      <Section label="All posts" className="band-first blog-band">
        {hasPosts ? (
          <>
            <h2 className="h2">All posts</h2>
            <PostRows posts={POSTS} />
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
