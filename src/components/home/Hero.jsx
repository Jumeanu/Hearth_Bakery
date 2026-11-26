import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import BakeryVisual from '../visuals/BakeryVisual'
import Floaters from './Floaters'
import SplitText from '../ui/SplitText'
import { go } from '../../lib/router'
import { useI18n } from '../../i18n'
import { useDesign } from '../../design'

const SHOWCASE = [
  { type: 'cake', sel: { base: 'chocolate', filling: 'strawberry', cream: 'fresh', topping: ['strawberry', 'blueberry'], size: '3lb' } },
  { type: 'macaron', sel: { shell: 'strawberry', color: 'blush', filling: 'jam', decoration: 'gold', qty: 'q6' } },
  { type: 'croissant', sel: { dough: 'classic', filling: 'almond', topping: ['almond', 'sugar'], qty: 'q1' } },
  { type: 'donut', sel: { dough: 'original', filling: 'custard', glaze: 'strawberry', topping: ['sprinkles'], qty: 'q1' } },
]

export default function Hero({ onCreate }) {
  const ref = useRef(null)
  const { t, lang } = useI18n()
  const c = useDesign().design.copy[lang]
  const [i, setI] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  // product travels: scale down, rotate, drift right — text moves the opposite way
  const scale = useTransform(p, [0, 1], [1, 0.62])
  const rotate = useTransform(p, [0, 1], [0, -18])
  const px = useTransform(p, [0, 1], ['0vw', '22vw'])
  const py = useTransform(p, [0, 1], ['0vh', '16vh'])
  const ty = useTransform(p, [0, 0.6], ['0vh', '-22vh'])
  const to = useTransform(p, [0, 0.45], [1, 0])
  const ly = useTransform(p, [0.35, 0.9], ['8vh', '0vh'])
  const lo = useTransform(p, [0.35, 0.75], [0, 1])
  const bgY = useTransform(p, [0, 1], ['0%', '-12%'])

  const mx = useMotionValue(0), my = useMotionValue(0)
  const smx = useSpring(mx, { stiffness: 40, damping: 14 }), smy = useSpring(my, { stiffness: 40, damping: 14 })
  const tiltX = useTransform(smy, (v) => v * -6), tiltY = useTransform(smx, (v) => v * 8)

  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % SHOWCASE.length), 4200)
    return () => clearInterval(t)
  }, [])

  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return
    mx.set((e.clientX / window.innerWidth) * 2 - 1)
    my.set((e.clientY / window.innerHeight) * 2 - 1)
  }

  const cur = SHOWCASE[i]
  return (
    <section ref={ref} className="relative h-[190vh]" onPointerMove={onMove}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* background: soft shapes */}
        <motion.div className="absolute inset-0" style={{ y: bgY }} aria-hidden>
          <div className="absolute left-1/2 top-[52%] h-[78vmin] w-[78vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cream/70" />
          <div className="absolute left-1/2 top-[52%] h-[100vmin] w-[100vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-beige/50" />
          <div className="absolute left-[8%] top-[18%] h-40 w-40 rounded-full bg-[#F1E0D3]/60 blur-2xl" />
        </motion.div>
        <Floaters kinds={['flour', 'wheat', 'strawberry', 'butter', 'sugar', 'almond', 'blueberry', 'chocolate']} mx={smx} my={smy} density={15} />

        {/* product */}
        <motion.div className="absolute inset-0 flex items-center justify-center" style={{ x: px, y: py, scale, rotate }}>
          <motion.div className="relative mt-[30vh] w-[min(74vw,500px)] md:mt-[30vh] md:w-[min(46vw,520px)]" style={{ rotateX: tiltX, rotateY: tiltY, transformPerspective: 900 }}>
            <div className="float-slow">
              <AnimatePresence mode="popLayout">
                <motion.div key={cur.type} initial={{ opacity: 0, scale: 0.85, rotate: -8, y: 30 }} animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }} exit={{ opacity: 0, scale: 1.08, rotate: 6, y: -20 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}>
                  <BakeryVisual type={cur.type} selections={cur.sel} className="w-full" />
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>

        {/* typography */}
        <motion.div className="relative z-10 flex h-full flex-col items-center px-5 pt-[14vh] text-center md:pt-[13vh]" style={{ y: ty, opacity: to }}>
          <motion.p className="eyebrow" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            {t('Baked just for you · Homemade pre-order')}
          </motion.p>
          <h1 className="display mt-5 text-[17vw] sm:text-[12vw] lg:text-[9vw]">
            <SplitText key={lang + 'a' + c.heroA} text={c.heroA || t('Make it')} delay={0.25} />
            <br />
            <SplitText key={lang + 'b' + c.heroB} text={c.heroB || t('yours.')} delay={0.45} className="italic text-terracotta" />
          </h1>
          <p className="mt-4 max-w-[280px] text-[14px] leading-relaxed text-cocoa/70 sm:hidden">{c.heroSub || t('Build a bakery that tastes like you — one choice at a time.')}</p>
        </motion.div>

        <motion.div className="absolute inset-x-0 bottom-[5vh] z-10 flex flex-col items-center gap-3 px-5 sm:flex-row sm:justify-center" style={{ opacity: to }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.05 }}>
          <p className="hidden max-w-xs text-center text-[14px] leading-relaxed text-cocoa/70 sm:block sm:mb-0 sm:mr-6 sm:max-w-[260px] sm:text-left">{c.heroSub || t('Build a bakery that tastes like you — one delicious choice at a time.')}</p>
          <button className="btn-primary w-full sm:w-auto" onClick={onCreate}>
            {t('Create your bake')}
          </button>
          <button className="btn-ghost w-full bg-highlight/60 backdrop-blur sm:w-auto" onClick={() => go('/bakery')}>
            {t('Explore bakery')}
          </button>
        </motion.div>

        {/* mid-pin line */}
        <motion.div className="pointer-events-none absolute inset-x-0 top-[26vh] z-10 px-6 md:left-[8vw] md:right-auto md:top-[34vh] md:max-w-xl md:px-0" style={{ opacity: lo, y: ly }}>
          <p className="eyebrow">{t('Choose · Create · Bake')}</p>
          <p className="display mt-4 text-[11vw] normal-case md:text-6xl">
            {t('From an empty canvas')}
            <br />
            <span className="italic text-terracotta">{t('to your finished bake.')}</span>
          </p>
        </motion.div>

        <motion.div className="absolute bottom-6 right-6 hidden items-center gap-2 text-[11px] uppercase tracking-label text-cocoa/50 md:flex" style={{ opacity: to }}>
          {t('Scroll')} <ArrowDown size={14} className="animate-bounce" />
        </motion.div>
      </div>
    </section>
  )
}
