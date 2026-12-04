// Checks for the team, open-position and partner content the admin dashboard edits.
// Run with `npm test`.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ContentError, parseJob, parsePartnerPhotos, parsePartners, parsePerson, readJobs, readPartnerPhotos, readPartners, readTeam } from './company-content.mjs'

const person = (fields, body = 'Leads delivery. Works on OTM.') => `---\n${fields}\n---\n${body}\n`
const OK = 'name: Ada Lovelace\nrole: Integration lead\ngroup: team\norder: 3\nshow: true'

test('a complete team member becomes a profile', () => {
  const p = parsePerson(person(OK), 'content/team/ada-lovelace.md')
  assert.equal(p.slug, 'ada-lovelace')
  assert.equal(p.path, '/company/team/ada-lovelace/')
  assert.equal(p.summary, 'Leads delivery.')
  assert.equal(p.initials, 'AL')
  assert.equal(p.photo, null)
})

test('the team card shows the first paragraph of the bio', () => {
  const p = parsePerson(person(OK, 'Leads delivery. Works on **OTM**.\n\nSecond paragraph.'), 'ada.md')
  assert.equal(p.intro, 'Leads delivery. Works on OTM.')
})

test('a missing role, a wrong group or an empty bio stops the build', () => {
  assert.throws(() => parsePerson(person(OK.replace('role: Integration lead\n', '')), 'ada.md'), (e) => e instanceof ContentError && /"role" is required/.test(e.message))
  assert.throws(() => parsePerson(person(OK.replace('group: team', 'group: board')), 'ada.md'), /"group" must be leadership or team/)
  assert.throws(() => parsePerson(person(OK, '   '), 'ada.md'), /the bio is empty/)
  assert.throws(() => parsePerson(person(OK.replace('show: true', 'show: yes please')), 'ada.md'), /"show" must be true or false/)
  assert.throws(() => parsePerson(person(OK), 'Ada Lovelace.md'), /file name must be lowercase/)
})

test('photos must be uploaded to the site and LinkedIn links must be profiles', () => {
  assert.throws(() => parsePerson(person(`${OK}\nphoto: https://example.com/a.jpg`), 'ada.md'), /"photo" must be a picture uploaded to this site/)
  assert.throws(() => parsePerson(person(`${OK}\nphoto: /uploads/team/nobody.jpg`), 'ada.md'), /is not in public/)
  assert.throws(() => parsePerson(person(`${OK}\nlinkedin: https://www.linkedin.com/company/gotatva/`), 'ada.md'), /"linkedin" must be a LinkedIn profile address/)
  const p = parsePerson(person(`${OK}\nlinkedin: https://www.linkedin.com/in/ada/\nphoto: /uploads/team/deepak-joshi.jpg`), 'ada.md', { variants: true })
  assert.equal(p.linkedin, 'https://www.linkedin.com/in/ada/')
  assert.ok(p.photo.width > 0 && p.photo.srcset.includes('.webp'))
})

test('expertise is optional, up to 4 short entries', () => {
  assert.deepEqual(parsePerson(person(OK), 'ada.md').expertise, [])
  const p = parsePerson(person(`${OK}\nexpertise:\n  - ' Oracle OTM '\n  - EDI`), 'ada.md')
  assert.deepEqual(p.expertise, ['Oracle OTM', 'EDI'])
  assert.throws(() => parsePerson(person(`${OK}\nexpertise: Oracle OTM`), 'ada.md'), /"expertise" must be a list/)
  assert.throws(() => parsePerson(person(`${OK}\nexpertise: [a, b, c, d, e]`), 'ada.md'), /at most 4 entries, has 5/)
  assert.throws(() => parsePerson(person(`${OK}\nexpertise: ['${'x'.repeat(41)}']`), 'ada.md'), /40 characters or fewer/)
  assert.throws(() => parsePerson(person(`${OK}\nexpertise: ['', EDI]`), 'ada.md'), /entry 1 must be text/)
})

test('bios show raw HTML as text and refuse pictures', () => {
  const p = parsePerson(person(OK, '<script>alert(1)</script>\n\nWorks on [OTM](https://example.com).'), 'ada.md')
  assert.ok(!p.html.includes('<script>'))
  assert.ok(p.html.includes('&lt;script&gt;'))
  assert.ok(p.html.includes('rel="noopener"'))
  assert.throws(() => parsePerson(person(OK, '![me](/uploads/team/deepak-joshi.jpg)'), 'ada.md'), (e) => /pictures are not allowed/.test(e.message) && !/markedjs/.test(e.message))
})

test('open positions need a title and a location; the requirements are optional', () => {
  const j = parseJob('---\ntitle: Java developer\nlocation: Hyderabad, India\norder: 1\nshow: true\n---\n', 'java-developer.md')
  assert.equal(j.html, '')
  assert.throws(() => parseJob('---\ntitle: Java developer\norder: 1\nshow: true\n---\n', 'java.md'), /"location" is required/)
})

test('partners: local PNG, JPG or WebP logos, https websites, no duplicates', () => {
  const ok = parsePartners('partners:\n  - { name: Oracle, logo: /uploads/partners/oracle.png, website: https://www.oracle.com, show: true }\n', 'partners.yml')
  assert.equal(ok[0].logo.width, 300)
  assert.throws(() => parsePartners('partners:\n  - { name: Oracle, logo: /uploads/partners/oracle.png, show: true }\n  - { name: Oracle, logo: /uploads/partners/oracle.png, show: true }\n', 'partners.yml'), /listed twice/)
  assert.throws(() => parsePartners('partners:\n  - { name: Oracle, logo: /uploads/partners/oracle.png, website: http://oracle.com, show: true }\n', 'partners.yml'), /must start with https/)
  assert.throws(() => parsePartners('partners:\n  - { name: Oracle, logo: /uploads/partners/oracle.svg, show: true }\n', 'partners.yml'), /PNG, JPG or WebP/)
  assert.throws(() => parsePartners('partners:\n  - { name: Oracle, logo: https://example.com/o.png, show: true }\n', 'partners.yml'), /must be uploaded to this site/)
  assert.throws(() => parsePartners('partners:\n  - { name: Oracle, show: true }\n', 'partners.yml'), /"logo" is required/)
})

test('partner photos: local, landscape, wide enough, described', () => {
  const yml = (entry) => `photos:\n  - ${entry}\n`
  const ok = parsePartnerPhotos(yml('{ image: /uploads/partners/photos/placeholder-1.jpg, alt: "Team at an event", show: true }'), 'partners.yml', { variants: true })
  assert.equal(ok[0].alt, 'Team at an event')
  assert.equal(ok[0].caption, '')
  assert.ok(ok[0].image.srcset.includes('.webp'))
  assert.deepEqual(parsePartnerPhotos('partners: []\n', 'partners.yml'), [])
  assert.throws(() => parsePartnerPhotos(yml('{ image: /uploads/partners/photos/placeholder-1.jpg, show: true }'), 'partners.yml'), /"alt" is required/)
  assert.throws(() => parsePartnerPhotos(yml('{ image: https://example.com/a.jpg, alt: a, show: true }'), 'partners.yml'), /must be uploaded to this site/)
  assert.throws(() => parsePartnerPhotos(yml('{ image: /uploads/partners/oracle.png, alt: a, show: true }'), 'partners.yml'), /at least 840 pixels wide/)
  assert.throws(() => parsePartnerPhotos(yml('{ image: /uploads/team/deepak-joshi.jpg, alt: a, show: true }'), 'partners.yml'), /must be landscape|at least 840/)
  assert.throws(() => parsePartnerPhotos('photos: nope\n', 'partners.yml'), /"photos" must be a list/)
})

test('the content in this repository is valid', () => {
  const team = readTeam()
  assert.ok(team.length > 0)
  assert.equal(new Set(team.map((p) => p.slug)).size, team.length)
  readJobs()
  readPartners()
  readPartnerPhotos()
})
