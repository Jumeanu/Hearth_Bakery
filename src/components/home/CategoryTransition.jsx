import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { getProduct } from '../../lib/config'
import { PHOTOS } from '../../data/photos'
import { useI18n, pname } from '../../i18n'

/** The clicked poster's colour floods the screen, then the builder opens underneath. */
export default function CategoryTransition({ state, onCovered, onDone }) {
  const [leaving, setLeaving] = useState(false)
  const { lang } = useI18n()
  useEffect(() => {
    if (!state) return
    setLeaving(false)
    const timers = [setTimeout(onCovered, 850), setTimeout(() => setLeaving(true), 1050), setTimeout(onDone, 1500)]
    return () => timers.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state])

  const p = state && getProduct(state.type)
  return (
    <AnimatePresence>
      {state && !leaving && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-hidden"
          style={{ background: `var(--accent-${p.type})`, color: `var(--on-${p.type})` }}
          initial={{ clipPath: `circle(0px at ${state.x}px ${state.y}px)` }}
          animate={{ clipPath: `circle(150vmax at ${state.x}px ${state.y}px)` }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
        >
          <span className="poster-type absolute left-[5vw] top-[8vh] whitespace-nowrap text-[13vw]">{pname(lang, p)}</span>
          <img src={PHOTOS[p.type]?.src} alt="" className="cutout relative mt-[20vh] max-h-[58vh] w-[min(80vw,720px)] -rotate-6 object-contain" />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
