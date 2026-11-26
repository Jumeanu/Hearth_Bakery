import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { getProduct } from '../../lib/config'
import BakeryVisual from '../visuals/BakeryVisual'
import { useI18n, pname } from '../../i18n'

/**
 * Full-screen category transition:
 * accent circle expands from the clicked card → "CAKE" → "LET'S BUILD YOUR CAKE." → builder.
 */
export default function CategoryTransition({ state, onCovered, onDone }) {
  const [phase, setPhase] = useState(0)
  const { t, lang } = useI18n()
  useEffect(() => {
    if (!state) return
    setPhase(0)
    const t1 = setTimeout(() => setPhase(1), 750)
    const t2 = setTimeout(() => onCovered(), 1500)
    const t3 = setTimeout(() => setPhase(2), 1650)
    const t4 = setTimeout(() => onDone(), 2300)
    return () => [t1, t2, t3, t4].forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state])

  const p = state && getProduct(state.type)
  return (
    <AnimatePresence>
      {state && phase < 2 && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-hidden"
          style={{ background: `var(--accent-${p.type})` }}
          initial={{ clipPath: `circle(0px at ${state.x}px ${state.y}px)` }}
          animate={{ clipPath: `circle(150vmax at ${state.x}px ${state.y}px)` }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="absolute inset-0 bg-paper/55" />
          <motion.div className="absolute w-[min(70vw,520px)] opacity-90" initial={{ scale: 0.6, y: 40, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 0.9 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}>
            <BakeryVisual type={p.type} />
          </motion.div>
          <div className="relative text-center">
            <AnimatePresence mode="wait">
              {phase === 0 ? (
                <motion.h2 key="name" className="display text-[18vw] md:text-[12vw]" initial={{ y: '40%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-30%', opacity: 0 }} transition={{ duration: 0.5 }}>
                  {pname(lang, p)}
                </motion.h2>
              ) : (
                <motion.h2 key="build" className="display px-6 text-[11vw] md:text-[6.5vw]" initial={{ y: '30%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.55 }}>
                  {t('Let’s build')}
                  <br />
                  {t('your {name}.', { name: pname(lang, p) })}
                </motion.h2>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
