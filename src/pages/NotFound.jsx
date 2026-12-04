import { Button } from '../components/ui.jsx'
import Words from '../components/Words.jsx'

export default function NotFound() {
  return (
    <section className="band band-light notfound" aria-labelledby="nf-title">
      <div className="wrap">
        <p className="nf-code">404</p>
        <h1 id="nf-title" className="h1"><Words text="This page is not here." /></h1>
        <p className="lead-lg">The link may be old, or the page may have moved. These will get you back on track.</p>
        <div className="hero-actions">
          <Button to="/" kind="ink">GoTatva home</Button>
          <Button to="/products/" kind="ink">GoHubX products</Button>
          <Button to="/sitemap/" kind="ink">Site map</Button>
          <Button to="/contact/" kind="ink">Contact</Button>
        </div>
      </div>
    </section>
  )
}
