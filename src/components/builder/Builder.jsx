import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowLeft, Minus, Plus, ShoppingBag } from 'lucide-react'
import { getProduct, defaultSelections, priceOf, titleOf, summaryOf, makeCartItem, findOption, validateSelections } from '../../lib/config'
import { baht } from '../../lib/domain'
import { useInventory, useStore } from '../../store/store'
import { go } from '../../lib/router'
import OptionPicker from './OptionPicker'
import PreviewStage from './PreviewStage'
import SplitText from '../ui/SplitText'
import AnimatedNumber from '../ui/AnimatedNumber'
import { useI18n, L, pname } from '../../i18n'

/**
 * Scroll-driven "Create Your Own" experience.
 * Sections are generated from product.steps; the active section (IntersectionObserver)
 * drives the preview stage. Nothing here knows about a specific product.
 */
export default function Builder({ type }) {
  const product = getProduct(type)
  const [sel, setSel] = useState(() => defaultSelections(product))
  const [active, setActive] = useState(-1) // -1 = intro
  const [fly, setFly] = useState(null)
  const refs = useRef([])
  const desktop = useMedia('(min-width: 1024px)')
  const { t, lang } = useI18n()

  const sections = useMemo(() => [...product.steps, { id: 'final', kind: 'final', stage: 'final', label: 'Ready' }], [product])
  const steps = product.steps.length
  const price = priceOf(product, sel, lang)
  const stage = active < 0 ? 'intro' : sections[active].stage
  const label = active < 0 ? t('Empty canvas') : active >= steps ? t('Your {name}', { name: pname(lang, product) }) : L(lang, sections[active])

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 1023px)').matches
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number(e.target.dataset.index))
      },
      { rootMargin: mobile ? '-62% 0px -30% 0px' : '-48% 0px -48% 0px' },
    )
    refs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [sections])

  const scrollTo = (i) => refs.current[i]?.scrollIntoView({ behavior: 'smooth', block: window.innerWidth < 1024 ? 'start' : 'center' })

  const choose = useCallback(
    (step) => (value, opt) => {
      setSel((s) => ({ ...s, [step.id]: value }))
      if (step.kind === 'message' && !opt) return // typing: no fly-in per keystroke
      const o = opt ?? (step.kind !== 'multi' && step.kind !== 'message' ? findOption(step, value) : null)
      if (o) setFly({ key: Date.now(), kind: o.bit ?? (o.swatch ? 'swatch' : null), swatch: o.swatch })
    },
    [],
  )

  return (
    <div className="relative" style={{ '--accent': `var(--accent-${product.type})` }}>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        {/* preview (top on mobile, sticky right on desktop) */}
        <div className="sticky top-[68px] z-20 h-[40svh] border-b border-line bg-paper/95 backdrop-blur lg:order-2 lg:top-0 lg:h-screen lg:border-b-0 lg:border-l lg:bg-transparent lg:backdrop-blur-0">
          <PreviewStage compact={!desktop} product={product} sel={sel} stage={stage} index={Math.min(active, steps - 1)} total={steps} label={label} price={price} fly={fly} />
        </div>

        {/* story column */}
        <div className="relative lg:order-1">
          <Intro product={product} onStart={() => scrollTo(0)} />
          {sections.map((s, i) => (
            <section
              key={s.id}
              ref={(el) => (refs.current[i] = el)}
              data-index={i}
              className={`flex scroll-mt-[calc(40svh+80px)] flex-col justify-center px-5 py-16 sm:px-10 lg:scroll-mt-0 lg:px-14 xl:px-20 ${s.kind === 'final' ? 'min-h-[100svh] lg:min-h-screen lg:py-28' : 'min-h-[78svh] lg:min-h-screen'}`}
            >
              {s.kind === 'final' ? (
                <FinalReveal product={product} sel={sel} price={price} />
              ) : (
                <StepBody step={s} i={i} total={steps} active={active === i} value={sel[s.id]} onChange={choose(s)} accent={`var(--accent-${product.type})`} onNext={() => scrollTo(i + 1)} last={i === steps - 1} />
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

function useMedia(q) {
  const [m, setM] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [q])
  return m
}

function Intro({ product, onStart }) {
  const { t, lang } = useI18n()
  const chain = product.steps.filter((s) => s.kind !== 'quantity').map((s) => L(lang, s))
  return (
    <div className="flex min-h-[60svh] flex-col justify-center px-5 pb-10 pt-16 sm:px-10 lg:min-h-screen lg:px-14 lg:pt-28 xl:px-20">
      <button onClick={() => go('/bakery')} className="mb-10 inline-flex w-fit items-center gap-2 text-[11px] font-semibold uppercase tracking-label text-cocoa/50 hover:text-cocoa">
        <ArrowLeft size={14} /> {t('All bakes')}
      </button>
      <p className="eyebrow">{t('Create your own · {thai}', { thai: lang === 'th' ? product.name : product.thai })}</p>
      <h1 className="display mt-5 text-[13vw] sm:text-7xl xl:text-8xl">
        <SplitText key={lang + 'a'} text={t('Let’s build')} />
        <br />
        <SplitText key={lang + 'b'} text={t('your {name}.', { name: pname(lang, product) })} delay={0.2} className="italic" />
      </h1>
      <p className="mt-6 max-w-md text-[15px] leading-relaxed text-cocoa/65">{L(lang, product, 'tagline')} {t('Scroll — every step adds something to the bake on the right.')}</p>
      <div className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-2 text-[11px] font-semibold uppercase tracking-[.14em] text-cocoa/55">
        {chain.map((c, i) => (
          <span key={c + i} className="flex items-center gap-2">
            <span className="rounded-full border border-line bg-highlight px-3 py-1.5">{c}</span>
            {i < chain.length - 1 && <span className="text-cocoa/30">→</span>}
          </span>
        ))}
      </div>
      <button onClick={onStart} className="btn-primary mt-10 w-fit">
        {t('Begin')} <ArrowDown size={14} />
      </button>
    </div>
  )
}

function StepBody({ step, i, total, active, value, onChange, accent, onNext, last }) {
  const process = step.kind === 'process'
  const { t, lang } = useI18n()
  return (
    <motion.div animate={{ opacity: active ? 1 : 0.35 }} transition={{ duration: 0.5 }} className="max-w-xl">
      <p className="eyebrow flex items-center gap-3">
        <span className="font-serif text-base normal-case tracking-normal text-terracotta">{String(i + 1).padStart(2, '0')}</span>
        <span className="h-px w-8 bg-cocoa/20" />
        {L(lang, step)}
        {process && <span className="rounded-full bg-cream px-2 py-0.5 text-[9px] text-cocoa/60">{t('Process')}</span>}
      </p>
      <h2 className="display mt-5 text-[10.5vw] sm:text-6xl xl:text-7xl">
        <SplitText key={lang} text={L(lang, step, 'headline')} whileInView stagger={0.018} />
      </h2>
      <p className="mt-5 max-w-md text-[15px] leading-relaxed text-cocoa/65">{L(lang, step, 'subtitle')}</p>
      <div className="mt-9">
        {process ? <ProcessBar active={active} text={L(lang, step, 'process')} /> : <OptionPicker step={step} value={value} onChange={onChange} accent={accent} />}
      </div>
      <button onClick={onNext} className="mt-10 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-label text-cocoa/60 transition hover:gap-3 hover:text-cocoa">
        {t(last ? 'See your creation' : 'Next step')} <ArrowDown size={14} />
      </button>
      <span className="sr-only">
        Step {i + 1} of {total}
      </span>
    </motion.div>
  )
}

function ProcessBar({ active, text }) {
  const { t } = useI18n()
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!active || done) return
    const t = setTimeout(() => setDone(true), 2200)
    return () => clearTimeout(t)
  }, [active, done])
  return (
    <div className="max-w-sm">
      <div className="flex items-center justify-between text-xs text-cocoa/60">
        <span>{done ? t('Done') : `${text}…`}</span>
        <span className="tabular-nums">{done || active ? '' : t('Waiting')}</span>
      </div>
      <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-cocoa/10">
        <div className="h-full rounded-full bg-terracotta transition-[width] duration-[2200ms] ease-out" style={{ width: active || done ? '100%' : '0%' }} />
      </div>
    </div>
  )
}

function FinalReveal({ product, sel, price }) {
  const { dispatch, setCartOpen, toast } = useStore()
  const inv = useInventory(product.type)
  const { t, lang } = useI18n()
  const [qty, setQty] = useState(1)
  const title = titleOf(product, sel, lang)
  const summary = summaryOf(product, sel, { lang })
  const units = price.pieces * qty
  const blocked = !inv.open || inv.soldOut

  const add = () => {
    if (!inv.open) return toast(t('Pre-orders for this bake are closed'), 'error')
    const invalid = validateSelections(product, sel)
    if (invalid) return toast(t(invalid), 'error')
    if (units > inv.available) return toast(inv.available ? t('Only {n} left in this round', { n: inv.available }) : t('Sold out for this round'), 'error')
    const item = makeCartItem(product.type, sel, qty)
    dispatch({ type: 'cart/add', item })
    toast(t('{title} added to cart', { title }))
    setTimeout(() => setCartOpen(true), 250)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, margin: '-20%' }} transition={{ duration: 0.9 }} className="max-w-xl">
      <p className="eyebrow">{t('Final reveal')}</p>
      <h2 className="display mt-5 text-[14vw] sm:text-7xl xl:text-8xl">
        {lang === 'th' ? (
          <span className="italic text-terracotta">{t('Your {name}', { name: pname(lang, product) })}</span>
        ) : (
          <>
            Your <span className="italic text-terracotta">{product.name}.</span>
          </>
        )}
      </h2>
      <div className="mt-8 border-t border-line pt-6">
        <p className="font-serif text-3xl text-cocoa">{title}</p>
        <ul className="mt-3 space-y-1.5 text-[15px] text-cocoa/70">
          {summary.map((l) => (
            <li key={l} className="flex items-center gap-2.5">
              <span className="h-1 w-1 rounded-full bg-terracotta" />
              {l}
            </li>
          ))}
        </ul>
      </div>

      <dl className="mt-8 space-y-2 border-t border-line pt-6 text-sm">
        <Row k={t(price.pieces > 1 ? 'Base price / piece' : 'Base price')} v={baht(price.base)} />
        {price.lines.map((l) => (
          <Row key={l.label} k={l.label} v={`+${baht(l.price)}`} muted />
        ))}
        <Row k={t('Customizations')} v={`+${baht(price.custom)}`} />
        {price.pieces > 1 && <Row k={t('Pieces')} v={`× ${price.pieces}`} />}
        {qty > 1 && <Row k={t('Boxes')} v={`× ${qty}`} />}
        <div className="flex items-end justify-between border-t border-line pt-4">
          <dt className="eyebrow">{t('Total')}</dt>
          <dd className="font-serif text-5xl text-cocoa">
            <AnimatedNumber value={price.total * qty} />
          </dd>
        </div>
      </dl>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex h-[52px] items-center justify-between rounded-full border border-line bg-highlight px-2 sm:w-36">
          <button className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-cream" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label={t('Decrease')}>
            <Minus size={14} />
          </button>
          <span className="tabular-nums">{qty}</span>
          <button className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-cream" onClick={() => setQty((q) => q + 1)} aria-label={t('Increase')}>
            <Plus size={14} />
          </button>
        </div>
        <button className="btn-primary flex-1 py-4 text-[13px]" disabled={blocked} onClick={add}>
          <ShoppingBag size={16} /> {t(blocked ? (inv.open ? 'Sold out' : 'Pre-order closed') : 'Add to cart')}
        </button>
      </div>
      <QuotaBar inv={inv} />
    </motion.div>
  )
}

function QuotaBar({ inv }) {
  const { t } = useI18n()
  const pct = inv.quota ? Math.min(100, (inv.sold / inv.quota) * 100) : 100
  return (
    <div className="mt-6">
      <div className="flex justify-between text-xs text-cocoa/55">
        <span>{t('This pre-order round')}</span>
        <span className={inv.soldOut ? 'font-semibold text-terracotta' : ''}>{inv.soldOut ? t('SOLD OUT') : t('{n} / {q} remaining', { n: inv.remaining, q: inv.quota })}</span>
      </div>
      <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-cocoa/10">
        <motion.div className="h-full bg-sage" initial={{ width: 0 }} whileInView={{ width: `${pct}%` }} transition={{ duration: 1.2 }} />
      </div>
    </div>
  )
}

function Row({ k, v, muted }) {
  return (
    <div className={`flex justify-between ${muted ? 'pl-3 text-xs text-cocoa/45' : 'text-cocoa/70'}`}>
      <dt>{k}</dt>
      <dd className="tabular-nums">{v}</dd>
    </div>
  )
}
