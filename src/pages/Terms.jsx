// Terms of use for gotatva.com. Product subscriptions and consulting work are governed by separate
// agreements; this page covers the website only. Have it reviewed before launch (see README).
import { COMPANY, MIDDLEWARE } from '../data/site.js'
import DocPage from '../components/DocPage.jsx'

const mail = <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
// Third-party products the site names: the platforms we work on, plus the systems named on product pages.
const THIRD_PARTY = [...MIDDLEWARE.filter((m) => !/EDI|REST/.test(m.name)).map((m) => m.name), 'SAP TM', 'Blue Yonder', 'UPS', 'FedEx', 'DHL Express']

const SECTIONS = [
  {
    id: 'about',
    title: 'About these terms',
    body: <p>These terms apply to your use of gotatva.com, published by {COMPANY.legal} (“GoTatva”, “we”). By using the site you accept them. If you do not accept them, please do not use the site.</p>,
  },
  {
    id: 'information',
    title: 'Information on this site',
    body: (
      <>
        <p>The site describes GoTatva’s services and the GoHubX products for general information. Product screens on the site are drawn with sample data. They show how a product works, not the results of a real customer.</p>
        <p>Nothing on the site is an offer or a contract. Subscriptions to GoHubX products and consulting work are provided under a separate written agreement, and that agreement governs them.</p>
      </>
    ),
  },
  {
    id: 'names',
    title: 'Names and trademarks',
    body: (
      <>
        <p>GoTatva, GoHubX, GoLogix and the names of the GoHubX products are names used by {COMPANY.legal}.</p>
        <p>The site also names products of other companies, such as {THIRD_PARTY.slice(0, -1).join(', ')} and {THIRD_PARTY[THIRD_PARTY.length - 1]}. These names belong to their owners. We name them to say which systems we work with; naming them does not mean their owners endorse GoTatva.</p>
      </>
    ),
  },
  {
    id: 'content',
    title: 'Using the content',
    body: <p>You may view, download and share the pages and brochures on this site to learn about GoTatva and to evaluate our services and products. Any other use, such as republishing them or using them in your own materials, needs our written permission. Write to {mail}.</p>,
  },
  {
    id: 'links',
    title: 'Links to other sites',
    body: <p>Where the site links to another website, such as our LinkedIn page or the GoHubX documentation, that site has its own terms and privacy notice. We are not responsible for the content of websites we do not run.</p>,
  },
  {
    id: 'liability',
    title: 'No guarantee',
    body: <p>We keep the site accurate and up to date, but it is provided as it is, without any guarantee that it is complete, error-free or always available. To the extent the law allows, GoTatva is not liable for any loss that comes from using the site or relying on its content.</p>,
  },
  {
    id: 'changes',
    title: 'Changes and contact',
    body: <p>We may update these terms. The date at the top shows when they last changed. For any question about them, write to {mail}.</p>,
  },
]

export default function Terms() {
  return <DocPage id="tm-title" title="Terms of use" lead="The terms for using gotatva.com and the brochures on it." sections={SECTIONS} />
}
