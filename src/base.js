// The folder the site is served from: '/' at the root of a domain, or for example '/gotatva-website/'
// on a GitHub Pages project site. Vite sets it from the path in SITE_URL (vite.config.js,
// scripts/site-url.mjs). See src/addresses.js for what each helper does.
import { addressesFor } from './addresses.js'

export const { base: BASE, at, atSrcset, atHtml, sitePath } = addressesFor(import.meta.env.BASE_URL)
