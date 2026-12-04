import { renderToString } from 'react-dom/server'
import App from './App.jsx'
import { allPaths, metaFor } from './routes.js'
import { COMPANY } from './data/site.js'
import { POSTS, primeBodies } from './blog.js'
import { TEAM } from './company.js'

// Every post's text up front, so the prerender writes complete articles in one pass.
// (A separate module id from the browser's lazy ?body files, so the two builds don't share them.)
primeBodies(import.meta.glob('/content/blog/*.md', { query: '?body&ssr', import: 'default', eager: true }))

/** Renders one route to HTML for the prerender script. */
export function render(url) {
  return renderToString(<App url={url} />)
}

export { allPaths, metaFor, COMPANY, POSTS, TEAM }
