// Everything the dashboard knows about the repository, shared by every screen: the signed-in person,
// the content files, pictures and saving.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import SETTINGS from 'virtual:admin-settings'
import { createGitHub, loadSnapshot, pool } from './lib/github.js'
import { isContentText, readPost, readPerson, readJob, readPartnersFile, DIRS, PARTNERS_FILE, unusedAfter, uploadsIn } from './lib/content.js'
import { mimeOf } from './lib/pictures.js'

/** Runs at most n tasks at once. */
function limiter(n) {
  let active = 0
  const waiting = []
  const next = () => {
    if (active >= n || !waiting.length) return
    active++
    const { task, resolve, reject } = waiting.shift()
    task()
      .then(resolve, reject)
      .finally(() => {
        active--
        next()
      })
  }
  return (task) =>
    new Promise((resolve, reject) => {
      waiting.push({ task, resolve, reject })
      next()
    })
}
const Ctx = createContext(null)
export const useRepo = () => useContext(Ctx)

const byOrder = (a, b) => (Number(a.fields?.order) || 0) - (Number(b.fields?.order) || 0) || a.slug.localeCompare(b.slug)
const byDate = (a, b) => (b.fields?.date || '').localeCompare(a.fields?.date || '') || a.slug.localeCompare(b.slug)

export function RepoProvider({ token, onSignOut, children }) {
  const gh = useMemo(() => createGitHub({ token, repo: SETTINGS.repo }), [token])
  const [boot, setBoot] = useState({ phase: 'loading' })
  const [snap, setSnap] = useState(null)
  const snapRef = useRef(null)
  const [pictureTick, setPictureTick] = useState(0)
  const pics = useRef({ bySha: new Map(), resolved: new Map(), pending: new Map(), dims: new Map() }).current
  const limit = useRef(limiter(4)).current

  const branch = boot.branch

  useEffect(() => {
    let live = true
    ;(async () => {
      try {
        const [user, repository] = await Promise.all([gh.user(), gh.repository()])
        const b = SETTINGS.branch || repository.default_branch
        const s = await loadSnapshot(gh, b, isContentText)
        if (!live) return
        snapRef.current = s
        setSnap(s)
        setBoot({ phase: 'ready', user, repository, branch: b })
      } catch (error) {
        if (live) setBoot({ phase: 'error', error })
      }
    })()
    return () => {
      live = false
    }
  }, [gh])

  const refresh = useCallback(async () => {
    if (!branch) return snapRef.current
    const next = await loadSnapshot(gh, branch, isContentText, snapRef.current)
    if (next !== snapRef.current) {
      snapRef.current = next
      setSnap(next)
    }
    return next
  }, [gh, branch])

  // Pick up changes another person made when the tab is used again.
  useEffect(() => {
    if (boot.phase !== 'ready') return undefined
    let last = Date.now()
    const onFocus = () => {
      if (Date.now() - last < 30_000) return
      last = Date.now()
      refresh().catch(() => {})
    }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [boot.phase, refresh])

  // ---------- pictures ----------

  const exists = useCallback((url) => !!url && (pics.pending.has(url) || !!snapRef.current?.files.has(`public${url}`)), [pics, snap])

  /** Registers a picture chosen in an editor but not saved yet, so previews can show it. */
  const addPending = useCallback(
    (url, picture) => {
      const objectUrl = URL.createObjectURL(new Blob([picture.bytes], { type: picture.type }))
      pics.pending.set(url, { ...picture, url, objectUrl })
      pics.resolved.set(url, objectUrl)
      pics.dims.set(url, { width: picture.width, height: picture.height })
      setPictureTick((t) => t + 1)
      return objectUrl
    },
    [pics],
  )

  /** The address to show a site picture from, loading it from GitHub the first time. */
  const pictureUrl = useCallback(
    (url) => {
      if (!url) return Promise.resolve(null)
      const pending = pics.pending.get(url)
      if (pending) return Promise.resolve(pending.objectUrl)
      const sha = snapRef.current?.files.get(`public${url}`)?.sha
      if (!sha) return Promise.resolve(null)
      if (!pics.bySha.has(sha)) {
        // A few at a time rather than all at once.
        const job = limit(() => gh.blobBytes(sha)).then((bytes) => URL.createObjectURL(new Blob([bytes], { type: mimeOf(url) })))
        pics.bySha.set(sha, job)
        job.then(
          (objectUrl) => {
            pics.resolved.set(url, objectUrl)
            setPictureTick((t) => t + 1)
          },
          () => pics.bySha.delete(sha),
        )
      }
      return pics.bySha.get(sha)
    },
    [gh, pics],
  )
  const peekPicture = useCallback((url) => pics.resolved.get(url), [pics])
  const noteDims = useCallback(
    (url, width, height) => {
      const old = pics.dims.get(url)
      if (old && old.width === width && old.height === height) return
      pics.dims.set(url, { width, height })
      setPictureTick((t) => t + 1)
    },
    [pics],
  )
  const dims = useCallback((url) => pics.dims.get(url) || null, [pics, pictureTick])

  // ---------- content ----------

  const data = useMemo(() => {
    if (!snap) return null
    const pick = (dir, read) =>
      [...snap.texts]
        .filter(([p]) => p.startsWith(`${dir}/`) && p.endsWith('.md'))
        .map(([p, t]) => ({ ...read(p, t), sha: snap.files.get(p)?.sha ?? null }))
    const partnersText = snap.texts.get(PARTNERS_FILE) ?? ''
    return {
      posts: pick(DIRS.post, readPost).sort(byDate),
      people: pick(DIRS.person, readPerson).sort(byOrder),
      jobs: pick(DIRS.job, readJob).sort(byOrder),
      partners: { ...readPartnersFile(partnersText), text: partnersText, sha: snap.files.get(PARTNERS_FILE)?.sha ?? null },
    }
  }, [snap])

  /**
   * What a save would do besides the files themselves: which new pictures are really used (one chosen
   * and then replaced before saving is left out) and which uploaded pictures nothing uses any more.
   * texts: { path: text, or null to delete }.
   */
  const planSave = useCallback(
    (texts, uploads = []) => {
      const s = snapRef.current
      const after = new Map(s.texts)
      for (const [p, t] of Object.entries(texts)) (t == null ? after.delete(p) : after.set(p, t))
      const used = new Set()
      for (const t of after.values()) for (const u of uploadsIn(t)) used.add(u)
      return {
        uploads: uploads.filter((u) => used.has(u)),
        unused: unusedAfter(s.texts, after, SETTINGS.protectedUploads).filter((u) => s.files.has(`public${u}`)),
      }
    },
    [snap],
  )

  /**
   * Saves as one commit. texts: { path: text | null }. uploads: addresses of pending pictures to include.
   * base: { path: sha | null } the version each edited file had when editing started (null: a new file).
   */
  const save = useCallback(
    async ({ message, texts, uploads = [], base = {} }) => {
      const s = snapRef.current
      const plan = planSave(texts, uploads)
      const changes = [
        ...Object.entries(texts).map(([path, text]) => (text == null ? { path, remove: true, expect: path in base ? base[path] : s.files.get(path)?.sha } : { path, text, expect: path in base ? base[path] : (s.files.get(path)?.sha ?? null) })),
        ...plan.uploads.map((url) => ({ path: `public${url}`, bytes: pics.pending.get(url).bytes, expect: null })),
        ...plan.unused.map((url) => ({ path: `public${url}`, remove: true, expect: s.files.get(`public${url}`)?.sha })),
      ]
      await gh.commit({ branch, snapshot: s, message, changes })
      const next = await loadSnapshot(gh, branch, isContentText, s)
      for (const url of plan.uploads) {
        const sha = next.files.get(`public${url}`)?.sha
        const p = pics.pending.get(url)
        if (sha && p) pics.bySha.set(sha, Promise.resolve(p.objectUrl))
        pics.pending.delete(url)
      }
      snapRef.current = next
      setSnap(next)
      return { ...plan, snapshot: next }
    },
    [gh, branch, planSave, pics],
  )

  const value = useMemo(
    () => ({
      settings: SETTINGS,
      gh,
      boot,
      branch,
      snap,
      data,
      refresh,
      save,
      planSave,
      exists,
      addPending,
      pictureUrl,
      peekPicture,
      noteDims,
      dims,
      pictureTick,
      signOut: onSignOut,
    }),
    [gh, boot, branch, snap, data, refresh, save, planSave, exists, addPending, pictureUrl, peekPicture, noteDims, dims, pictureTick, onSignOut],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

/** A site picture's displayable address, or null while it loads or if it is missing. */
export function usePicture(url) {
  const { pictureUrl, peekPicture } = useRepo()
  const [src, setSrc] = useState(() => peekPicture(url) || null)
  useEffect(() => {
    let live = true
    setSrc(peekPicture(url) || null)
    pictureUrl(url).then(
      (s) => live && setSrc(s),
      () => live && setSrc(null),
    )
    return () => {
      live = false
    }
  }, [url, pictureUrl, peekPicture])
  return src
}

/** Starts loading every picture in a list, so previews built from peekPicture fill in. */
export function useLoadPictures(urls) {
  const { pictureUrl, pictureTick } = useRepo()
  const key = urls.join('\n')
  useEffect(() => {
    pool(urls, 4, (u) => pictureUrl(u).catch(() => null))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, pictureUrl])
  return pictureTick
}
