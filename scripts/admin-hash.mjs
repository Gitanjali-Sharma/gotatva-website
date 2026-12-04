// Prints the Subresource Integrity hash for a Sveltia CMS release, to paste into admin/files.mjs
// when upgrading the admin dashboard:  npm run admin:hash -- 5.3.0
import { createHash } from 'node:crypto'

const version = process.argv[2]
if (!/^\d+\.\d+\.\d+$/.test(version || '')) {
  console.error('Give the Sveltia CMS version to pin, e.g. npm run admin:hash -- 5.3.0 (see https://www.npmjs.com/package/@sveltia/cms)')
  process.exit(2)
}
const url = `https://unpkg.com/@sveltia/cms@${version}/dist/sveltia-cms.js`
const res = await fetch(url)
if (!res.ok) {
  console.error(`Could not download ${url}: HTTP ${res.status}`)
  process.exit(1)
}
const hash = createHash('sha384').update(Buffer.from(await res.arrayBuffer())).digest('base64')
console.log(`In admin/files.mjs set:\n  version: '${version}',\n  integrity: 'sha384-${hash}',`)
