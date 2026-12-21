# GoTatva website

The corporate website for GoTatva: six services, the Oracle OTM practice, the GoHubX platform with
a page for every product that has a brochure, the team, open positions, partner and customer logos,
and a blog. Posts, team members, open positions, logos and photos are managed in the website
dashboard at `/admin/`.

## Pages

| Address | Page |
| --- | --- |
| `/` | Home |
| `/services/` | All six services, managed services and the Oracle partnership |
| `/services/integration/` | Business integration: EDI, APIs and middleware |
| `/services/oracle-fusion/` | Oracle Fusion consulting: applications, Oracle services, partnership |
| `/services/software-development/` | Software development and the technologies used |
| `/services/webedi-tracking/` | WebEDI and shipment tracking, with the related GoHubX products |
| `/services/staff-augmentation/` | Staff augmentation and the skills provided |
| `/oracle-otm/` | Oracle OTM practice and the EDI tender cycle |
| `/industries/` | Who we work with: six business types, the services and products for each |
| `/gohubx/` | The GoHubX platform: layers, the five product families, how it is run, GoHubX at a glance, modules |
| `/products/` | Every product, filterable by family and searchable (`/products/#otm` opens a family) |
| `/products/<id>/` | One page per product with a brochure |
| `/resources/` | All brochures with file sizes, the GoHubX documentation and support |
| `/why-gotatva/` | Why GoTatva: the reasons to choose GoTatva, each linked to the page that backs it up, then the numbers, leadership, services and products, how we work, partners |
| `/company/` | About GoTatva: numbers, mission and values, leadership, services, partners and customers, company details |
| `/company/team/` | Meet the team: a card per leader (round photo, name, role, the first paragraph of the bio), what the team brings, then the team members marked to show |
| `/company/partners/` | Partners and customers: the logos in two rows that scroll in opposite directions, a scrolling strip of partner photos, and the Oracle partnership |
| `/company/team/<slug>/` | One profile per team member. `<slug>` is the file name in `content/team/` |
| `/careers/` | Open positions, the work of each team and how to apply |
| `/contact/` | Contact form (`?interest=integration`, `otm`, `oracle`, `software`, `staffing`, `gohubx`, `careers` or `other`; `&role=<title>` picks an open position) |
| `/privacy/` | Privacy notice |
| `/terms/` | Terms of use |
| `/accessibility/` | Accessibility statement |
| `/sitemap/` | Every page, for people (search engines use `sitemap.xml`) |
| `/blog/` | The newest post with its picture, then earlier posts by date |
| `/blog/<slug>/` | One page per post. `<slug>` is the post's file name in `content/blog/` |
| `/blog/rss.xml` | RSS feed of the latest 50 posts |
| `/admin/` | The website dashboard: blog posts, open positions, team, partner logos and photos (not linked from the site, kept out of search) |

The header has a **Services** menu (the six services, each with one line on what it covers) and a
**Products** menu (the GoHubX platform and the five product families), then Why GoTatva, Industries,
Company and Blog, and a gold **Book a demo** button. On phones the menu button opens the same two lists. A service's one-line summary
is its `short` field in `src/data/company.js`.

The blog link in the header, the footer and the "From the blog" band on the home page appear once
the first post is published. Until then `/blog/` says there are no posts yet and stays out of search
results and the sitemap.

It is built with React and Vite and **prerendered to plain HTML**, one file per page. You can host
the `dist/` folder on any static host. No Node.js server, database or URL rewrite rules are needed.

## Run it

Needs Node.js 22 or newer.

```bash
npm install
npm run dev        # http://localhost:5173 while you edit
npm run build      # writes the finished site to dist/
npm run preview    # serves dist/ at http://localhost:4173 to check the build
npm test           # tests for the content checks and the dashboard's file writing
```

`npm run build` runs four steps:

1. Vite builds the browser bundle into `dist/`.
2. Vite builds the website dashboard into `dist/admin/` (`admin/vite.config.mjs`).
3. Vite builds a server bundle into `dist-ssr/`.
4. `scripts/prerender.mjs` renders every route into `dist/<path>/index.html`, writes the blog's
   RSS feed, smaller WebP copies of blog pictures and team photos and trimmed partner logos
   (`dist/_img/`), checks that every internal link, picture and download exists, writes
   `404.html`, `sitemap.xml` and `robots.txt`, and deletes `dist-ssr/`.

Every blog post is checked while it is read; drafts are skipped. A post with a missing field, a bad date, a picture
that is not on the site or a picture without a description stops the build with the file name and
what to fix, for example `my-post.md: "summary" is required`. The live site stays on its previous
version until the post is fixed.

## Host it

Upload the contents of `dist/`. Every host below serves `dist/404.html` for unknown addresses.

| Host | Settings |
| --- | --- |
| Netlify | Build command `npm run build`, publish directory `dist` |
| Cloudflare Pages | Build command `npm run build`, output directory `dist` |
| Vercel | Framework preset "Other", build `npm run build`, output `dist` |
| GitHub Pages | `.github/workflows/deploy-pages.yml` builds and publishes on every push to `main`; see below |
| AWS S3 + CloudFront | Upload `dist/`, set the index document to `index.html` and the error document to `404.html` |
| Any web server (nginx, Apache, IIS) | Serve `dist/` as the web root, with `index.html` as the directory index |

Do **not** turn on a "single-page app" rewrite (every path to `index.html`). Each page already has its
own file. If a host does it anyway, the site still works, because it then renders the right page in
the browser.

### GitHub Pages

1. In the repository's **Settings > Pages > Build and deployment**, set **Source** to
   **GitHub Actions**. With "Deploy from a branch", GitHub publishes the repository's files as they
   are, which replaces the built site a few seconds after each deploy. The workflow checks this
   setting first and stops with this instruction if it is wrong.
2. Push to `main`, or run the workflow from the Actions tab. It runs `npm test`, builds the site and
   the dashboard, and publishes `dist/`.
3. The workflow reads the address from the Pages settings and builds for it: without a custom
   domain that is `https://<owner>.github.io/<repository>/`, and the site works in that folder.
   Once a custom domain is set under Settings > Pages, the next deploy builds for the domain.
4. The dashboard is at `<address>/admin/`. The workflow sets `CMS_GITHUB_REPO` to this repository
   and `CMS_GITHUB_BRANCH` to `main`.

### Served from a folder

When `SITE_URL` ends in a folder (`https://<owner>.github.io/<repository>`), the site is built to be
served from that folder: every link, picture, download and the dashboard use addresses that start
with it. The code and the content files still write paths from the site's root (`/company/`,
`/uploads/team/a.jpg`); `at()` and the helpers in `src/base.js` add the folder in the browser, and the
build stops with "outside the folder" if a page has an address without it.

## Settings

Set these when you run `npm run build` (the `CMS_` ones can also go in a `.env` file):

| Variable | What it does | Default |
| --- | --- | --- |
| `SITE_URL` | The public address. Used in canonical links, the sitemap, `robots.txt` and link previews (Open Graph). It may end in a folder (see "Served from a folder"). The GitHub Pages workflow sets it from the Pages settings. | `https://gotatva.com` |
| `VITE_CONTACT_ENDPOINT` | A URL that accepts the contact form as a JSON `POST`. Without it, the form opens the visitor's email app with the message filled in, addressed to the sales email, or to the HR email (`COMPANY.careers` in `src/data/site.js`) when the topic is Careers. | not set |
| `CMS_GITHUB_REPO` | The GitHub repository that holds this site, as `owner/name`. The website dashboard saves there. When it is not set, the repository is taken from `GITHUB_REPOSITORY` (GitHub Actions) or from this folder's git remote `origin` when that is on GitHub. With none of these, `/admin/` shows what to set and the rest of the site builds as normal. | found as described |
| `CMS_GITHUB_BRANCH` | The branch the host builds the site from. | the repository's default branch |
| `CMS_AUTH_URL` | The address of a GitHub sign-in service, for a "Sign in with GitHub" button on the dashboard. See "Signing in to the dashboard". | not set: sign in with a token |
| `GOOGLE_SITE_VERIFICATION` | The code Google Search Console gives you for the "HTML tag" method (the `content` value only). Added to the home page. | not set |
| `BING_SITE_VERIFICATION` | The code Bing Webmaster Tools gives you for the "meta tag" method (the `content` value only). Added to the home page. | not set |

```bash
SITE_URL=https://www.gotatva.com VITE_CONTACT_ENDPOINT=https://forms.example.com/gotatva npm run build
```

A verification code that is not a plain code (for example a whole `<meta>` tag pasted in) stops the
build and says which variable to fix.

The contact form sends `{ name, email, company, topic, to, message, page }`. `to` is the address the
message is for: the HR email when the topic is Careers, the sales email for every other topic. The
endpoint should deliver the message to `to`. It must return
a 2xx status for the form to show "Thank you". Any form service or your own API works. It must allow
cross-origin requests from the site's domain.

## Where the content comes from

| Content | Source |
| --- | --- |
| Company copy, middleware list, Oracle OTM practice | `src/data/site.js`, taken from GoTatva's capability statement and OTM brochure covers |
| The six services, managed services, Oracle applications and services, technologies, staffing skills, numbers, mission and values, locations, phone | `src/data/company.js`, taken from gotatva.com in December 2026 and rewritten in this site's style |
| Team members (name, role, photo, bio) | `content/team/*.md`, taken from the gotatva.com "People" page. Edited in the dashboard |
| Open positions | `content/jobs/*.md`, taken from the gotatva.com careers page. Edited in the dashboard |
| Partner and customer logos | `content/partners.yml` and `public/uploads/partners/`, taken from the logo strip on gotatva.com. Edited in the dashboard |
| Legal name, support email, LinkedIn page, documentation address | `COMPANY` in `src/data/site.js`, taken from GT-GoHubX `documentation/brand.ts` |
| Booking link behind every "Book a demo" and "Book your review" button (header, closing band, footer, review section) | `COMPANY.booking` in `src/data/site.js`, GoTatva's Microsoft Bookings page from the GoTatva customer email of December 2026 |
| Family taglines and summaries | `FAMILIES` in `src/data/site.js`, from the GoHubX Products Overview and the GoTatva customer email of December 2026 |
| Operating principle (home statement), "Run as infrastructure, not just hosted", Results as a Service, "GoHubX at a glance", the vendor questions and the Operational Readiness Review | `OPERATING_PRINCIPLE`, `OPERATIONS`, `GOHUBX_AT_A_GLANCE` and `READINESS_REVIEW` in `src/data/company.js`, from the same two December 2026 sources |
| Industries | `SEGMENTS` in `src/data/site.js`; each product shows its brochure's own "Who it is for" line |
| Careers | `TEAMS` in `src/data/site.js`, built from the practices, middleware and platform lists |
| Product names, lines, families | `src/data/brochures.json` → `catalogue`, generated from GT-GoHubX `src/config/productCatalogue.js` |
| Product pages (headline, intro, features, steps, facts, audience, sample screen) | `src/data/brochures.json` → `products`, generated from GT-GoHubX `scripts/brochures/content.mjs` |
| Brochure PDFs | `public/downloads/brochures/`. The product brochures and the GoHubX platform and GoBeyond-OTM overviews (`MORE_DOWNLOADS`) are copied from the GT-GoHubX brochure build. The three overviews in `DOWNLOADS` in `src/data/site.js` (GoHubX product portfolio, GoTatva capability statement, Oracle OTM and logistics integration) are finished PDFs supplied by GoTatva, December 2026 editions |
| Logos and icons | `public/brand/`: the GoTatva logo with the line "Integration, Technology, Consulting" (December 2026, from the logo GoTatva supplied, white background removed; the dark version draws the navy parts in white), and the GoHubX logo. `public/*.png` icons made from GT-GoHubX `public/logo-gotatva.png`. The logo's file names and pixel size are `LOGO` in `src/data/company.js`; `npm test` checks the size matches the files |

Counts on the site (products per family, products, families, the vendor questions, open roles,
locations) are worked out from these lists, never typed by hand, so they cannot drift apart. The
numbers on the home page's numbers card and in "GoTatva in numbers" are "GoTatva experience and
capabilities at a glance" from the GoHubX Products Overview (December 2026): 30+ business
solutions, 200+ prebuilt carrier connectors, 100+ prebuilt telematics providers, 120+ integration
projects (50+ on Oracle OTM) and ISO and SOC 2 readiness. The figures live in `SOLUTIONS`,
`CONNECTORS` and `PROJECTS` in `src/data/company.js`, so the home page and "GoHubX at a glance"
always agree; the list of figures with their labels is `IMPACT` in `src/data/site.js`.

When products or brochures change in GT-GoHubX, regenerate `src/data/brochures.json` from those two
files, copy the new PDFs into `public/downloads/brochures/`, and rebuild. To add a product, put its
id in `ORDER` in `src/data/site.js`, under its family. It gets its own page at `/products/<id>/` when
it has an entry in `products` and a PDF named `<id>.pdf`; without one, it appears in the portfolio
with an "Ask about" link to the contact form.

The three overview brochures in `DOWNLOADS` are not built in GT-GoHubX. For a new edition, replace
`gohubx-product-portfolio.pdf`, `gotatva-capability-statement.pdf` or `gotatva-oracle-otm-solutions.pdf`
under the same name, and change the title or note in `DOWNLOADS` if the brochure's subject changed.
Pages that link one of them (the Oracle OTM page, the GoHubX page) find it by its `id`.

The build checks every internal link and download on every page, and stops with a list if any
file is missing.

### Icons

Icons are from [Lucide](https://lucide.dev). Only the icons the site uses are bundled. If you add an
icon name in the data or a page, add it to the list in `scripts/gen-icons.mjs` and run:

```bash
node scripts/gen-icons.mjs
```

An unknown icon name stops the page from rendering, so a typo shows up at build time.

## Blog posts

Each post is a Markdown file in `content/blog/`, with its details at the top. The dashboard writes
these files; this is what it writes:

```markdown
---
title: How an EDI 204 tender reaches Oracle OTM
summary: One or two sentences, shown under the title, in search results and in link previews.
date: 2026-12-03
updated: 2026-12-10               # optional; only after a meaningful change
author: Name of the writer        # optional; without it the post is by GoTatva
topic: EDI                        # optional; the dashboard offers the site's topics
cover: /uploads/blog/tender.jpg   # optional
cover_alt: What the picture shows # required when there is a cover
draft: true                       # optional; a draft stays off the site, the feed and the sitemap
---

The post, in Markdown. Use ## and ### for sections.
```

## Website dashboard

The dashboard at `/admin/` manages the site's content: blog posts, open positions, team members,
and partner logos and photos. It is part of this project
(`admin/`): a page that runs in the browser and saves straight to the site's GitHub repository
through GitHub's API. Every save is a commit; the host sees it and rebuilds the site. There is no
server or database to run.

| Section | What it does |
| --- | --- |
| Overview | What needs attention (drafts, placeholder photos, people without a photo, files the build cannot read), buttons to start something, the latest changes, and whether the last build finished |
| Blog posts | Write a post with a live preview in the site's own styles. Save it as a draft, publish it, move it back to drafts or delete it. A cover picture, and pictures inside the text, each with a description |
| Open positions | Add, edit, hide or delete a position, with a live preview of its card on the careers page |
| Team | Add, edit, hide or delete a person: role, section (leadership or team), order, photo, areas of expertise, LinkedIn profile and bio |
| Partners | Add, edit, reorder, hide or remove partner and customer logos and the photos on the partners page, saved together |

### Set it up

1. Put this project in a **private GitHub repository**.
2. Connect the repository to your host (see "Host it"): build command `npm run build`, output
   folder `dist`.
3. In the host's build settings, set `CMS_GITHUB_REPO` to the repository, for example
   `gotatva/website`, and `SITE_URL` to the public address. Set `CMS_GITHUB_BRANCH` only if the
   site is built from a branch other than the repository's default branch. On GitHub Pages the
   workflow does this for you (see "GitHub Pages").
4. Rebuild, open `https://<your site>/admin/` and sign in (next section).

To use it on your computer, run `npm run dev` in a clone of the repository and open
`http://localhost:5173/admin/`. The dashboard saves to the repository the clone came from (the
terminal says which), on its default branch unless `CMS_GITHUB_BRANCH` is set. It edits the real
repository.

### Signing in to the dashboard

Everyone who uses the dashboard needs a GitHub account with write access to the repository.

**With a token** (works on any host, nothing to set up). The sign-in screen has a link that opens
GitHub's "new fine-grained token" page with these permissions filled in. Under "Resource owner",
choose the account or organization that owns the repository, select only this repository, and
create the token:

| Permission | Access | Why |
| --- | --- | --- |
| Contents | Read and write | Read and save the content files and pictures |
| Commit statuses | Read (optional) | Show whether the last site build finished |

Paste the token on the sign-in screen. It stays in that browser tab and is forgotten when the tab
closes, unless "Keep me signed in on this computer" is ticked; "Sign out" forgets it. The link
suggests a 90-day expiry; create a new token then. If the repository belongs to an organization
that requires approval for fine-grained tokens, an owner approves it under the organization's
Settings > Personal access tokens.

**With a "Sign in with GitHub" button.** Set `CMS_AUTH_URL` to a GitHub sign-in service that uses
the sign-in exchange of Decap CMS and Sveltia CMS, and rebuild. The button opens
`<CMS_AUTH_URL>/auth?provider=github`. Two such services:

- On Netlify: set `CMS_AUTH_URL` to `https://api.netlify.com`, create a GitHub OAuth app with the
  callback URL `https://api.netlify.com/auth/done`, and add its client ID and secret in Netlify
  under Access & security > OAuth.
- On any host: deploy the [Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth)
  (a free Cloudflare Worker) with a GitHub OAuth app, following its README, and set `CMS_AUTH_URL`
  to the worker's address.

This sign-in asks GitHub for the `repo` scope, which reaches every repository the person can write
to; a fine-grained token reaches only this one. Neither service was tried with this dashboard while
it was built.

### Saving and publishing

- **Blog posts start as drafts.** "Save draft" stores the post in the repository marked
  `draft: true`; it is not on the site, in the feed or in the sitemap. "Publish" removes the mark:
  the post is live after the next build. "Move to drafts" takes a published post off the site.
- **Positions, team members and partners are live after the next build** once saved. A position or
  person can be hidden instead of deleted.
- **Each save is one commit**, with a message such as `Website: update open position
  "sap-abap-developer"`, so the repository's history shows who changed what, and a change can be
  undone on GitHub by reverting its commit.
- **Pictures** are uploaded with the save, into `public/uploads/`. Photos wider than 2400 pixels or
  over 5 MB are made smaller in the browser first; logos are kept exactly as they are. A picture
  that nothing uses after a save (a replaced photo, a deleted post's cover) is removed in the same
  commit. Pictures the site's code uses directly are never removed.
- **Delete** lists the pictures that go with the item, which are removed in the same commit.
- **When two people edit the same file**, the second save stops with "Someone else changed ... while
  you were editing" and nothing is overwritten; reload and make the change again. Saves to
  different files never clash.
- **Checks**: the dashboard checks what the build checks (required fields, picture types and sizes,
  descriptions) and marks the fields to fix. The build stays the
  final check.

The dashboard reloads what it shows when you come back to its tab (at most every 30 seconds).

### Working on the dashboard

`admin/` holds it: `index.html`; `src/` with `App.jsx`, one file per section in `views/`,
`lib/content.js` (reads, checks and writes the content files) and `lib/github.js` (talks to
GitHub); `settings.mjs` (the `CMS_*` settings) and `vite.config.mjs`. `npm test` runs
`admin/content.test.mjs`, which passes every content file through the dashboard's reading and
writing and checks the result with the build's own parsers. When a rule changes in
`scripts/blog-content.mjs` or `scripts/company-content.mjs`, change the matching check in
`admin/src/lib/content.js`.

## Team, open positions and logos

These are content files too, edited in the dashboard's Team, Open positions and Partners sections.
A saved change is live after the next build; there is no draft stage for them.

**Team** (`content/team/<slug>.md`, one file per person; the file name becomes the page address):

```markdown
---
name: Deepak Joshi
role: Founder and Chief Executive Officer
group: leadership                          # leadership or team
order: 1                                   # position on the page, lowest first
show: true                                 # false keeps the person off the site
photo: /uploads/team/deepak-joshi.jpg      # optional; without it the initials are shown
linkedin: https://www.linkedin.com/in/name/ # optional
expertise:                                 # optional; up to 4 short areas, up to 40 characters each
  - Oracle OTM
  - Enterprise integration
---

The bio, in Markdown. The first sentence is the page's description in search results.
```

People marked `show: true` appear on `/company/team/` and get a profile page; the leadership also
appears on `/company/`. The "Meet the team" links in the header, footer and site map appear once at
least one person is shown. Photos: JPG or PNG, portrait (4:5), at least 800 pixels wide, with the
face in the upper half: the team page shows them in a circle, the other pages in a 4:5 frame. The
build makes WebP copies at several sizes. Until a photo is uploaded, a neutral silhouette stands in
for it; uploading a photo in the dashboard replaces it, with nothing else to change. The team page
cards show the first paragraph of the bio, so keep that paragraph to two or three sentences.
`expertise` appears as tags under the leadership cards on the company and Why GoTatva pages and on
the person's profile. Take it from the bio, so it never claims more than the bio does.

**Open positions** (`content/jobs/<slug>.md`): `title`, `location`, `order`, `show`, and the
requirements as a Markdown list in the body (optional). Each position appears on `/careers/` with an
"Apply" link that opens the contact form on that role. The number of open roles on the team and careers pages is counted from these files.

**Partner and customer logos** (`content/partners.yml`, one list): each entry has `name`, `logo`
(PNG, JPG or WebP uploaded to `public/uploads/partners/`), `show`, and an optional `website`
(https), which makes the logo a link. Logos appear in the order listed, on the home page,
`/company/`, `/why-gotatva/` and `/company/partners/`. The build trims the empty margins from each logo and draws them at about the same
area, so square marks and wide wordmarks look balanced; a logo with a lot of empty space or a
coloured background still needs a cleaner file.

**Partner photos** (`photos` in `content/partners.yml`, Photos in the dashboard's Partners section): each entry
has `image` (landscape PNG, JPG or WebP, at least 840 pixels wide, uploaded to
`public/uploads/partners/photos/`), `alt` (what the photo shows, for people who cannot see it),
`show`, and an optional `caption` shown under the photo. They scroll across the partners page in
the order listed. Photos are cropped to 3:2, so keep people away from the edges. **The six photos
there now are placeholders**: replace each one with a real photo, or set `show: false`, before
launch. With no photos shown, the strip is left out of the page.

The logos (on the home, Why GoTatva, Company and partners pages) and the partner photos are in
sliders that move slowly to the side on their own and loop without a seam. A slider stops while the
pointer is over it or a link inside has focus. Visitors who set "reduce motion" get the same slider
without the automatic movement: they move it by swiping, scrolling or pressing the arrow buttons
above it, and see each logo once.

The build stops with the file and field named when something is missing or wrong: a required field,
a group other than leadership or team, a photo or logo that is not uploaded to the site, a website
that is not https, a logo listed twice, a partner photo that is too small, portrait or has no
description. `npm test` checks these rules and the current content.

## Before launch: review the policy pages

The privacy notice, terms of use and accessibility statement are written from what this site
actually does, but they are not legal advice. Have them approved before launch:

- **Privacy notice** (`src/pages/Privacy.jsx`): states that the site sets no cookies, runs no
  analytics and loads nothing from other companies. All of that is true of this build. If you add
  analytics, a chat widget or any other third-party script, update the notice first. When
  `VITE_CONTACT_ENDPOINT` is set, the notice names that service's host automatically. Check the
  sections on keeping records and on your choices against your own policy.
- **Terms of use** (`src/pages/Terms.jsx`): has no governing-law clause, because the site does not
  know which jurisdiction you want. Add one if your counsel asks for it.
- **Accessibility statement** (`src/pages/Accessibility.jsx`): every claim is checked by the QA run
  (automated checks at five widths, keyboard, reduced motion, no JavaScript). Re-check after
  changes, and update `LEGAL_UPDATED` in `src/data/site.js` when any of the three pages changes.
- **Links**: the LinkedIn page and docs.gohubx.cloud come from the GoHubX brand file. Open both
  once to confirm they are live.
- **Website dashboard**: only the people who manage the site use `/admin/`. It is built with the
  site and loads nothing from other companies; it talks to GitHub's API, and to the sign-in service
  when "Sign in with GitHub" is set up. The public pages, blog included, load nothing from other
  companies. The "Share on LinkedIn" button on posts is a plain link.

## Before launch: confirm the content taken from gotatva.com

- **Numbers**: the figures come from the GoHubX Products Overview (see Where the content comes
  from). The gotatva.com figures (627+ carrier integrations, 316+ years of experience and the team
  sizes) are no longer shown. The founding year (2019) and the locations still come from gotatva.com:
  confirm they are current.
- **Partner and customer logos**: get written permission from each company before showing its
  logo, and remove any you do not have (set `show: false` in the dashboard).
- **Oracle**: the site says GoTatva is an Oracle partner and shows the Oracle logo. Confirm the
  membership level in the Oracle PartnerNetwork, and follow Oracle's partner brand guidelines.
  Partners normally use the OPN membership badge rather than the Oracle logo itself; if so, replace
  `public/uploads/partners/oracle.png` and `ORACLE.logo` in `src/data/company.js`.
- **Support around the clock**: the managed services section says support answers 24 hours a day,
  7 days a week, as gotatva.com does. Keep it only if that is the service you offer.
- **Team**: only the people gotatva.com shows are switched on. The CFO and 20 team members whose
  profiles exist on gotatva.com but are not shown there are imported with `show: false`; read each
  bio before switching it on (one mentions client names, one refers to "Kapil" without context).
  Bharat Ojha has no photo on gotatva.com, so his initials are shown until one is uploaded.
- **Open positions**: copied from gotatva.com. Remove the ones that are filled. "Android mobile
  developer" has no requirements listed.

## Search engines

Every page is plain HTML with its own title, description, canonical link and link preview, so search
engines and LinkedIn read it without running JavaScript. The build also adds:

- **Structured data** (JSON-LD): the organization and the website on the home page, a `Service` on
  each service page, a `Person` on each profile, a `BlogPosting` on each post, and the breadcrumb
  trail on every page that has one.
- **Titles of 60 characters or fewer**, so they are not cut off in results. Product pages use
  `<name>: <line> | GoHubX by GoTatva`, shortened step by step when that is too long; a product whose
  name and line are still too long gets the title from `SEARCH_TITLES` in `src/data/site.js`.
  The page titles and descriptions are in `src/routes.js`.
- **`sitemap.xml`** with every page that should be found, and a last-modified date for blog posts
  (the dates of the other pages are not tracked, so none is given). `robots.txt` points to it.
- **Search Console verification**, with the two settings above.

After launch, add the sitemap address (`<SITE_URL>/sitemap.xml`) in Google Search Console and Bing
Webmaster Tools.

## What to add before launch

The site makes no claims that the brochures and capability statement do not make. These would make
it stronger. Add them only where they are true and approved:

- Case studies with numbers the client has agreed to publish.
- Photos for team members who have none, and LinkedIn profile links.
- Real partner photos in place of the six placeholders on `/company/partners/` (or hide them).
- GoTatva's own photos in place of the Unsplash placeholders in `src/data/photos.js` (see Photos and the header).
- Street addresses for the offices outside India, if you want them shown.
- Certifications, only once they are held.
- A dedicated careers email address, if you would rather not receive applications through the
  contact form.
- Analytics (for example Plausible or Google Analytics 4), added to `index.html`, with a cookie
  notice if the tool sets cookies, and an updated privacy notice.

## Project layout

```
index.html              page template (the prerender script fills <!--head--> and <!--app-->)
content/blog/           blog posts, one Markdown file each
content/team/           team members, one Markdown file each
content/jobs/           open positions, one Markdown file each
content/partners.yml    partner and customer logos, in the order shown
admin/                  the website dashboard (React): src/ (app, views, lib), settings.mjs, vite.config.mjs, content.test.mjs
scripts/prerender.mjs   writes one HTML file per route, 404.html, sitemap.xml, robots.txt, RSS
scripts/blog-content.mjs reads and checks blog posts, turns Markdown into HTML
scripts/company-content.mjs reads and checks team, positions and logos (company-content.test.mjs tests it)
scripts/gen-icons.mjs   writes src/components/icons.js
src/base.js             the folder the site is served from, and at() to add it to addresses (src/addresses.js; tested in scripts/site-files.test.mjs)
src/blog.js             the list of posts, and loading each post's text
src/company.js          team members, open positions and logos, from the content files
src/routes.js           every route with its title and description (titles of 60 characters or fewer)
src/motion.js           scroll engine (--p on [data-scroll] elements) and number count-up
src/data/               site.js (company facts, lists), company.js (services, numbers, the logo, Oracle, locations from gotatva.com), photos.js (hero and about photos), brochures.json (product content)
src/components/         header, footer, page hero, policy page layout, LayerStack, FlowStory, product screens, cards, People (team cards), Partners (logos, scrolling strips, Oracle, numbers), ReadinessReview (vendor questions and the booking offer)
src/pages/              one file per page (see Pages above), plus NotFound
src/styles/global.css   design tokens, layout and all motion
public/                 logos, icons, Open Graph image, brochure PDFs, photos/ (hero photos), uploads/ (blog pictures, team photos, partner logos)
```

## Design rules

Keep these when you add a page, so the site stays consistent:

- **Navy and white carry the page; gold means "moving or current"**: a message in transit, the step
  you are on, the main action. Do not use gold to decorate a word or a card.
- **Two typefaces**: Sora (600) for headings, numbers and the statement, Inter for everything else.
  Both are self-hosted through `@fontsource-variable`, so the site makes no font requests to Google.
  Headings are in sentence case.
- **Buttons say what happens** ("Write to us about a role") and carry an icon only when it adds
  meaning: download, a jump down the page, or a link that leaves the site.
- **Structure is information.** Numbers only for real sequences (Design, Build, Run; how to apply).
  Rules, borders and cards group content. An icon always sits next to the heading or number it
  describes, never on its own.
- **Section headings** are centred with a short gold rule under them (`<Head>`); `align="stack"`
  left-aligns a heading that sits beside other content.
- **Lists in sentences**: "A, B and C", not "A · B · C". The only middle dots are in the brand
  tagline from the brochure covers.

## Photos and the header

The layout follows a corporate pattern: full-width photo heroes behind a navy veil, a header that
sits clear over the photo and turns white once you scroll, then alternating white, mist (`#EEF2F7`)
and navy sections.

- **Photos** are listed in `src/data/photos.js`. `HERO_PHOTOS` picks the hero photo for each part of
  the site by path (the longest matching prefix wins); `HOME_PHOTO` and `ABOUT_PHOTO` are the two on
  the home page. Each photo has two files in `public/photos/`, `<name>-1920.webp` for wide screens and
  `<name>-960.webp` for phones, both cropped to 3:2.
- **The current photos are placeholders** from Unsplash (free under the Unsplash License). Before
  launch, replace them with GoTatva's own: keep the file names, or add a new name to `PHOTOS` and
  point `HERO_PHOTOS` at it. The build stops if a page asks for a photo that is not listed.
- **The header** is clear only while a photo hero is the first thing on the page and the visitor has
  not scrolled. A page without a photo hero (today only Contact) gets the white header straight away. Both
  logos are in the header; CSS shows the one that fits the background.

## Motion and accessibility

All motion is CSS plus a small scroll engine in `src/motion.js`. There is no animation library.
`motion.js` uses one scroll listener for the whole page. It gives each scroll-linked element a
CSS variable `--p`, from 0 to 1, for how far the visitor has scrolled through it. The stylesheet
turns `--p` into movement.

| Effect | Where | How to use it |
| --- | --- | --- |
| Headline words rise from behind a mask | Page titles on load; section titles as they scroll in | Wrap the text in `<Words text="..." />` |
| Hero drifts away: copy rises and fades, picture sinks back | Every page hero | `data-scroll="leave"` on the section |
| Statement lights up word by word | Home, below the hero | `<Statement text="..." accent={[...]} />` |
| Pinned showcase: the window grows, then the products take turns | Home, product screens (wide screens only) | `<Showcase products={[...]} />` |
| Dark section widens from a rounded card to full width | Home showcase, OTM screens | `data-scroll="expand"` |
| Numbers count up | Product facts, home family counts | `data-count` on the element holding the number |
| Product window tilts up into place | Product page hero | Automatic |
| Layer diagram plates drop in, messages travel, plates spread on scroll | Heroes with the layer diagram | `<LayerStack />` |
| Sections and cards fade up as they scroll in | Everywhere | `data-reveal`, with `--i` for the stagger |
| Logos and photos scroll sideways without end, with a pause button | Partners page | `<MovingRows rows={[...]} render={...} />` in `Partners.jsx` |

- Visitors who set "reduce motion" in their system see the finished state of every effect, with
  no movement. The pinned showcase becomes a plain list.
- Without JavaScript, every page shows all of its content, and all links work.
- On phones the showcase is a plain list. The other effects run at every width.
- Counting numbers always hold their real value in the HTML, so search engines and screen readers
  see the real number.
- In the statement, the words that are not lit yet stay readable (contrast of 3:1 or better at
  that size).
- Menus work with the keyboard: Enter or Space opens a menu, Escape closes it and returns focus.
  The page also has a skip link and visible focus outlines.
- Product screens are drawn in HTML from the brochure data and labelled "sample data".
