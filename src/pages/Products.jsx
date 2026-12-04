import { FAMILIES, PRODUCTS } from '../data/site.js'
import { Button, PageHero, Section } from '../components/ui.jsx'
import Portfolio from '../components/Portfolio.jsx'
import Closing from '../components/Closing.jsx'

export default function Products() {
  return (
    <>
      <PageHero
        id="pr-title"
        className="hero-compact"
        crumbs={[['GoHubX', '/gohubx/'], ['Products']]}
        title="Every GoHubX product"
        lead={`${PRODUCTS.length} products in ${FAMILIES.length} families. Each one solves one business problem, sells on its own and runs on the GoHubX platform.`}
        actions={
          <>
            <Button to="/contact/?interest=gohubx">Ask a product specialist</Button>
            <Button to="/resources/" kind="ghost">Brochures</Button>
          </>
        }
      />
      <Section label="All products" className="band-first">
        <h2 className="sr-only">Products</h2>
        <Portfolio />
      </Section>
      <Closing title="Not sure which product fits?" text="Describe the problem in a sentence. We will tell you which product, or which integration, solves it." interest="gohubx" cta="Ask a product specialist" />
    </>
  )
}
