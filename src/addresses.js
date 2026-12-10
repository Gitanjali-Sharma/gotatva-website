// Addresses for a site served from a folder. src/base.js binds these to the folder the site is built
// for; they are separate so the tests can run them for any folder.
//
// The site's code and content write paths from the site's root ('/company/', '/brand/logo.webp').
// `at` and its relatives add the folder wherever the browser needs a real address; `sitePath` takes it
// off again when the router reads the address bar.

const local = (p) => typeof p === 'string' && p.startsWith('/') && !p.startsWith('//')

/** @param {string} base the folder, with a slash at each end: '/' or for example '/gotatva-website/' */
export function addressesFor(base) {
  if (typeof base !== 'string' || !base.startsWith('/') || !base.endsWith('/')) throw new Error(`The site's folder must start and end with "/", got "${base}"`)
  const folder = base.replace(/\/$/, '')

  /** A site path as an address: '/company/' becomes '/gotatva-website/company/'. Anything else is unchanged. */
  const at = (p) => (folder && local(p) ? folder + p : p)

  /** at() for every address in a srcset. */
  const atSrcset = (srcset) =>
    folder && srcset
      ? srcset
          .split(',')
          .map((candidate) => {
            const [address, ...size] = candidate.trim().split(/\s+/)
            return [at(address), ...size].join(' ')
          })
          .join(', ')
      : srcset

  /** at() for the links and pictures in HTML made from Markdown (blog posts, profiles, positions). */
  const atHtml = (html) =>
    folder && html
      ? html.replace(/(\s(?:href|src)=")(\/(?!\/))/g, `$1${folder}$2`).replace(/(\ssrcset=")([^"]*)"/g, (_, attr, set) => `${attr}${atSrcset(set)}"`)
      : html

  /** The site path of an address in the address bar: '/gotatva-website/company/' becomes '/company/'. */
  const sitePath = (pathname) => {
    if (!folder) return pathname
    if (pathname === folder) return '/'
    return pathname.startsWith(`${folder}/`) ? pathname.slice(folder.length) : pathname
  }

  return { base, at, atSrcset, atHtml, sitePath }
}
