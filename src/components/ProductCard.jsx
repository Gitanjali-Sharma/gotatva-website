import { Link } from '../router.jsx'
import { contactHref, familyOf } from '../data/site.js'

/** A product with its one business problem. Products with a brochure link to their page. */
export default function ProductCard({ product, showFamily = false, style, reveal = true }) {
  const family = familyOf(product.family)
  return (
    <article className="pcard" data-reveal={reveal ? '' : undefined} style={style}>
      {showFamily && <p className="pcard-family">{family.name}</p>}
      <h3>
        {product.href ? <Link to={product.href} className="stretch">{product.name}</Link> : product.name}
      </h3>
      <p>{product.line}</p>
      {product.detail && <p className="pcard-detail">{product.detail}</p>}
      <div className="pcard-foot">
        {product.href ? (
          <span className="arrow-link" aria-hidden="true">See {product.name}</span>
        ) : (
          <Link to={contactHref('gohubx', product.name)} className="arrow-link">Ask about {product.name}</Link>
        )}
      </div>
    </article>
  )
}
