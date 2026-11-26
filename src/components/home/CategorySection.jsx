import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { PRODUCTS } from '../../data/products'
import BakeryVisual from '../visuals/BakeryVisual'
import SplitText from '../ui/SplitText'
import { useInventory } from '../../store/store'
import { baht } from '../../lib/domain'
import { stagesOf } from '../../lib/config'
import { useI18n, pname, L } from '../../i18n'

// Editorial, offset layout — sizes, offsets and tilts vary per card.
const LAYOUT = [
  { span: 'lg:col-span-5', h: 'lg:h-[520px]', off: 'lg:mt-0', tilt: -1.2 },
  { span: 'lg:col-span-4', h: 'lg:h-[430px]', off: 'lg:mt-24', tilt: 1 },
  { span: 'lg:col-span-3', h: 'lg:h-[380px]', off: 'lg:mt-8', tilt: -0.6 },
  { span: 'lg:col-span-3', h: 'lg:h-[380px]', off: 'lg:-mt-10', tilt: 0.8 },
  { span: 'lg:col-span-4', h: 'lg:h-[440px]', off: 'lg:mt-6', tilt: -1 },
  { span: 'lg:col-span-5', h: 'lg:h-[460px]', off: 'lg:-mt-16', tilt: 0.6 },
  { span: 'lg:col-span-4', h: 'lg:h-[420px]', off: 'lg:mt-4', tilt: 1.1 },
  { span: 'lg:col-span-5', h: 'lg:h-[480px]', off: 'lg:-mt-8', tilt: -0.8 },
  { span: 'lg:col-span-3', h: 'lg:h-[380px]', off: 'lg:mt-20', tilt: 0.9 },
]

export default function CategorySection({ onPick }) {
  const { t, lang } = useI18n()
  return (
    <section id="bakery" className="relative scroll-mt-20 px-4 pb-24 pt-10 md:px-10 md:pb-36">
      <div className="mx-auto max-w-7xl">
        <div className="mb-14 grid gap-6 md:mb-24 md:grid-cols-[1.3fr_1fr] md:items-end">
          <h2 className="display text-[13vw] md:text-[7.2vw] lg:text-[5.6rem]">
            <SplitText key={lang + 'a'} text={t('What are you')} whileInView />
            <br />
            <SplitText key={lang + 'b'} text={t('baking today?')} whileInView delay={0.15} className="italic text-terracotta" />
          </h2>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 }} className="md:pb-4">
            <p className="max-w-sm text-[15px] leading-relaxed text-cocoa/70">{t('Choose your bakery and make it yours. Nine bakes, each with its own story — and every choice changes what comes out of our oven.')}</p>
            <p className="eyebrow mt-6">{t('09 bakes · pre-order round open')}</p>
          </motion.div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-12 lg:gap-7">
          {PRODUCTS.map((p, i) => (
            <CategoryCard key={p.type} p={p} i={i} layout={LAYOUT[i]} onPick={onPick} />
          ))}
        </div>
      </div>
    </section>
  )
}

function CategoryCard({ p, i, layout, onPick }) {
  const inv = useInventory(p.type)
  const { t, lang } = useI18n()
  const disabled = !inv.open || inv.soldOut
  const story = p.steps.filter((s) => s.kind !== 'quantity' && s.id !== 'size').map((s) => L(lang, s)).filter((x, i, a) => a.indexOf(x) === i).slice(0, 5)
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 50, rotate: 0 }}
      whileInView={{ opacity: 1, y: 0, rotate: layout.tilt }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.9, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -8, rotate: 0 }}
      onClick={(e) => onPick(p.type, { x: e.clientX, y: e.clientY })}
      className={`group relative flex h-[268px] flex-col overflow-hidden rounded-card border border-line bg-highlight p-4 text-left shadow-[0_1px_0_rgba(58,41,34,.03)] transition-shadow duration-500 hover:shadow-lift sm:h-[360px] sm:p-6 ${layout.span} ${layout.h} ${layout.off} ${i % 2 ? 'mt-8 lg:mt-0' : ''}`}
      style={{ '--accent': `var(--accent-${p.type})` }}
      aria-label={t('Create your own {name}', { name: pname(lang, p) })}
    >
      <div className="flex items-start justify-between">
        <span className="font-serif text-xs text-cocoa/40">{String(i + 1).padStart(2, '0')}</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-cocoa/60 transition-all duration-500 group-hover:rotate-45 group-hover:border-cocoa group-hover:bg-cocoa group-hover:text-highlight">
          <ArrowUpRight size={15} />
        </span>
      </div>
      <div className="relative -mx-2 flex min-h-0 flex-1 items-center justify-center py-1">
        <div className="absolute aspect-square h-[86%] max-w-[86%] rounded-full opacity-40 transition-transform duration-700 group-hover:scale-110" style={{ background: `var(--accent-${p.type})` }} />
        <div className="relative aspect-square h-full max-w-full transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-2 group-hover:scale-[1.07]">
          <BakeryVisual type={p.type} className="h-full w-full" />
        </div>
      </div>
      <div className="relative">
        <div className="flex items-end justify-between gap-2">
          <h3 className="display text-[22px] sm:text-[30px]">{pname(lang, p)}</h3>
          <span className="hidden pb-1 text-xs text-cocoa/50 sm:block">{t('from {price}', { price: baht(p.basePrice) })}</span>
        </div>
        <p className="mt-1 hidden text-[13px] leading-snug text-cocoa/60 sm:block">{L(lang, p, 'description')}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-semibold uppercase tracking-[.14em]">
          {disabled ? (
            <span className="text-terracotta">{t(inv.open ? 'Sold out' : 'Pre-order closed')}</span>
          ) : (
            <span className="text-cocoa/50">
              {t('{n} / {q} left', { n: inv.remaining, q: inv.quota })}
            </span>
          )}
          <span className="hidden text-cocoa/35 lg:inline">{story.join(' → ')}</span>
        </div>
      </div>
    </motion.button>
  )
}
