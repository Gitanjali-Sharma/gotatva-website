#!/usr/bin/env node
// Command line for scripts/linkedin.mjs. See that file for what it does and the settings it needs.
//   node scripts/linkedin-publish.mjs [--dry-run | --mark-existing]
import { run, ConfigError } from './linkedin.mjs'

const args = process.argv.slice(2)
const known = { '--dry-run': 'dry-run', '--mark-existing': 'mark-existing' }
const unknown = args.filter((a) => !known[a])
if (unknown.length || args.length > 1) {
  console.error(`Usage: node scripts/linkedin-publish.mjs [--dry-run | --mark-existing]${unknown.length ? `\nUnknown option: ${unknown.join(' ')}` : ''}`)
  process.exit(2)
}
const mode = known[args[0]] || 'share'

try {
  const { shared, failed } = await run({ env: process.env, mode })
  if (mode === 'share') console.log(`\nShared ${shared.length}, failed ${failed.length}.`)
  if (failed.length) {
    console.error(`Not shared: ${failed.join(', ')}. Fix the problem above and run the workflow again; posts already shared are recorded and will not be posted twice.`)
    process.exit(1)
  }
} catch (e) {
  console.error(e instanceof ConfigError ? e.message : `Stopped before sharing anything: ${e.message}`)
  process.exit(1)
}
