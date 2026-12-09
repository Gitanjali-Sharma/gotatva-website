// Inter with its optical-size axis for reading; Sora, a geometric sans, for headings.
import '@fontsource-variable/inter/opsz.css'
import '@fontsource-variable/sora/wght.css'
import './styles/global.css'
import { useEffect } from 'react'
import { Router, useRouter } from './router.jsx'
import { metaFor } from './routes.js'
import { heroPhotoFor, photoFiles } from './data/photos.js'
import { useCountUp, useScrollScenes } from './motion.js'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import ServicesOverview from './pages/ServicesOverview.jsx'
import WhyGoTatva from './pages/WhyGoTatva.jsx'
import PartnersPage from './pages/PartnersPage.jsx'
import Integration from './pages/Integration.jsx'
import ServiceDetail from './pages/ServiceDetail.jsx'
import Team from './pages/Team.jsx'
import Person from './pages/Person.jsx'
import OracleOtm from './pages/OracleOtm.jsx'
import GoHubX from './pages/GoHubX.jsx'
import Product from './pages/Product.jsx'
import Company from './pages/Company.jsx'
import Contact from './pages/Contact.jsx'
import NotFound from './pages/NotFound.jsx'
import Products from './pages/Products.jsx'
import Industries from './pages/Industries.jsx'
import Resources from './pages/Resources.jsx'
import Careers from './pages/Careers.jsx'
import Privacy from './pages/Privacy.jsx'
import Terms from './pages/Terms.jsx'
import Accessibility from './pages/Accessibility.jsx'
import Sitemap from './pages/Sitemap.jsx'
import Blog from './pages/Blog.jsx'
import BlogPost from './pages/BlogPost.jsx'

const PAGES = {
  home: Home, services: ServicesOverview, why: WhyGoTatva, partners: PartnersPage, integration: Integration, service: ServiceDetail, team: Team, person: Person, otm: OracleOtm, gohubx: GoHubX, products: Products, product: Product, industries: Industries,
  resources: Resources, company: Company, careers: Careers, contact: Contact, privacy: Privacy, terms: Terms,
  accessibility: Accessibility, sitemap: Sitemap, blog: Blog, post: BlogPost, notfound: NotFound,
}

/** Fades sections in as they scroll into view. Content above the fold on first load is shown at once. */
function useReveal(path) {
  useEffect(() => {
    const root = document.documentElement
    const items = [...document.querySelectorAll('[data-reveal]:not(.in)')]
    if (!root.classList.contains('motion-ok') || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('in'))
      return undefined
    }
    if (!root.classList.contains('reveal-ready')) {
      items.forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.95) el.classList.add('in')
      })
      root.classList.add('reveal-ready')
    }
    const revealObserver = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in')
          revealObserver.unobserve(e.target)
        }
      }),
      { rootMargin: '0px 0px -8% 0px' },
    )
    // A frame later, so a page that just arrived by navigation animates its first screen in too.
    const frame = requestAnimationFrame(() => items.filter((el) => !el.classList.contains('in')).forEach((el) => revealObserver.observe(el)))
    return () => {
      cancelAnimationFrame(frame)
      revealObserver.disconnect()
    }
  }, [path])
}

function Shell() {
  const { path } = useRouter()
  const meta = metaFor(path)
  const Page = PAGES[meta.page]

  useEffect(() => {
    document.title = meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
  }, [meta.title, meta.description])
  useReveal(path)
  useScrollScenes(path)
  useCountUp(path)

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1} style={heroPhotoStyle(path)}>
        <Page meta={meta} />
      </main>
      <Footer />
    </>
  )
}

/** Every page hero shows a photo behind a navy veil; which photo depends on the section of the site. */
function heroPhotoStyle(path) {
  const { large, small } = photoFiles(heroPhotoFor(path))
  return { '--hero-photo': `url(${large})`, '--hero-photo-sm': `url(${small})` }
}

export default function App({ url }) {
  return (
    <Router url={url}>
      <Shell />
    </Router>
  )
}
