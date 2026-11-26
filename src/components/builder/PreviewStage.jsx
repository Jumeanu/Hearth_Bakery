import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import BakeryVisual, { BitIcon } from '../visuals/BakeryVisual'
import Floaters from '../home/Floaters'
import AnimatedNumber from '../ui/AnimatedNumber'
import { useI18n } from '../../i18n'

// A gentle, different pose per step so every scroll visibly moves the product.
const POSES = [
  { rotate: 0, scale: 1, x: 0 },
  { rotate: -4, scale: 1.04, x: -10 },
  { rotate: 3, scale: 1.02, x: 12 },
  { rotate: -2, scale: 1.06, x: 0 },
  { rotate: 4, scale: 1, x: -8 },
]

export default function PreviewStage({ product, sel, stage, index, total, label, price, fly, compact }) {
  const { t } = useI18n()
  const mx = useMotionValue(0), my = useMotionValue(0)
  const smx = useSpring(mx, { stiffness: 35, damping: 14 }), smy = useSpring(my, { stiffness: 35, damping: 14 })
  const final = stage === 'final'
  const intro = stage === 'intro'
  const pose = final ? { rotate: 0, scale: 0.94, x: 0 } : POSES[Math.max(0, index) % POSES.length]

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const b = e.currentTarget.getBoundingClientRect()
        mx.set(((e.clientX - b.left) / b.width) * 2 - 1)
        my.set(((e.clientY - b.top) / b.height) * 2 - 1)
      }}
    >
      {/* background layer */}
      <div className="absolute inset-0" aria-hidden>
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            className={`aspect-square rounded-full ${compact ? 'h-[82%]' : 'w-[78%] max-w-[640px]'}`}
            style={{ background: `var(--accent-${product.type})` }}
            animate={{ opacity: final ? 0.42 : 0.26, scale: final ? 1.08 : 1 }}
            transition={{ duration: 1.2 }}
          />
        </div>
        {!compact && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="aspect-square w-[96%] max-w-[780px] rounded-full border border-beige/60" />
          </div>
        )}
      </div>
      {!compact && <Floaters kinds={product.floaters} mx={smx} my={smy} density={12} />}

      {/* product */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div className={`relative ${compact ? 'h-[96%] aspect-square' : 'w-[min(86%,600px)]'}`} animate={pose} transition={{ type: 'spring', stiffness: 40, damping: 14 }}>
          <motion.div style={{ x: smx, y: smy }}>
            <div className="float-slow">
              {/* plinth */}
              <div className="absolute inset-x-[14%] bottom-[19%] h-[9%] rounded-[50%] bg-highlight/70 shadow-[inset_0_-6px_14px_rgba(58,41,34,.05)]" />
              <AnimatePresence>
                {intro && (
                  <motion.div key="canvas" className="absolute inset-[22%] flex items-center justify-center rounded-full border border-dashed border-cocoa/25" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.8 }}>
                    <span className="eyebrow text-cocoa/40">{t('Your canvas')}</span>
                  </motion.div>
                )}
              </AnimatePresence>
              <motion.div animate={{ opacity: intro ? 0 : 1, scale: intro ? 0.85 : 1, y: intro ? 30 : 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
                <BakeryVisual type={product.type} selections={sel} stage={intro ? 'intro' : stage} className="w-full" />
              </motion.div>
            </div>
          </motion.div>
          <FlyIn fly={fly} />
          {final && <Sparkles />}
        </motion.div>
      </div>

      {/* step indicator */}
      <div className={`absolute left-5 ${compact ? 'top-3' : 'top-24 md:left-8'}`}>
        <div className="flex items-baseline gap-1.5 font-serif text-cocoa">
          <Roll value={intro ? '00' : final ? String(total).padStart(2, '0') : String(index + 1).padStart(2, '0')} className={compact ? 'text-2xl' : 'text-4xl'} />
          <span className="text-sm text-cocoa/40">/ {String(total).padStart(2, '0')}</span>
        </div>
        <AnimatePresence mode="wait">
          <motion.p key={label} className="eyebrow mt-1" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
            {label}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* progress rail */}
      <div className={`absolute ${compact ? 'right-5 top-5 flex-row' : 'right-6 top-1/2 -translate-y-1/2 flex-col md:right-8'} flex gap-2`} aria-hidden>
        {[...Array(total)].map((_, i) => (
          <span key={i} className={`rounded-full transition-all duration-500 ${compact ? 'h-1 w-3' : 'h-3 w-1'} ${i <= index || final ? 'bg-cocoa' : 'bg-cocoa/15'} ${i === index && !final ? (compact ? '!w-6' : '!h-6') : ''}`} />
        ))}
      </div>

      {/* price + pieces */}
      <div className={`absolute flex items-end justify-between ${compact ? 'inset-x-5 bottom-3' : 'inset-x-6 bottom-8 md:inset-x-8'}`}>
        <div className="rounded-full border border-line bg-highlight/85 px-4 py-2 backdrop-blur">
          <span className="mr-2 text-[10px] font-semibold uppercase tracking-[.16em] text-cocoa/50">{t('Total')}</span>
          <AnimatedNumber value={price.total} className="font-serif text-lg text-cocoa" />
        </div>
        {price.pieces > 1 && (
          <motion.span key={price.pieces} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-full bg-cocoa px-3 py-1.5 font-serif text-sm text-highlight">
            × {price.pieces}
          </motion.span>
        )}
      </div>
    </div>
  )
}

function Roll({ value, className }) {
  return (
    <span className={`relative inline-flex h-[1.1em] overflow-hidden leading-none ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={value} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '-100%' }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="tabular-nums">
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/** "You just added this ingredient" — bit flies from the options side into the bake. */
function FlyIn({ fly }) {
  const [items, setItems] = useState([])
  useEffect(() => {
    if (!fly?.kind) return
    const k = fly.key
    setItems((s) => [...s.slice(-4), { ...fly, k, from: [-60 - Math.random() * 20, -30 + Math.random() * 60] }])
    const t = setTimeout(() => setItems((s) => s.filter((x) => x.k !== k)), 1300)
    return () => clearTimeout(t)
  }, [fly])
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {items.map((it) => (
        <motion.div
          key={it.k}
          className="absolute left-1/2 top-1/2 -ml-6 -mt-6"
          initial={{ x: `${it.from[0]}vw`, y: `${it.from[1]}vh`, scale: 1.6, opacity: 0, rotate: -40 }}
          animate={{ x: 0, y: -20, scale: 0.4, opacity: [0, 1, 1, 0], rotate: 20 }}
          transition={{ duration: 1.1, ease: [0.5, 0, 0.2, 1] }}
        >
          {it.kind === 'swatch' ? <span className="block h-12 w-12 rounded-full shadow-soft" style={{ background: it.swatch }} /> : <BitIcon kind={it.kind} size={48} />}
        </motion.div>
      ))}
    </div>
  )
}

function Sparkles() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {[...Array(8)].map((_, i) => (
        <motion.span
          key={i}
          className="absolute h-1.5 w-1.5 rounded-full bg-terracotta/60"
          style={{ left: `${20 + ((i * 37) % 60)}%`, top: `${18 + ((i * 23) % 50)}%` }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 1.4, 0], opacity: [0, 1, 0] }}
          transition={{ duration: 1.6, delay: 0.3 + i * 0.12 }}
        />
      ))}
    </div>
  )
}
