// Getting a picture from the person's computer ready to upload: checks the type, reads its size,
// and shrinks very large photos so the repository and the site stay fast. Logos are uploaded as
// they are, since shrinking can blur fine lines.

const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
export const ACCEPT = {
  cover: ['image/jpeg', 'image/png'],
  person: ['image/jpeg', 'image/png'],
  logo: ['image/png', 'image/jpeg', 'image/webp'],
  photo: ['image/png', 'image/jpeg', 'image/webp'],
  inline: ['image/png', 'image/jpeg', 'image/webp'],
}
const NAMES = { 'image/jpeg': 'JPG', 'image/png': 'PNG', 'image/webp': 'WebP' }
export const acceptLabel = (role) => ACCEPT[role].map((t) => NAMES[t]).join(', ').replace(/, ([^,]+)$/, ' or $1')

const MAX_WIDTH = 2400
const MAX_BYTES = 5_000_000

export class PictureError extends Error {}

/**
 * Reads a File for a picture field. role: cover | person | logo | photo | inline.
 * Returns { bytes, type, extension, width, height, resized, name }.
 */
export async function preparePicture(file, role) {
  if (!ACCEPT[role].includes(file.type)) throw new PictureError(`${file.name} is not a ${acceptLabel(role)} file. Choose one of those.`)
  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new PictureError(`${file.name} could not be opened as a picture. It may be damaged; try exporting it again.`)
  }
  const { width, height } = bitmap
  const tooBig = width > MAX_WIDTH || file.size > MAX_BYTES
  if (role === 'logo' || !tooBig) {
    bitmap.close()
    if (file.size > MAX_BYTES) throw new PictureError(`${file.name} is ${(file.size / 1e6).toFixed(1)} MB. Logos must be under 5 MB.`)
    return { bytes: new Uint8Array(await file.arrayBuffer()), type: file.type, extension: TYPES[file.type], width, height, resized: false, name: file.name }
  }
  // Shrink to at most MAX_WIDTH wide. Photos become JPG; a PNG keeps its format (it may be transparent).
  const scale = Math.min(1, MAX_WIDTH / width)
  const w = Math.round(width * scale)
  const h = Math.round(height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  const type = file.type === 'image/png' ? 'image/png' : 'image/jpeg'
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, type, 0.86))
  if (!blob) throw new PictureError(`${file.name} could not be resized. Try a smaller picture.`)
  if (blob.size > MAX_BYTES) throw new PictureError(`${file.name} is still over 5 MB after resizing. Save it as a JPG and try again.`)
  return { bytes: new Uint8Array(await blob.arrayBuffer()), type, extension: TYPES[type], width: w, height: h, resized: true, name: file.name }
}

export const mimeOf = (path) => ({ jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml', avif: 'image/avif' })[(path.split('.').pop() || '').toLowerCase()] || 'application/octet-stream'
