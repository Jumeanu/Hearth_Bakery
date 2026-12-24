import { motion } from 'framer-motion'
import { PHOTOS } from '../../data/photos'
import { useI18n } from '../../i18n'
import { useDesign } from '../../design'
import Twine from '../ui/Twine'

/** Letters that take up width (Thai vowels and tone marks above or below do not). */
const widthOf = (s) => s.replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/g, '').length

/** Reading path: headline, then the cake it runs into, then the twine back to the button and down the page. */
export default function Hero({ onCreate }) {
  const { t, lang } = useI18n()
  const c = useDesign().design.copy[lang]
  const lines = [c.heroA || t('Make it'), c.heroB || t('yours.')]
  const len = Math.max(...lines.map(widthOf))
  return (
    <section className="relative isolate flex min-h-[640px] flex-col overflow-hidden pt-14 md:h-[100svh]" style={{ background: 'var(--accent-cake)', color: 'var(--on-cake)' }}>
      <Twine className="-z-10 hidden md:block" d="M 62 62 C 50 76, 44 70, 36 79 S 34 97, 42 94 S 50 92, 50 100" />
      <Twine className="-z-10 md:hidden" d="M 30 62 C 2 66, -4 74, 14 77 S 90 74, 94 84 S 97 94, 97 100" />

      <h1 className="poster-type relative -z-10 px-5 pt-6 text-[length:var(--size)] md:px-[5vw] md:pt-[7svh] md:text-[length:var(--size-md)]" style={{ '--size': `${Math.min(25, 155 / len)}vw`, '--size-md': `min(${Math.min(14.2, 84 / len)}vw, 27svh)` }}>
        <span className="block">{lines[0]}</span>
        <span className="block">{lines[1]}</span>
      </h1>

      <motion.div
        className="relative mx-auto mt-2 w-[94vw] max-w-[430px] md:absolute md:bottom-[5svh] md:right-[2vw] md:mt-0 md:w-[min(50vw,88svh)] md:max-w-none"
        initial={{ opacity: 0, x: 60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <img src={PHOTOS.cake.src} alt={t('Strawberry cake tied with twine')} className="cutout w-full" width="1039" height="871" />
        <Twine viewBox="0 0 1039 871" d="M 62 452 C 110 610, 300 706, 515 706 S 925 600, 985 425" />
        <Twine viewBox="0 0 1039 871" d="M 330 668 C 250 560, 180 640, 330 672 C 470 560, 500 680, 334 670 C 330 730, 290 770, 268 800 M 334 670 C 360 730, 400 760, 392 808" />
      </motion.div>

      <div className="relative px-5 pb-10 pt-8 md:mt-[3svh] md:max-w-[34vw] md:px-[5vw] md:py-0">
        <p className="max-w-[340px] text-balance text-[17px] font-medium leading-snug">{c.heroSub || t('Build a bakery that tastes like you — one choice at a time.')}</p>
        <button className="btn-accent mt-5 w-full whitespace-nowrap md:w-auto" onClick={onCreate}>
          {t('Create your bake')}
        </button>
      </div>
    </section>
  )
}
