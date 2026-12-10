// Checks that what the dashboard writes is what the site build reads. Every real content file goes
// through the dashboard's read and write, and the result through the build's own parsers.
// Run with `npm test`.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT, parsePost } from '../scripts/blog-content.mjs'
import { parseJob, parsePartnerPhotos, parsePartners, parsePerson } from '../scripts/company-content.mjs'
import { adminSettings, findRepo, repoFromRemote, uploadsUsedByCode } from './settings.mjs'
import {
  DIRS, PARTNERS_FILE, blankJob, blankPerson, blankPost, checkJob, checkPartners, checkPerson, checkPost, hasErrors,
  readJob, readPartnersFile, readPerson, readPost, slugify, unusedAfter, uploadName, writeJob, writePartnersFile, writePerson, writePost,
} from './src/lib/content.js'

const filesIn = (dir) => (existsSync(join(ROOT, dir)) ? readdirSync(join(ROOT, dir)).filter((f) => f.endsWith('.md')).sort().map((f) => `${dir}/${f}`) : [])
const source = (path) => readFileSync(join(ROOT, path), 'utf8')
// What the checks need to know about the repository, answered from the files on disk.
const ctx = { isNew: false, exists: (url) => existsSync(join(ROOT, 'public', url)), dims: () => null, slugTaken: () => false }

test('every team member file is written back unchanged when nothing is edited', () => {
  const files = filesIn(DIRS.person)
  assert.ok(files.length > 0)
  for (const path of files) {
    const item = readPerson(path, source(path))
    assert.equal(item.error, undefined, path)
    assert.equal(writePerson(item.fields, item.text), item.text, path)
    assert.deepEqual(checkPerson(item.fields, item.slug, ctx).errors, {}, `${path} passes the dashboard's checks`)
  }
})

test('every open position file is written back unchanged when nothing is edited', () => {
  for (const path of filesIn(DIRS.job)) {
    const item = readJob(path, source(path))
    assert.equal(writeJob(item.fields, item.text), item.text, path)
    assert.deepEqual(checkJob(item.fields, item.slug, ctx).errors, {}, path)
  }
})

test('every blog post file is written back unchanged when nothing is edited', () => {
  for (const path of filesIn(DIRS.post)) {
    const item = readPost(path, source(path))
    assert.equal(writePost(item.fields, item.text), item.text, path)
  }
})

test('partners.yml is written back unchanged, comments included, and the build reads the same logos and photos', () => {
  const text = source(PARTNERS_FILE)
  const { logos, photos, error } = readPartnersFile(text)
  assert.equal(error, undefined)
  const written = writePartnersFile(logos, photos, text)
  assert.equal(written, text)
  assert.deepEqual(parsePartners(written, PARTNERS_FILE), parsePartners(text, PARTNERS_FILE))
  assert.deepEqual(parsePartnerPhotos(written, PARTNERS_FILE), parsePartnerPhotos(text, PARTNERS_FILE))
  const errors = checkPartners(logos, photos, ctx)
  assert.ok(errors.logos.every((e) => !hasErrors(e)) && errors.photos.every((e) => !hasErrors(e)), 'the real partners pass the dashboard checks')
})

test('editing one partner or one area of expertise changes only that line of the file', () => {
  const text = source(PARTNERS_FILE)
  const { logos, photos } = readPartnersFile(text)
  const edited = logos.map((p, i) => (i === 1 ? { ...p, website: 'https://example.com' } : p))
  const moved = [photos[1], photos[0], ...photos.slice(2)]
  const written = writePartnersFile(edited, moved, text)
  const before = text.split('\n')
  const after = written.split('\n')
  const changed = after.filter((line) => !before.includes(line))
  assert.equal(changed.length, 1, `only the edited partner's line changes:\n${changed.join('\n')}`)
  assert.match(changed[0], /name: .*logo: .*website: https:\/\/example.com, show: true/, 'a new field goes in its usual place')
  assert.deepEqual(parsePartnerPhotos(written, PARTNERS_FILE).map((p) => p.image.src), moved.map((p) => p.image))

  const path = filesIn(DIRS.person).find((p) => readPerson(p, source(p)).fields.expertise.length >= 2)
  const item = readPerson(path, source(path))
  const out = writePerson({ ...item.fields, expertise: [...item.fields.expertise.slice(0, -1), 'Testing'] }, item.text)
  const gone = item.text.split('\n').filter((l) => !out.split('\n').includes(l))
  assert.equal(gone.length, 1, `${path}: only the replaced entry changes`)
})

test('an edited team member is read by the build with the change, and other fields keep their place', () => {
  const path = filesIn(DIRS.person)[0]
  const item = readPerson(path, source(path))
  const written = writePerson({ ...item.fields, role: 'Head of testing', expertise: ['Oracle OTM', 'EDI'] }, item.text)
  const parsed = parsePerson(written, path)
  assert.equal(parsed.role, 'Head of testing')
  assert.deepEqual(parsed.expertise, ['Oracle OTM', 'EDI'])
  assert.equal(parsed.name, item.fields.name)
  const before = Object.keys(readPerson(path, item.text).fields)
  assert.deepEqual(Object.keys(readPerson(path, written).fields), before)
  assert.ok(written.indexOf('name:') < written.indexOf('role:'), 'the field order of the file is kept')
})

test('a new team member and a new position from the dashboard pass the build', () => {
  const person = writePerson({ ...blankPerson(), name: 'Test Person', role: 'Consultant', order: 9, body: 'Works on OTM.\n\nSecond paragraph.' })
  const p = parsePerson(person, 'content/team/test-person.md')
  assert.equal(p.role, 'Consultant')
  assert.equal(p.show, true)

  const job = writeJob({ ...blankJob(), title: 'Integration Consultant', location: 'Remote', order: 3, body: '- OTM\n- EDI' })
  const j = parseJob(job, 'content/jobs/integration-consultant.md')
  assert.equal(j.title, 'Integration Consultant')
  assert.equal(j.show, true)
  assert.match(j.html, /<li>OTM<\/li>/)
})

test('LinkedIn settings left in an older file are dropped when the dashboard saves it', () => {
  const oldJob = '---\ntitle: Java developer\nlocation: Remote\norder: 1\nshow: true\nlinkedin:\n  share: true\n  text: We are hiring.\n---\n'
  const job = readJob('content/jobs/java-developer.md', oldJob)
  assert.doesNotMatch(writeJob(job.fields, job.text), /linkedin|We are hiring/)
  const oldPost = '---\ntitle: A post\nsummary: One sentence.\ndate: 2026-12-01\nlinkedin:\n  share: false\n---\nText.\n'
  const post = readPost('content/blog/a-post.md', oldPost)
  const written = writePost(post.fields, post.text)
  assert.doesNotMatch(written, /linkedin/)
  assert.equal(parsePost(written, 'a-post.md').title, 'A post')
})

test('a draft post stays off the site; publishing removes the draft flag and the build reads every field', () => {
  const fields = { ...blankPost(new Date(2026, 11, 4)), title: 'How we test the dashboard', summary: 'One sentence.', topic: 'Company news', body: 'First paragraph.\n\n## A section\n\nMore text.' }
  const draft = writePost(fields)
  assert.match(draft, /^draft: true$/m)
  assert.deepEqual(parsePost(draft, 'how-we-test-the-dashboard.md'), { slug: 'how-we-test-the-dashboard', draft: true, images: [] })

  const published = writePost({ ...fields, draft: false }, draft)
  assert.doesNotMatch(published, /draft:/)
  const post = parsePost(published, 'how-we-test-the-dashboard.md')
  assert.equal(post.draft, false)
  assert.equal(post.title, 'How we test the dashboard')
  assert.equal(post.date, '2026-12-04')
  assert.match(post.html, /<h2[^>]*>A section<\/h2>/)
})

test('publishing is refused while the post is missing what the site needs', () => {
  const fields = { ...blankPost(), title: 'A title' }
  const { errors } = checkPost(fields, slugify(fields.title), { ...ctx, isNew: true }, { publish: true })
  assert.ok(errors.summary && errors.body, 'summary and text are required to publish')
  assert.deepEqual(checkPost(fields, 'a-title', { ...ctx, isNew: true }, { publish: false }).errors, {}, 'a draft can be saved without them')
})

test('pictures nothing uses after a save are removed, except those the site code uses', () => {
  const before = new Map([['content/team/a.md', 'photo: /uploads/team/a.jpg'], ['content/partners.yml', 'logo: /uploads/partners/x.png']])
  const after = new Map([['content/team/a.md', 'photo: /uploads/team/a-2.jpg'], ['content/partners.yml', '']])
  assert.deepEqual(unusedAfter(before, after), ['/uploads/partners/x.png', '/uploads/team/a.jpg'])
  assert.deepEqual(unusedAfter(before, after, ['/uploads/partners/x.png']), ['/uploads/team/a.jpg'])
  for (const url of uploadsUsedByCode()) assert.ok(existsSync(join(ROOT, 'public', url)), `${url}, used by the site code, exists`)
  assert.equal(uploadName('/uploads/team', 'My Photo.JPEG', (u) => u === '/uploads/team/my-photo.jpg', 'jpg'), '/uploads/team/my-photo-2.jpg')
})

test('the dashboard settings stop with a clear message instead of guessing', () => {
  assert.match(adminSettings({}).problems.join(' '), /CMS_GITHUB_REPO is not set/)
  assert.match(adminSettings({ CMS_GITHUB_REPO: 'not a repo' }).problems.join(' '), /owner\/name/)
  assert.match(adminSettings({ CMS_GITHUB_REPO: 'a/b', CMS_AUTH_URL: 'http://auth.test' }).problems.join(' '), /https/)
  const ok = adminSettings({ CMS_GITHUB_REPO: 'gotatva/website' })
  assert.deepEqual(ok.problems, [])
  assert.equal(ok.settings.repo, 'gotatva/website')
  assert.equal(ok.settings.branch, '', 'no branch set means the repository default branch, read from GitHub at sign-in')
})

test('the dashboard knows the folder the website is served from', () => {
  assert.equal(adminSettings({ CMS_GITHUB_REPO: 'a/b' }, 'https://gotatva.com').settings.siteBase, '/')
  assert.equal(adminSettings({ CMS_GITHUB_REPO: 'a/b' }, 'https://owner.github.io/website').settings.siteBase, '/website/')
})

test('without CMS_GITHUB_REPO the repository comes from GitHub Actions or the git remote', () => {
  assert.deepEqual(findRepo({ CMS_GITHUB_REPO: ' a/b ', GITHUB_REPOSITORY: 'c/d' }), { repo: 'a/b', from: 'CMS_GITHUB_REPO' })
  assert.deepEqual(findRepo({ GITHUB_REPOSITORY: 'c/d' }), { repo: 'c/d', from: 'GITHUB_REPOSITORY' })
  assert.deepEqual(findRepo({}, '/'), { repo: '', from: '' }, 'a folder that is not a git checkout has no repository')
  assert.equal(repoFromRemote('https://github.com/Owner/site'), 'Owner/site')
  assert.equal(repoFromRemote('https://github.com/Owner/site.git\n'), 'Owner/site')
  assert.equal(repoFromRemote('https://token@github.com/Owner/site.git'), 'Owner/site')
  assert.equal(repoFromRemote('git@github.com:Owner/site.git'), 'Owner/site')
  assert.equal(repoFromRemote('ssh://git@github.com/Owner/site.git'), 'Owner/site')
  assert.equal(repoFromRemote('https://gitlab.com/Owner/site.git'), '', 'only GitHub repositories')
  assert.equal(repoFromRemote(''), '')
})
