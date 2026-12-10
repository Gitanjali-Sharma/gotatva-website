// Photos behind the page heroes and in the home page's about block.
// PLACEHOLDERS: free photos from Unsplash (Unsplash License: free to use, no attribution required), chosen for
// the redesign of December 2026. Replace them with GoTatva's own photos: put the new files in public/photos/
// as <name>-1920.webp and <name>-960.webp (3:2, cropped), then change `alt` here. No other file needs to change.

import { at } from '../base.js'

export const PHOTOS = {
  'port-aerial': { alt: 'Container port from above, with cranes loading ships', source: 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3' },
  'port-cranes': { alt: 'Container ship under port cranes', source: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec' },
  'container-ship': { alt: 'Container ship at sea', source: 'https://images.unsplash.com/photo-1605745341112-85968b19335b' },
  containers: { alt: 'Stacked shipping containers', source: 'https://images.unsplash.com/photo-1494961104209-3c223057bd26' },
  warehouse: { alt: 'Warehouse floor with racks and pallets', source: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d' },
  'warehouse-aisle': { alt: 'Warehouse aisle between high racks', source: 'https://images.unsplash.com/photo-1553413077-190dd305871c' },
  'server-cabling': { alt: 'Network cabling in a server rack', source: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31' },
  'truck-road': { alt: 'Truck on a mountain road', source: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c' },
  'team-laptops': { alt: 'A team working together at laptops', source: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c' },
  handshake: { alt: 'Two people shaking hands', source: 'https://images.unsplash.com/photo-1521791136064-7986c2920216' },
  office: { alt: 'An open-plan office', source: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d' },
}

/** Which photo sits behind the hero of each part of the site: the longest matching path prefix wins. */
const HERO_PHOTOS = [
  ['/', 'port-cranes'],
  ['/services/', 'server-cabling'],
  ['/oracle-otm/', 'truck-road'],
  ['/gohubx/', 'container-ship'],
  ['/products/', 'containers'],
  ['/industries/', 'warehouse'],
  ['/why-gotatva/', 'port-cranes'],
  ['/company/', 'team-laptops'],
  ['/company/partners/', 'handshake'],
  ['/careers/', 'office'],
  ['/blog/', 'containers'],
  ['/resources/', 'warehouse-aisle'],
  ['/contact/', 'port-cranes'],
]

/** The home page hero has its own, larger photo. */
export const HOME_PHOTO = 'port-aerial'
/** The photo beside "About GoTatva" on the home page. */
export const ABOUT_PHOTO = 'team-laptops'

for (const [, name] of HERO_PHOTOS) if (!PHOTOS[name]) throw new Error(`HERO_PHOTOS names "${name}", which is not in PHOTOS (src/data/photos.js)`)
for (const name of [HOME_PHOTO, ABOUT_PHOTO]) if (!PHOTOS[name]) throw new Error(`"${name}" is not in PHOTOS (src/data/photos.js)`)

/** The addresses of a photo's two file sizes. */
export const photoFiles = (name) => ({ large: at(`/photos/${name}-1920.webp`), small: at(`/photos/${name}-960.webp`) })

/** The hero photo for a path. */
export function heroPhotoFor(path) {
  const match = HERO_PHOTOS.filter(([prefix]) => path.startsWith(prefix)).sort((a, b) => b[0].length - a[0].length)[0]
  return match[1]
}
