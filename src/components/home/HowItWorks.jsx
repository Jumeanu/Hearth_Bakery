import { motion } from 'framer-motion'
import SplitText from '../ui/SplitText'
import { useI18n } from '../../i18n'

const WORDS = [
  { n: '01', w: 'Choose.', d: 'Pick one of nine bakes. Each has its own story and its own set of choices.' },
  { n: '02', w: 'Create.', d: 'Scroll through every step and watch your bake come together in real time.' },
  { n: '03', w: 'Bake.', d: 'We bake it by hand for your pickup day — and message you on LINE when it’s ready.' },
]
const FLOW = [
  { t: 'Pre-order', s: 'Design your bake, pick a day and a pickup round.' },
  { t: 'Pay by QR', s: 'Scan PromptPay and upload your slip.' },
  { t: 'We bake', s: 'Confirmed orders go straight into tomorrow’s production.' },
  { t: 'Pickup or delivery', s: 'A LINE message lands when it’s fresh out of the oven.' },
]

export default function HowItWorks() {
  const { t, lang } = useI18n()
  return (
    <section id="how" className="scroll-mt-20 border-t border-line bg-highlight/60 px-5 py-24 md:px-10 md:py-36">
      <div className="mx-auto max-w-7xl">
        <p className="eyebrow">{t('How it works')}</p>
        <div className="mt-10 grid gap-14 md:grid-cols-3 md:gap-10">
          {WORDS.map((x, i) => (
            <motion.div key={x.w} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12, duration: 0.8 }}>
              <span className="font-serif text-sm text-terracotta">{x.n}</span>
              <h3 className="display mt-3 text-6xl md:text-7xl">
                <SplitText key={lang} text={t(x.w)} whileInView delay={0.1 + i * 0.12} />
              </h3>
              <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-cocoa/65">{t(x.d)}</p>
            </motion.div>
          ))}
        </div>

        <div className="relative mt-24 grid gap-10 md:mt-32 md:grid-cols-4 md:gap-6">
          <div className="absolute left-0 right-0 top-[7px] hidden h-px bg-line md:block" />
          {FLOW.map((f, i) => (
            <motion.div key={f.t} className="relative pl-8 md:pl-0" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <span className="absolute left-0 top-0 h-[15px] w-[15px] rounded-full border border-cocoa/30 bg-paper md:relative md:block" />
              <span className="absolute left-[7px] top-4 h-[calc(100%+24px)] w-px bg-line md:hidden" style={{ display: i === FLOW.length - 1 ? 'none' : undefined }} />
              <p className="font-serif text-2xl text-cocoa md:mt-6">{t(f.t)}</p>
              <p className="mt-2 max-w-[240px] text-sm leading-relaxed text-cocoa/60">{t(f.s)}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
