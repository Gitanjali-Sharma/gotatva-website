// Checks for addresses when the site is served from a folder, and for the logo files.
// Run with `npm test`.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { imageSize } from 'image-size'
import { addressesFor } from '../src/addresses.js'
import { LOGO } from '../src/data/company.js'
import { ROOT } from './blog-content.mjs'

test('at the root of a domain, addresses are the site paths', () => {
  const a = addressesFor('/')
  assert.equal(a.at('/company/'), '/company/')
  assert.equal(a.atSrcset('/_img/a-480.webp 480w, /_img/a-960.webp 960w'), '/_img/a-480.webp 480w, /_img/a-960.webp 960w')
  assert.equal(a.atHtml('<a href="/blog/">x</a>'), '<a href="/blog/">x</a>')
  assert.equal(a.sitePath('/company/'), '/company/')
})

test('in a folder, site paths get the folder and the address bar loses it', () => {
  const a = addressesFor('/gotatva-website/')
  assert.equal(a.at('/company/'), '/gotatva-website/company/')
  assert.equal(a.at('/'), '/gotatva-website/')
  assert.equal(a.at('https://example.com/x'), 'https://example.com/x', 'other websites are left alone')
  assert.equal(a.at('//cdn.example.com/x.js'), '//cdn.example.com/x.js')
  assert.equal(a.at('mailto:sales@example.com'), 'mailto:sales@example.com')
  assert.equal(a.at('#main'), '#main')
  assert.equal(a.atSrcset('/_img/a-480.webp 480w, /_img/a-960.webp 960w'), '/gotatva-website/_img/a-480.webp 480w, /gotatva-website/_img/a-960.webp 960w')
  assert.equal(a.atSrcset(''), '')
  assert.equal(
    a.atHtml('<p><a href="/blog/x/">x</a> <a href="https://e.com/">e</a> <img src="/uploads/a.png" srcset="/_img/a-480.webp 480w, /_img/a-960.webp 960w" alt=""></p>'),
    '<p><a href="/gotatva-website/blog/x/">x</a> <a href="https://e.com/">e</a> <img src="/gotatva-website/uploads/a.png" srcset="/gotatva-website/_img/a-480.webp 480w, /gotatva-website/_img/a-960.webp 960w" alt=""></p>',
  )
  assert.equal(a.sitePath('/gotatva-website/company/'), '/company/')
  assert.equal(a.sitePath('/gotatva-website/'), '/')
  assert.equal(a.sitePath('/gotatva-website'), '/')
  assert.equal(a.sitePath('/company/'), '/company/', 'a site path is already a site path')
  assert.equal(a.sitePath('/gotatva-websites/'), '/gotatva-websites/', 'a longer name is not the folder')
})

test('the folder must start and end with a slash', () => {
  assert.throws(() => addressesFor('gotatva-website'), /start and end/)
  assert.throws(() => addressesFor('/gotatva-website'), /start and end/)
})

test('the logo files exist at the size LOGO records', () => {
  for (const file of [LOGO.onLight, LOGO.onDark]) {
    const { width, height } = imageSize(readFileSync(join(ROOT, 'public', file)))
    assert.deepEqual({ width, height }, { width: LOGO.width, height: LOGO.height }, `${file} is ${width} × ${height}; update LOGO in src/data/company.js`)
  }
})
