// Privacy notice for gotatva.com. It describes what this site actually does: no cookies, no analytics,
// fonts served from the site itself, and a contact form that either opens the visitor's email app or,
// when VITE_CONTACT_ENDPOINT is set at build time, posts to that service (named here automatically).
// The booking buttons open COMPANY.booking, a page on another service, also named here automatically.
// Update this page before adding analytics, chat or any other third-party script.
import { COMPANY } from '../data/site.js'
import DocPage from '../components/DocPage.jsx'

const ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT || ''
const endpointHost = (() => {
  try {
    return ENDPOINT ? new URL(ENDPOINT).host : ''
  } catch {
    return ''
  }
})()
const mail = <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
const hrMail = <a href={`mailto:${COMPANY.careers}`}>{COMPANY.careers}</a>
const bookingHost = new URL(COMPANY.booking).host

const SECTIONS = [
  {
    id: 'who',
    title: 'Who we are',
    body: (
      <p>This website, gotatva.com, is published by {COMPANY.legal} (“GoTatva”, “we”). This notice explains what personal information the site handles and what we do with it. For any question about it, write to {mail}.</p>
    ),
  },
  {
    id: 'collect',
    title: 'What the site collects on its own',
    body: (
      <>
        <p>Very little. When you browse the site:</p>
        <ul>
          <li>It sets no cookies and stores nothing in your browser.</li>
          <li>It runs no analytics, advertising or tracking scripts.</li>
          <li>Its fonts, images and brochures are served from the site itself, so your browser does not contact other companies to show a page.</li>
        </ul>
        <p>Like any website, the service that hosts it receives standard request information, such as your IP address, browser type, the page requested and the time, and may keep it in server logs to deliver and protect the site.</p>
      </>
    ),
  },
  {
    id: 'contact',
    title: 'When you contact us',
    body: endpointHost ? (
      <>
        <p>The contact form sends your name, work email, company, topic, message and the address of the page you sent it from to {endpointHost}, the service that delivers form messages to us: to {hrMail} when the topic is Careers, otherwise to {mail}. It is not sent anywhere else.</p>
        <p>If you write to us by email instead, we receive what you send.</p>
      </>
    ) : (
      <>
        <p>The contact form does not send anything by itself. When you press the button, it opens your own email app with your message filled in, addressed to {mail}, or to {hrMail} when the topic is Careers. Nothing is sent until you send that email.</p>
        <p>When you email us, we receive your email address, your message and anything else you include.</p>
      </>
    ),
  },
  {
    id: 'booking',
    title: 'When you book a demo or a review',
    body: (
      <p>The Book a demo and Book your review buttons open GoTatva’s booking page on Microsoft Bookings ({bookingHost}), a Microsoft 365 service. The details you enter there, such as your name, email address and any notes, are handled by Microsoft and reach GoTatva’s calendar so that we can hold the meeting. Microsoft’s privacy statement covers that page.</p>
    ),
  },
  {
    id: 'use',
    title: 'How we use it',
    body: (
      <>
        <p>We use what you send us to answer your enquiry, to follow it up, and to keep a record of our correspondence with you.</p>
        <p>We do not sell it, and we do not use it for advertising.</p>
      </>
    ),
  },
  {
    id: 'keep',
    title: 'How long we keep it',
    body: <p>We keep enquiries and correspondence for as long as we need them to answer you and to keep our business records.</p>,
  },
  {
    id: 'choices',
    title: 'Your choices',
    body: <p>You can ask us what personal information we hold about you, ask us to correct it, or ask us to delete it. Write to {mail} and tell us which of these you would like.</p>,
  },
  {
    id: 'products',
    title: 'GoHubX and client projects',
    body: <p>This notice covers the website only. Data handled in GoHubX, or in integrations we build and run for clients, is covered by the agreement with each client.</p>,
  },
  {
    id: 'changes',
    title: 'Changes to this notice',
    body: <p>If the site starts handling personal information in a new way, we will update this notice first and change the date at the top.</p>,
  },
]

export default function Privacy() {
  return <DocPage id="pv-title" title="Privacy notice" lead="What this website collects, and what GoTatva does with the information you send us." sections={SECTIONS} />
}
