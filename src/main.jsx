import { hydrateRoot, createRoot } from 'react-dom/client'
import App from './App.jsx'
import { metaFor } from './routes.js'
import { loadPostBody } from './blog.js'

const root = document.getElementById('root')
const here = window.location.pathname.replace(/\/?$/, '/')
const built = root.dataset.path
const meta = metaFor(here)
// A blog post's text is a separate file. Load it before hydrating, so the browser's first render
// matches the prerendered article instead of replacing it with a loading state.
if (meta.page === 'post') await loadPostBody(meta.slug).catch(() => {})
// Hydrate only when this HTML was prerendered for this address. 404.html is served for any unknown
// path; a host set up as a single-page app may serve the home page for every path. Otherwise render fresh.
const matches = built === here || (built === '/404/' && meta.page === 'notfound')
if (root.firstElementChild && matches) hydrateRoot(root, <App />)
else {
  root.textContent = ''
  createRoot(root).render(<App />)
}
