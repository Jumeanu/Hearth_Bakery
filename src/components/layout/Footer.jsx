import { useStore } from '../../store/store'
import { go } from '../../lib/router'
import { useI18n, pname } from '../../i18n'
import { useDesign } from '../../design'
import { PRODUCTS } from '../../data/products'
import { PHOTOS } from '../../data/photos'

const LINK = 'block underline-offset-4 hover:underline'

export default function Footer() {
  const { dispatch, toast } = useStore()
  const { t, lang } = useI18n()
  const { design } = useDesign()
  return (
    <footer className="overflow-hidden bg-[#232B25] px-5 pt-16 text-[#F1F2ED] md:px-[5vw]">
      <div className="grid gap-12 md:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <p className="max-w-md text-xl font-semibold md:text-2xl leading-snug">{design.copy[lang].tagline || t('A small home bakery. Everything made to order, in your name.')}</p>
          <p className="mt-4 text-[15px] opacity-80">{t('Pre-orders close 6 pm, one day before pickup.')}</p>
        </div>
        <div className="space-y-3 text-[15px]">
          <button className={LINK} onClick={() => go('/bakery')}>{t('Bakery')}</button>
          <button className={LINK} onClick={() => go('/orders')}>{t('Track an order')}</button>
          <button className={LINK} onClick={() => go('/admin')}>{t('Baker Studio (admin)')}</button>
        </div>
        <div className="space-y-3 text-[15px]">
          <p className="opacity-80">{t('All data lives in your browser’s LocalStorage.')}</p>
          <button
            className={LINK}
            onClick={() => {
              dispatch({ type: 'demo/reset' })
              toast(t('Demo data restored'))
            }}
          >
            {t('Reset demo data')}
          </button>
          <details>
            <summary className="cursor-pointer underline-offset-4 hover:underline">{t('Photo credits')}</summary>
            <p className="mt-3 text-[13px] leading-relaxed opacity-80">
              {t('Background removed and colours adjusted. Licence:')}{' '}
              <a className="underline" href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noreferrer">CC BY 2.0</a>
            </p>
            <ul className="mt-2 space-y-1 text-[13px]">
              {PRODUCTS.filter((p) => PHOTOS[p.type]).map((p) => (
                <li key={p.type}>
                  {pname(lang, p)}:{' '}
                  <a className="underline" href={PHOTOS[p.type].url} target="_blank" rel="noreferrer">{PHOTOS[p.type].by}</a>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
      <p className="mt-14 text-[13px] opacity-80">© 2026 Hearth Bakehouse</p>
      <p className="poster-type -mb-[.2em] mt-2 whitespace-nowrap text-center text-[34vw] !leading-[1.1]" aria-hidden>{design.brand || 'HEARTH'}</p>
    </footer>
  )
}
