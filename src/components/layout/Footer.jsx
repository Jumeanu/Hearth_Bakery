import { useStore } from '../../store/store'
import { go } from '../../lib/router'
import { Logo } from './Header'
import { useI18n } from '../../i18n'
import { useDesign } from '../../design'

export default function Footer() {
  const { dispatch, toast } = useStore()
  const { t, lang } = useI18n()
  const { design } = useDesign()
  return (
    <footer className="relative mt-10 border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-[1.4fr_1fr_1fr] md:px-10">
        <div>
          <Logo />
          <p className="mt-6 max-w-sm font-serif text-2xl leading-snug text-cocoa">{design.copy[lang].tagline || t('A small home bakery. Everything made to order, in your name.')}</p>
          <p className="mt-4 text-sm text-cocoa/55">{t('Pre-orders close 6 pm, one day before pickup.')}</p>
        </div>
        <div className="space-y-3 text-sm">
          <p className="eyebrow mb-4">{t('Visit')}</p>
          <button className="block text-cocoa/70 hover:text-cocoa" onClick={() => go('/bakery')}>{t('Bakery')}</button>
          <button className="block text-cocoa/70 hover:text-cocoa" onClick={() => go('/orders')}>{t('Track an order')}</button>
          <button className="block text-cocoa/70 hover:text-cocoa" onClick={() => go('/admin')}>{t('Baker Studio (admin)')}</button>
        </div>
        <div className="space-y-3 text-sm">
          <p className="eyebrow mb-4">{t('Prototype')}</p>
          <p className="text-cocoa/60">{t('All data lives in your browser’s LocalStorage.')}</p>
          <button
            className="text-terracotta underline-offset-4 hover:underline"
            onClick={() => {
              dispatch({ type: 'demo/reset' })
              toast(t('Demo data restored'))
            }}
          >
            {t('Reset demo data')}
          </button>
        </div>
      </div>
      <div className="border-t border-line py-6 text-center text-[11px] uppercase tracking-label text-cocoa/40">{t('© 2026 Hearth Bakehouse · Choose. Create. Bake.')}</div>
    </footer>
  )
}
