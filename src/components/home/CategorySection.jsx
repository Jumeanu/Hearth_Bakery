import { PRODUCTS } from '../../data/products'
import { PHOTOS } from '../../data/photos'
import { useInventory } from '../../store/store'
import { baht } from '../../lib/domain'
import { useI18n, pname, L } from '../../i18n'
import Twine from '../ui/Twine'

/**
 * Three shelves, one colour each. The large bake sits left, right, left, and the
 * twine follows it, so the eye travels down the menu in an S. Names share a baseline.
 */
const SHELVES = [
  { types: ['croissant', 'cookie', 'donut'], big: 0, d: 'M 50 0 C 50 12, 2 6, 2.5 34 S 40 52, 62 40 S 99 40, 97.5 100', dm: 'M 50 0 C 50 10, 2 6, 2.5 18 S 97.5 20, 97.5 46 L 97.5 100' },
  { types: ['macaron', 'shiopan', 'cake'], big: 2, d: 'M 97.5 0 C 97 22, 99 40, 74 42 S 40 30, 26 42 S 2 52, 2.5 100', dm: 'M 97.5 0 L 97.5 34 C 97.5 47, 80 46.5, 50 46.5 S 2.5 47, 2.5 62 L 2.5 100' },
  { types: ['sourdough', 'wholewheat', 'baguette'], big: 0, d: 'M 2.5 0 C 2.5 24, 8 44, 34 44 S 62 34, 76 42 S 98 56, 97.5 100', dm: 'M 2.5 0 C 2.5 20, 20 18, 50 18 S 97.5 20, 97.5 46 L 97.5 100' },
]

/** Width of each photo inside its place, evening out how large the bakes look. */
const PHOTO = {
  croissant: 'w-[88%]', cookie: 'w-full', donut: 'w-[84%]',
  macaron: 'w-[90%]', shiopan: 'w-[70%] rotate-[24deg]', cake: 'w-[84%]',
  sourdough: 'w-[74%]', wholewheat: 'w-full', baguette: 'w-[calc(100%+20px)] max-w-none md:w-[calc(100%+5vw)]',
}

export default function CategorySection({ onPick }) {
  const { t } = useI18n()
  return (
    <section id="bakery" className="scroll-mt-14">
      <div className="relative isolate">
        <Twine className="-z-10 hidden md:block" d="M 50 0 C 50 40, 56 60, 50 100" />
        <Twine className="-z-10 md:hidden" d="M 97 0 L 97 70 C 97 94, 50 90, 50 100" />
        <div className="grid gap-5 px-5 py-14 md:grid-cols-2 md:items-end md:gap-[16vw] md:px-[5vw] md:py-20">
          <h2 className="display text-[14vw] md:text-[6.4vw]">
            {t('What are you')} {t('baking today?')}
          </h2>
          <p className="max-w-sm pr-10 text-base leading-relaxed text-cocoa/80 md:pb-2 md:pr-0">
            {t('Choose your bakery and make it yours. Nine bakes, each with its own story — and every choice changes what comes out of our oven.')}
          </p>
        </div>
      </div>
      {SHELVES.map((s) => (
        <div key={s.types[0]} className="relative isolate overflow-hidden px-5 pb-10 pt-12 md:px-[5vw] md:pb-14 md:pt-16" style={{ background: `var(--accent-${s.types[0]})`, color: `var(--on-${s.types[0]})` }}>
          <Twine className="-z-10 hidden md:block" d={s.d} />
          <Twine className="-z-10 md:hidden" d={s.dm} />
          <div className={`grid grid-cols-2 gap-x-5 gap-y-10 md:items-end md:gap-x-[4vw] ${s.big ? 'md:grid-cols-[1fr_1fr_2fr]' : 'md:grid-cols-[2fr_1fr_1fr]'}`}>
            {s.types.map((type, i) => (
              <Bake key={type} p={PRODUCTS.find((p) => p.type === type)} big={i === s.big} onPick={onPick} />
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}

function Bake({ p, big, onPick }) {
  const inv = useInventory(p.type)
  const { t, lang } = useI18n()
  const name = pname(lang, p)
  const stock = !inv.open ? t('Pre-order closed') : inv.soldOut ? t('Sold out') : t('{n} / {q} left', { n: inv.remaining, q: inv.quota })
  const price = t('from {price}', { price: baht(p.basePrice) })
  return (
    <button
      type="button"
      onClick={(e) => onPick(p.type, { x: e.clientX, y: e.clientY })}
      className={`bake group flex flex-col text-left ${big ? 'col-span-2 md:col-span-1' : ''}`}
      aria-label={`${t('Create your own {name}', { name })}, ${price}, ${stock}`}
    >
      <span className={`flex w-full items-end ${big ? 'h-[70vw] md:h-[37vw]' : 'h-[42vw] md:h-[20vw]'}`}>
        <img src={PHOTOS[p.type]?.src} alt="" loading="lazy" className={`cutout max-h-full object-contain object-left-bottom transition-transform duration-500 group-hover:-translate-y-2 ${PHOTO[p.type] ?? 'w-full'}`} />
      </span>
      <span className={`poster-type mt-5 block ${big ? 'text-[17vw] md:text-[7.4vw]' : 'text-[7.2vw] md:text-[3.7vw]'}`}>{name}</span>
      <span className="mt-1 block text-[15px] font-semibold">{price}</span>
      <span className="mt-1 block text-[14px] leading-snug opacity-80">
        {big && <span className="block max-w-[36ch]">{L(lang, p, 'description')}</span>}
        {stock}
      </span>
    </button>
  )
}
