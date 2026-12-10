// The site's public address, used in canonical links, the sitemap, the RSS feed, share links and
// Open Graph tags. Set SITE_URL in the host's build settings when the site moves to another domain.
// It may end in a folder, for example https://<owner>.github.io/<repository> on GitHub Pages: the
// site is then built to be served from that folder (SITE_BASE).
export const SITE_URL = (process.env.SITE_URL || 'https://gotatva.com').replace(/\/+$/, '')

let parsed
try {
  parsed = new URL(SITE_URL)
} catch {
  throw new Error(`SITE_URL must be the site's full address, such as https://gotatva.com, got "${SITE_URL}".`)
}
if (!/^https?:$/.test(parsed.protocol) || parsed.search || parsed.hash) throw new Error(`SITE_URL must be an http(s) address with no ? or #, got "${SITE_URL}".`)

/** The folder the site is served from, with a slash at each end: '/' at the root of a domain. */
export const SITE_BASE = parsed.pathname.replace(/\/*$/, '/')
