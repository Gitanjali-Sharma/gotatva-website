// The site's public address, used in canonical links, the sitemap, the RSS feed, share links and
// Open Graph tags. Set SITE_URL in the host's build settings when the site moves to another domain.
export const SITE_URL = (process.env.SITE_URL || 'https://gotatva.com').replace(/\/+$/, '')
