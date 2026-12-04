# GoTatva website

The corporate website for GoTatva: six services, the Oracle OTM practice, the GoHubX platform with
a page for every product that has a brochure, the team, open positions, partner and customer logos,
and a blog. Posts, team members, open positions and logos are edited in an admin dashboard at
`/admin/`, and each published post can be shared on the GoTatva LinkedIn company page automatically.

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
| `/gohubx/` | The GoHubX platform: layers, the six product families, modules |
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
| `/admin/` | Admin dashboard for writing and publishing posts (not linked from the site, kept out of search) |

The header has a **Services** menu (the six services, each with one line on what it covers) and a
**Products** menu (the GoHubX platform and the six product families), then Why GoTatva, Industries,
Company and Blog. On phones the menu button opens the same two lists. A service's one-line summary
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
npm test           # tests for the LinkedIn publisher and the team, positions and logo checks
```

`npm run build` runs three steps:

1. Vite builds the browser bundle into `dist/`.
2. Vite builds a server bundle into `dist-ssr/`.
3. `scripts/prerender.mjs` renders every route into `dist/<path>/index.html`, writes the blog's
   RSS feed, smaller WebP copies of blog pictures and team photos and trimmed partner logos
   (`dist/_img/`), checks that every internal
   link, picture and download exists, writes `404.html`, `sitemap.xml`, `robots.txt` and the admin
   dashboard (`dist/admin/`), and deletes `dist-ssr/`.

Every blog post is checked while it is read. A post with a missing field, a bad date, a picture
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
| GitHub Pages | Run `npm run build` in a workflow and publish `dist/` |
| AWS S3 + CloudFront | Upload `dist/`, set the index document to `index.html` and the error document to `404.html` |
| Any web server (nginx, Apache, IIS) | Serve `dist/` as the web root, with `index.html` as the directory index |

Do **not** turn on a "single-page app" rewrite (every path to `index.html`). Each page already has its
own file. If a host does it anyway, the site still works, because it then renders the right page in
the browser.

## Settings

Set these when you run `npm run build`:

| Variable | What it does | Default |
| --- | --- | --- |
| `SITE_URL` | The public address. Used in canonical links, the sitemap, `robots.txt` and link previews (Open Graph). | `https://gotatva.com` |
| `VITE_CONTACT_ENDPOINT` | A URL that accepts the contact form as a JSON `POST`. Without it, the form opens the visitor's email app with the message filled in, addressed to the sales email. | not set |
| `CMS_GITHUB_REPO` | The GitHub repository that holds this site, as `owner/name`. The admin dashboard saves posts there. Without it, `/admin/` explains what to set and the rest of the site builds as normal. | not set |
| `CMS_GITHUB_BRANCH` | The branch the host builds the site from. | the repository's default branch |
| `CMS_AUTH_URL` | The address of a GitHub sign-in service for the admin dashboard, when the site is not on Netlify. See "Signing in to the admin dashboard". | not set |
| `GOOGLE_SITE_VERIFICATION` | The code Google Search Console gives you for the "HTML tag" method (the `content` value only). Added to the home page. | not set |
| `BING_SITE_VERIFICATION` | The code Bing Webmaster Tools gives you for the "meta tag" method (the `content` value only). Added to the home page. | not set |

```bash
SITE_URL=https://www.gotatva.com VITE_CONTACT_ENDPOINT=https://forms.example.com/gotatva npm run build
```

A verification code that is not a plain code (for example a whole `<meta>` tag pasted in) stops the
build and says which variable to fix.

The contact form sends `{ name, email, company, topic, message, page }`. The endpoint must return
a 2xx status for the form to show "Thank you". Any form service or your own API works. It must allow
cross-origin requests from the site's domain.

## Where the content comes from

| Content | Source |
| --- | --- |
| Company copy, middleware list, Oracle OTM practice | `src/data/site.js`, taken from GoTatva's capability statement and OTM brochure covers |
| The six services, managed services, Oracle applications and services, technologies, staffing skills, numbers, mission and values, locations, phone | `src/data/company.js`, taken from gotatva.com in December 2026 and rewritten in this site's style |
| Team members (name, role, photo, bio) | `content/team/*.md`, taken from the gotatva.com "People" page. Edited in the admin dashboard |
| Open positions | `content/jobs/*.md`, taken from the gotatva.com careers page. Edited in the admin dashboard |
| Partner and customer logos | `content/partners.yml` and `public/uploads/partners/`, taken from the logo strip on gotatva.com. Edited in the admin dashboard |
| Legal name, support email, LinkedIn page, documentation address | `COMPANY` in `src/data/site.js`, taken from GT-GoHubX `documentation/brand.ts` |
| Industries | `SEGMENTS` in `src/data/site.js`; each product shows its brochure's own "Who it is for" line |
| Careers | `TEAMS` in `src/data/site.js`, built from the practices, middleware and platform lists |
| Product names, lines, families | `src/data/brochures.json` → `catalogue`, generated from GT-GoHubX `src/config/productCatalogue.js` |
| Product pages (headline, intro, features, steps, facts, audience, sample screen) | `src/data/brochures.json` → `products`, generated from GT-GoHubX `scripts/brochures/content.mjs` |
| Brochure PDFs | `public/downloads/brochures/`, copied from the GT-GoHubX brochure build |
| Logos and icons | `public/brand/`, `public/*.png`, made from GT-GoHubX `public/logo-gotatva.png` and the GoHubX logo |

Counts on the site (products per family, 31 products, 9 GoBeyond-OTM products, open roles,
locations) are worked out from these lists, never typed by hand, so they cannot drift apart. The
numbers in "GoTatva in numbers" (projects, carrier integrations, years of experience, specialists)
are copied from gotatva.com as published; change them in `IMPACT` in `src/data/company.js`.

When products or brochures change in GT-GoHubX, regenerate `src/data/brochures.json` from those two
files, copy the new PDFs into `public/downloads/brochures/`, and rebuild. To add a product, put its
id in `ORDER` in `src/data/site.js`, under its family. It gets its own page at `/products/<id>/` when
it has an entry in `products` and a PDF named `<id>.pdf`; without one, it appears in the portfolio
with an "Ask about" link to the contact form.

The build checks every internal link and download on every page, and stops with a list if any
file is missing.

### Icons

Icons are from [Lucide](https://lucide.dev). Only the icons the site uses are bundled. If you add an
icon name in the data or a page, add it to the list in `scripts/gen-icons.mjs` and run:

```bash
node scripts/gen-icons.mjs
```

An unknown icon name stops the page from rendering, so a typo shows up at build time.

## Blog and admin dashboard

Each post is a Markdown file in `content/blog/`, with its details at the top:

```markdown
---
title: How an EDI 204 tender reaches Oracle OTM
summary: One or two sentences, shown under the title, in search results and on LinkedIn.
date: 2026-12-03
author: Name of the writer        # optional; without it the post is by GoTatva
topic: EDI                        # optional; one of the topics in admin/cms-config.mjs
cover: /uploads/blog/tender.jpg   # optional
cover_alt: What the picture shows # required when there is a cover
linkedin:
  share: true                     # false keeps this post off LinkedIn
  text: The LinkedIn post text    # optional; the summary is used without it
---

The post, in Markdown. Use ## and ### for sections.
```

Nobody needs to edit these files by hand: the admin dashboard at `/admin/` writes them. It is
[Sveltia CMS](https://github.com/sveltia/sveltia-cms), a free, open-source editor that runs in the
browser and saves each post to the site's GitHub repository. The host sees the change and rebuilds
the site, so there is no server or database to run.

### Set it up

1. Put this project in a **private GitHub repository**.
2. Connect the repository to your host (see "Host it"): build command `npm run build`, output
   folder `dist`.
3. In the host's build settings, set `CMS_GITHUB_REPO` to the repository, for example
   `gotatva/website`, and `SITE_URL` to the public address. Set `CMS_GITHUB_BRANCH` if the site is
   built from a branch other than the default one.
4. Set up sign-in (next section), then open `https://<your site>/admin/`.

### Signing in to the admin dashboard

Everyone who writes posts needs a GitHub account with write access to the repository. Choose one:

| Way to sign in | Works on | What to set up |
| --- | --- | --- |
| **Access token** | Any host | Each writer creates a fine-grained personal access token on GitHub (Settings > Developer settings), limited to this repository, with **Contents** and **Pull requests** set to read and write. On the dashboard, choose "Sign In Using Access Token" and paste it. Nothing to set up on the host. |
| **GitHub button on Netlify** | Netlify | Create a GitHub OAuth app with the callback URL `https://api.netlify.com/auth/done`, and add its client ID and secret in Netlify under Access & security > OAuth. Writers then use "Sign In with GitHub". |
| **GitHub button on any host** | Any host | Deploy the [Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth) (a free Cloudflare Worker), following its README, with a GitHub OAuth app. Set `CMS_AUTH_URL` to the worker's address and rebuild. |

The token is the quickest way to start. The GitHub button is easier for writers once it is set up.
Check the setup against Sveltia's own documentation if a screen differs from this description.

### Writing and publishing

The dashboard works in three stages, so a post can be reviewed before it goes out:

1. **Draft**: "New Blog post", fill in the fields and save. The draft is stored on its own branch
   in GitHub; the site does not change.
2. **In review**: move the post here when it is ready for someone to read.
3. **Ready**, then **Publish**: the post is merged into the branch the site is built from. The
   host rebuilds, the post appears on `/blog/`, and, if sharing is on, it is posted to LinkedIn
   once its page is live.

Tips for writers:

- The title is already the page's main heading. Use Heading 2 and Heading 3 for sections.
- Cover pictures: JPG or PNG, at least 1200 × 630 pixels, under 5 MB. The cover is also the
  picture on LinkedIn and in link previews. Write a cover description for people who cannot see it.
- Pictures inside the post must be uploaded through the dashboard, and each needs a description
  (alt text). A picture linked from another website stops the build, because the privacy notice
  says the site loads nothing from other companies.
- Set "Last updated" only after a meaningful change to a published post.
- Editing a post after it has been shared on LinkedIn updates the site, not the LinkedIn post.

### Upgrade the dashboard

The dashboard loads one fixed Sveltia CMS release, checked with Subresource Integrity, so it only
changes when you change it. To move to a newer release, run:

```bash
npm run admin:hash -- 5.3.0
```

and copy the two lines it prints into `SVELTIA` in `admin/files.mjs`. Field names and hints are in
`admin/cms-config.mjs`; `npm run dev` serves the dashboard at `http://localhost:5173/admin/`.

## Team, open positions and logos

These are content files, like blog posts, and the admin dashboard edits them in the same way
(draft, review, publish). Each has its own collection in the dashboard.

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
"Apply" link that opens the contact form on that role. The number of open roles on the team and
careers pages is counted from these files.

**Partner and customer logos** (`content/partners.yml`, one list): each entry has `name`, `logo`
(PNG, JPG or WebP uploaded to `public/uploads/partners/`), `show`, and an optional `website`
(https), which makes the logo a link. Logos appear in the order listed, on the home page,
`/company/`, `/why-gotatva/` and `/company/partners/`. The build trims the empty margins from each logo and draws them at about the same
area, so square marks and wide wordmarks look balanced; a logo with a lot of empty space or a
coloured background still needs a cleaner file.

**Partner photos** (`photos` in `content/partners.yml`, "Partner photos" in the dashboard): each entry
has `image` (landscape PNG, JPG or WebP, at least 840 pixels wide, uploaded to
`public/uploads/partners/photos/`), `alt` (what the photo shows, for people who cannot see it),
`show`, and an optional `caption` shown under the photo. They scroll across the partners page in
the order listed. Photos are cropped to 3:2, so keep people away from the edges. **The six photos
there now are placeholders**: replace each one with a real photo, or set `show: false`, before
launch. With no photos shown, the strip is left out of the page.

On the partners page, both strips move slowly to the side on their own and loop without a seam.
They stop while the pointer is over them or a link inside has focus, and the button under each
strip stops and starts it. Visitors who set "reduce motion" see the logos and photos standing still,
each one once.

The build stops with the file and field named when something is missing or wrong: a required field,
a group other than leadership or team, a photo or logo that is not uploaded to the site, a website
that is not https, a logo listed twice, a partner photo that is too small, portrait or has no
description. `npm test` checks these rules and the current content.

## Sharing posts on LinkedIn

The GitHub Action in `.github/workflows/linkedin.yml` posts each newly published blog post on the
GoTatva LinkedIn company page, as the company. It works with any host:

1. It runs when a post reaches the branch the site is built from.
2. It waits until the post's page is live on `SITE_URL`, up to `LIVE_CHECK_TIMEOUT_SECONDS`, so
   LinkedIn never links to a page that is not there yet.
3. It uploads the cover picture, then creates the LinkedIn post: the post text (or the summary),
   with a link card showing the title, summary and cover.
4. It records the LinkedIn post id in `content/linkedin-shared.json` and commits that file. A post
   in that file is never posted again. Delete its entry to post it again.

Posts with "Share on the GoTatva LinkedIn page when published" turned off are skipped.

### Set it up

LinkedIn has to approve this before it can work:

1. **Create a LinkedIn app** in the [LinkedIn Developer Portal](https://developer.linkedin.com/),
   linked to the GoTatva company page. A page admin confirms the link.
2. **Request the Community Management API** on the app's Products tab. This gives the
   `w_organization_social` permission, which posting as the company needs. LinkedIn reviews the
   request; it can take time and LinkedIn can refuse it.
3. **Create an access token** with the `w_organization_social` scope, signed in as an admin of the
   company page (the Developer Portal has a token generator). Access tokens last 60 days. If
   LinkedIn approves your app for refresh tokens, use those instead: they last a year and the
   Action renews the access token each run.
4. **Find the organization ID**: the number in the address of the page's admin view,
   `linkedin.com/company/<number>/admin/`.
5. **Choose an API version**: an active version from LinkedIn's API versioning page, as `YYYYMM`.
   LinkedIn supports each version for at least a year, so update it once a year.
6. **Add the settings to GitHub**, under the repository's Settings > Secrets and variables > Actions.
   Nothing has a default; a missing setting stops the run and names it.

| Name | Kind | Value |
| --- | --- | --- |
| `SITE_URL` | Variable | The public address, for example `https://gotatva.com` (no path) |
| `LINKEDIN_ORGANIZATION_ID` | Variable | The number from step 4 |
| `LINKEDIN_API_VERSION` | Variable | The version from step 5, for example `202611` |
| `LIVE_CHECK_TIMEOUT_SECONDS` | Variable | How long to wait for the host to deploy a new post, for example `900`. Keep it under 1500: the Action stops after 30 minutes. |
| `LINKEDIN_ACCESS_TOKEN` | Secret | The token from step 3 |
| `LINKEDIN_REFRESH_TOKEN`, `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` | Secrets | Instead of the access token, when you have a refresh token. Set all three. |

### First run

Run the Action by hand from the repository's Actions tab ("Share new blog posts on LinkedIn" > Run
workflow) and choose a mode:

- **mark-existing**: records every current post as done without posting it. Use this once if some
  posts were shared on LinkedIn by hand already.
- **dry-run**: checks the settings and the site, and lists what would be posted. Sends nothing to
  LinkedIn. Run this first.
- **share**: what runs automatically after each publish.

The LinkedIn API details in `scripts/linkedin.mjs` (endpoints, headers, the picture upload and the
text escaping) follow LinkedIn's documentation as quoted in search results; the documentation site
itself could not be opened while this was built. The tests in `scripts/linkedin.test.mjs` check
the script against that description, not against LinkedIn. Do a dry run, then publish one post and
check it on the company page before relying on it.

### When a run fails

The run log says which post failed and why, with what to do: an expired token (401), a missing
permission or a person who is not a page admin (403), an API version that is no longer active, or
too many requests (429). Posts that went out before the failure are recorded. Fix the problem,
then run the Action again with **share**; the failed post is posted then. If the page was not live
in time, raise `LIVE_CHECK_TIMEOUT_SECONDS` and run it again.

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
- **Admin dashboard**: only writers use `/admin/`. It loads Sveltia CMS from unpkg.com and talks to
  GitHub (and to Netlify or your sign-in worker when signing in). The public pages, blog included,
  still load nothing from other companies. The "Share on LinkedIn" button on posts is a plain link.

## Before launch: confirm the content taken from gotatva.com

- **Numbers**: projects, carrier integrations, years of experience and team sizes are copied from
  gotatva.com as published. Confirm they are current. The gotatva.com stat "3 markets: US, Europe,
  Asia" is left out, because no European location is listed.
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
content/linkedin-shared.json  posts already shared on LinkedIn (written by the GitHub Action)
admin/                  the admin dashboard: page, settings (cms-config.mjs) and preview styles
scripts/prerender.mjs   writes one HTML file per route, 404.html, sitemap.xml, robots.txt, RSS, admin
scripts/blog-content.mjs reads and checks blog posts, turns Markdown into HTML
scripts/company-content.mjs reads and checks team, positions and logos (company-content.test.mjs tests it)
scripts/linkedin.mjs    shares new posts on LinkedIn (linkedin-publish.mjs runs it, linkedin.test.mjs tests it)
scripts/admin-hash.mjs  prints the integrity line for a new Sveltia CMS release
scripts/gen-icons.mjs   writes src/components/icons.js
.github/workflows/      linkedin.yml, the GitHub Action that runs the LinkedIn sharing
src/blog.js             the list of posts, and loading each post's text
src/company.js          team members, open positions and logos, from the content files
src/routes.js           every route with its title and description (titles of 60 characters or fewer)
src/motion.js           scroll engine (--p on [data-scroll] elements) and number count-up
src/data/               site.js (company facts, lists), company.js (services, numbers, Oracle, locations from gotatva.com), brochures.json (product content)
src/components/         header, footer, page hero, policy page layout, LayerStack, FlowStory, product screens, cards, People (team cards), Partners (logos, scrolling strips, Oracle, numbers)
src/pages/              one file per page (see Pages above), plus NotFound
src/styles/global.css   design tokens, layout and all motion
public/                 logos, icons, Open Graph image, brochure PDFs, uploads/ (blog pictures, team photos, partner logos)
```

## Design rules

Keep these when you add a page, so the site stays consistent:

- **Navy and white carry the page; gold means "moving or current"**: a message in transit, the step
  you are on, the main action. Do not use gold to decorate a word or a card.
- **Type is Inter with optical sizes**, the brochures' typeface. Headlines get the Display cut
  automatically; do not add a second display font.
- **Buttons say what happens** ("Write to us about a role") and carry an icon only when it adds
  meaning: download, a jump down the page, or a link that leaves the site.
- **Structure is information.** Numbers only for real sequences (Design, Build, Run; how to apply).
  Rules and borders group content; there are no decorative icon tiles.
- **Lists in sentences**: "A, B and C", not "A · B · C". The only middle dots are in the brand
  tagline from the brochure covers.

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
| Dark section widens from a rounded card to full width | Home showcase, OTM screens, every closing band | `data-scroll="expand"` |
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
