// Accessibility statement. Every claim here is checked by the site's QA run (axe on every page at five
// widths, keyboard, reduced motion, no JavaScript). Re-run it after changes, and update the date.
import { COMPANY } from '../data/site.js'
import DocPage from '../components/DocPage.jsx'

const mail = <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>

const SECTIONS = [
  {
    id: 'aim',
    title: 'Our aim',
    body: <p>We want everyone to be able to read and use gotatva.com, whatever device they use and however they use it. We design and test the site against the Web Content Accessibility Guidelines (WCAG) 2.1, level AA.</p>,
  },
  {
    id: 'checked',
    title: 'What we check',
    body: (
      <ul>
        <li>Every page is checked with automated accessibility tests at five screen widths, from a small phone to a wide desktop.</li>
        <li>Menus, filters, questions and the contact form work with a keyboard alone, with a visible focus outline and a link to skip to the content.</li>
        <li>Text and controls meet the WCAG AA contrast ratios.</li>
        <li>Pages have one main heading and a logical heading order, and form fields have labels and clear error messages.</li>
        <li>Product screens are built from text, not pictures, so screen readers can read them. They are labelled as sample data.</li>
        <li>If you turn on “reduce motion” in your system settings, the site stops its animations and shows every page in its finished state.</li>
        <li>Every page shows all of its content, and every link works, without JavaScript.</li>
      </ul>
    ),
  },
  {
    id: 'limits',
    title: 'Known limitations',
    body: (
      <ul>
        <li>We have not yet checked the brochure PDFs to the same standard as the web pages. Each product page carries the main content of its brochure as a web page. If you need a brochure in another format, write to us.</li>
        <li>Sites we link to, such as LinkedIn and the GoHubX documentation, are outside this statement.</li>
      </ul>
    ),
  },
  {
    id: 'feedback',
    title: 'Tell us about a problem',
    body: <p>If something on the site is hard to use, or you need content in another format, write to {mail}. Tell us the page and what happened, and we will work on a fix.</p>,
  },
]

export default function Accessibility() {
  return <DocPage id="ac-title" title="Accessibility statement" lead="How we make gotatva.com usable for everyone, and how to tell us when something does not work for you." sections={SECTIONS} />
}
