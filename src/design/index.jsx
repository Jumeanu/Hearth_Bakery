import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { applyDesign, normalize } from './tokens'

/**
 * Design state.
 * - Published on claude.ai: the design lives in the artifact's shared `db`
 *   (doc `site/design`), so everyone who opens the link sees it. Only the owner
 *   and Editors can write it (rule declared at publish), and only they see the editor.
 * - Anywhere else (local dev, no runtime): saved in this browser's LocalStorage.
 *   A public static build sets VITE_DESIGN_EDITOR=off so visitors never see the editor.
 */
const LOCAL = 'hearth:design'
const DOC = 'site/design'
const readLocal = () => {
  try {
    return JSON.parse(localStorage.getItem(LOCAL) || 'null')
  } catch {
    return null
  }
}
const writeLocal = (d) => {
  try {
    localStorage.setItem(LOCAL, JSON.stringify(d))
  } catch {
    /* ignore */
  }
}

const Ctx = createContext(null)

export function DesignProvider({ children }) {
  const hasRuntime = typeof window !== 'undefined' && !!window.claude?.use
  const [saved, setSaved] = useState(() => normalize(readLocal()))
  const [draft, setDraft] = useState(null)
  const editorOff = import.meta.env.VITE_DESIGN_EDITOR === 'off'
  const [canEdit, setCanEdit] = useState(!hasRuntime && !editorOff)
  const [shared, setShared] = useState(false)
  const [open, setOpen] = useState(false)
  const dbRef = useRef(null)
  const design = draft ?? saved

  useLayoutEffect(() => applyDesign(design), [design])

  useEffect(() => {
    if (!hasRuntime) return
    let alive = true
    let unsub
    ;(async () => {
      const user = await window.claude.use('user')
      if (user && alive) {
        const edit = (await user.isOwner()) || (await user.canEdit())
        if (alive) setCanEdit(!!edit)
      }
      const db = await window.claude.use('db')
      if (!db || !alive) return
      dbRef.current = db
      setShared(true)
      unsub = db.doc(DOC).onSnapshot(
        (snap) => {
          const d = snap.data()?.design
          if (d) {
            const n = normalize(d)
            setSaved(n)
            writeLocal(n) // per-viewer cache → faster first paint next visit
          }
        },
        () => {},
      )
    })()
    return () => {
      alive = false
      unsub?.()
    }
  }, [hasRuntime])

  const startEditing = useCallback(() => {
    setDraft((d) => d ?? structuredClone(saved))
    setOpen(true)
  }, [saved])

  const update = useCallback((fn) => setDraft((d) => normalize(fn(structuredClone(d ?? saved)))), [saved])

  const save = useCallback(async () => {
    const d = draft ?? saved
    if (dbRef.current) await dbRef.current.doc(DOC).set({ design: d, updatedAt: Date.now() })
    writeLocal(d)
    setSaved(d)
    setDraft(null)
  }, [draft, saved])

  const discard = useCallback(() => {
    setDraft(null)
    setOpen(false)
  }, [])

  const value = useMemo(
    () => ({ design, saved, draft, dirty: !!draft && JSON.stringify(draft) !== JSON.stringify(saved), canEdit, shared, open, setOpen, startEditing, update, save, discard, setDraft }),
    [design, saved, draft, canEdit, shared, open, startEditing, update, save, discard],
  )
  return (
    <Ctx.Provider value={value}>
      <MotionConfig reducedMotion={design.motion === 'calm' ? 'always' : 'user'}>{children}</MotionConfig>
    </Ctx.Provider>
  )
}

export const useDesign = () => useContext(Ctx)
