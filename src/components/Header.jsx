import { useEffect, useRef, useState } from 'react'
import { Link, useRouter } from '../router.jsx'
import { COMPANY, FAMILIES, PRODUCTS, inWords, productsIn } from '../data/site.js'
import { Icon } from './ui.jsx'
import { HAS_TEAM } from '../company.js'
import { LOGO, SERVICES } from '../data/company.js'
import { at } from '../base.js'

const NAV_AFTER = [
  { to: '/why-gotatva/', label: 'Why GoTatva' },
  { to: '/industries/', label: 'Industries' },
  { to: '/company/', label: 'Company' },
  { to: '/blog/', label: 'Blog' },
]
const MORE_LINKS = [...(HAS_TEAM ? [{ to: '/company/team/', label: 'Meet the team' }] : []), { to: '/company/partners/', label: 'Partners' }, { to: '/careers/', label: 'Careers' }, { to: '/resources/', label: 'Brochures and documentation' }, { to: '/contact/', label: 'Contact' }]
const MOBILE_AFTER = [...NAV_AFTER, ...MORE_LINKS]

function NavLink({ to, children, className = '', ...rest }) {
  const { path } = useRouter()
  const current = path.startsWith(to)
  return (
    <Link to={to} className={`nav-link ${className}`} aria-current={current ? 'page' : undefined} {...rest}>
      {children}
    </Link>
  )
}

export default function Header() {
  const { path } = useRouter()
  const [scrolled, setScrolled] = useState(false)
  // Which desktop menu is open. Only one is open at a time.
  const [menu, setMenu] = useState(null)
  const [mobile, setMobile] = useState(false)
  const [mobileSub, setMobileSub] = useState(null)
  const menuItems = { services: useRef(null), products: useRef(null), more: useRef(null) }
  const menuButtons = { services: useRef(null), products: useRef(null), more: useRef(null) }
  const burger = useRef(null)
  const mobilePanel = useRef(null)
  const closeTimer = useRef(0)
  const hoverOpenedAt = useRef(0)
  // Hover and click handlers can run before React re-renders, so the open menu is mirrored in a ref.
  const menuOpen = useRef(null)
  const setMenuOpen = (v) => {
    menuOpen.current = v
    setMenu(v)
  }

  useEffect(() => {
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setScrolled(window.scrollY > 16))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(null)
    setMobile(false)
  }, [path])

  // Desktop menus: Escape closes and returns focus to the menu's button; a click outside closes.
  useEffect(() => {
    if (!menu) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(null)
        menuButtons[menu].current?.focus()
      }
    }
    const onDown = (e) => {
      if (!menuItems[menu].current?.contains(e.target)) setMenuOpen(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [menu])

  // Mobile panel: locks page scroll, moves focus in, Escape closes and returns focus to the button.
  useEffect(() => {
    if (!mobile) return undefined
    document.body.classList.add('no-scroll')
    mobilePanel.current?.querySelector('a, button')?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMobile(false)
        burger.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.classList.remove('no-scroll')
      document.removeEventListener('keydown', onKey)
    }
  }, [mobile])

  const openMenu = (id) => {
    clearTimeout(closeTimer.current)
    if (menuOpen.current !== id) hoverOpenedAt.current = Date.now()
    setMenuOpen(id)
  }
  // Hover (or a tap, which also fires mouseenter) has just opened the menu: the click that
  // follows keeps it open instead of toggling it shut again.
  const toggleMenu = (id) => {
    if (menuOpen.current === id && Date.now() - hoverOpenedAt.current < 600) return
    setMenuOpen(menuOpen.current === id ? null : id)
  }
  // A short delay lets the pointer cross the gap to the panel without closing it.
  const closeMenuSoon = () => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setMenuOpen(null), 180)
  }
  /** The button and hover area of one desktop menu. */
  const menuProps = (id) => ({
    item: { ref: menuItems[id], className: 'has-mega', onMouseEnter: () => openMenu(id), onMouseLeave: closeMenuSoon },
    button: { ref: menuButtons[id], type: 'button', className: 'nav-link', 'aria-expanded': menu === id, 'aria-controls': `mega-${id}`, onClick: () => toggleMenu(id) },
    panel: { id: `mega-${id}`, 'data-open': menu === id, inert: menu !== id },
  })
  const services = menuProps('services')
  const products = menuProps('products')
  const more = menuProps('more')
  const inServices = path.startsWith('/services/') || path.startsWith('/oracle-otm/')
  const inProducts = path.startsWith('/gohubx/') || path.startsWith('/products/')
  const inMore = MORE_LINKS.some((n) => path.startsWith(n.to))

  return (
    // Over a page's photo hero the header is transparent; once the page scrolls, or a menu opens, it turns white.
    <header className={`site-header${scrolled ? ' scrolled' : ''}${mobile ? ' menu-open' : ''}${menu ? ' menu-shown' : ''}`}>
      <div className="header-inner wrap">
        <Link to="/" className="brand" aria-label="GoTatva home">
          <img className="brand-on-dark" src={at(LOGO.onDark)} alt="GoTatva" width={LOGO.width} height={LOGO.height} />
          <img className="brand-on-light" src={at(LOGO.onLight)} alt="" width={LOGO.width} height={LOGO.height} />
        </Link>

        <nav className="nav-desktop" aria-label="Main">
          <ul>
            <li {...services.item}>
              <button {...services.button} aria-current={inServices ? 'page' : undefined}>
                Services <Icon name="chevron-down" size={16} className="chev" />
              </button>
              <div {...services.panel} className="mega mega-services">
                <ul className="mega-grid">
                  {SERVICES.map((s) => (
                    <li key={s.id}>
                      <Link to={s.href} className="mega-item mega-item-text">
                        <span>
                          <strong>{s.name}</strong>
                          <span>{s.short}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="mega-aside">
                  <p>{inWords(SERVICES.length)} services from one team, and managed services that keep your systems secure, monitored and supported after go-live.</p>
                  <ul className="mega-links">
                    <li><Link to="/services/">All services</Link></li>
                    <li><Link to="/why-gotatva/">Why GoTatva</Link></li>
                    <li><Link to="/industries/">Industries we work with</Link></li>
                  </ul>
                </div>
              </div>
            </li>
            <li {...products.item}>
              <button {...products.button} aria-current={inProducts ? 'page' : undefined}>
                Products <Icon name="chevron-down" size={16} className="chev" />
              </button>
              <div {...products.panel} className="mega">
                <ul className="mega-grid">
                  {FAMILIES.map((f) => (
                    <li key={f.id}>
                      <Link to={`/products/#${f.id}`} className="mega-item">
                        <span className="mega-icon"><Icon name={f.icon} /></span>
                        <span>
                          <strong>{f.name} <em>{productsIn(f.id).length}</em></strong>
                          <span>{f.promise}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="mega-aside">
                  <img src={at('/brand/gohubx-on-light.webp')} alt="GoHubX" width="183" height="32" loading="lazy" />
                  <p>Connect. Orchestrate. Automate. {PRODUCTS.length} products on one integration platform.</p>
                  <ul className="mega-links">
                    <li><Link to="/gohubx/">The platform</Link></li>
                    <li><Link to="/products/">All {PRODUCTS.length} products</Link></li>
                    <li><Link to="/resources/">Brochures and documentation</Link></li>
                  </ul>
                </div>
              </div>
            </li>
            {NAV_AFTER.map((n) => (
              <li key={n.to}>
                <NavLink to={n.to}>{n.label}</NavLink>
              </li>
            ))}
            <li {...more.item}>
              <button {...more.button} aria-current={inMore ? 'page' : undefined}>
                More <Icon name="chevron-down" size={16} className="chev" />
              </button>
              <div {...more.panel} className="mega mega-quick">
                <ul>
                  {MORE_LINKS.map((n) => (
                    <li key={n.to}><Link to={n.to}>{n.label}</Link></li>
                  ))}
                </ul>
              </div>
            </li>
          </ul>
        </nav>

        <div className="header-actions">
          <a href={COMPANY.booking} className="btn btn-gold btn-sm">Book a demo</a>
          <button
            ref={burger}
            type="button"
            className="burger"
            aria-expanded={mobile}
            aria-controls="mobile-nav"
            aria-label={mobile ? 'Close menu' : 'Open menu'}
            onClick={() => setMobile((v) => !v)}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>

      <div id="mobile-nav" ref={mobilePanel} className="mobile-nav" data-open={mobile} inert={!mobile}>
        <nav aria-label="Mobile">
          <ul className="mobile-list">
            <li>
              <button type="button" className="nav-link" aria-expanded={mobileSub === 'services'} aria-controls="mobile-services" onClick={() => setMobileSub((v) => (v === 'services' ? null : 'services'))}>
                Services <Icon name="chevron-down" size={18} className="chev" />
              </button>
              <ul id="mobile-services" className="mobile-sub" hidden={mobileSub !== 'services'}>
                <li><Link to="/services/">All services</Link></li>
                {SERVICES.map((s) => (
                  <li key={s.id}><Link to={s.href}>{s.name}</Link></li>
                ))}
              </ul>
            </li>
            <li>
              <button type="button" className="nav-link" aria-expanded={mobileSub === 'products'} aria-controls="mobile-families" onClick={() => setMobileSub((v) => (v === 'products' ? null : 'products'))}>
                Products <Icon name="chevron-down" size={18} className="chev" />
              </button>
              <ul id="mobile-families" className="mobile-sub" hidden={mobileSub !== 'products'}>
                <li><Link to="/gohubx/">The platform</Link></li>
                <li><Link to="/products/">All {PRODUCTS.length} products</Link></li>
                {FAMILIES.map((f) => (
                  <li key={f.id}><Link to={`/products/#${f.id}`}>{f.name}</Link></li>
                ))}
              </ul>
            </li>
            {MOBILE_AFTER.map((n) => (
              <li key={n.to}><NavLink to={n.to}>{n.label}</NavLink></li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
