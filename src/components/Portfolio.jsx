// The whole GoHubX portfolio, filterable by family and searchable. The family in the URL hash
// (/products/#otm) opens that family, so menu and footer links land on the right products.
import { useEffect, useId, useMemo, useState } from 'react'
import { FAMILIES, PRODUCTS, productsIn } from '../data/site.js'
import { useRouter } from '../router.jsx'
import ProductCard from './ProductCard.jsx'
import { Icon } from './ui.jsx'

export default function Portfolio() {
  const { hash } = useRouter()
  const [family, setFamily] = useState('all')
  const [query, setQuery] = useState('')
  const searchId = useId()

  useEffect(() => {
    const id = hash.slice(1)
    if (FAMILIES.some((f) => f.id === id)) setFamily(id)
  }, [hash])

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return PRODUCTS.filter((p) => (family === 'all' || p.family === family) && (!q || `${p.name} ${p.line} ${p.detail || ''}`.toLowerCase().includes(q)))
  }, [family, query])

  const current = FAMILIES.find((f) => f.id === family)

  return (
    <div className="portfolio">
      {FAMILIES.map((f) => <span key={f.id} id={f.id} className="anchor" aria-hidden="true" />)}
      <div className="pf-controls">
        <div className="pf-filters" role="group" aria-label="Product family">
          <button type="button" aria-pressed={family === 'all'} onClick={() => setFamily('all')}>
            All <em>{PRODUCTS.length}</em>
          </button>
          {FAMILIES.map((f) => (
            <button key={f.id} type="button" aria-pressed={family === f.id} onClick={() => setFamily(f.id)}>
              {f.name} <em>{productsIn(f.id).length}</em>
            </button>
          ))}
        </div>
        <div className="pf-search">
          <label htmlFor={searchId} className="sr-only">Search products</label>
          <Icon name="search" size={18} />
          <input id={searchId} type="search" placeholder="Search products" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>
      <p className="pf-status" aria-live="polite">
        {current ? <><strong>{current.name}.</strong> {current.promise}. </> : null}
        Showing {shown.length} of {PRODUCTS.length} products{query ? ` for “${query}”` : ''}.
      </p>
      {shown.length ? (
        <div className="pgrid pgrid-anim" key={family + query}>
          {shown.map((p, i) => <ProductCard key={p.id} product={p} showFamily={family === 'all'} style={{ '--i': i % 6 }} reveal={false} />)}
        </div>
      ) : (
        <div className="pf-empty">
          <p>No product matches “{query}”.</p>
          <button type="button" className="btn btn-ink btn-sm" onClick={() => { setQuery(''); setFamily('all') }}>Show all products</button>
        </div>
      )}
    </div>
  )
}
