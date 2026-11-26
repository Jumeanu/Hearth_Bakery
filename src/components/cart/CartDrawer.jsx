import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus, Trash2, X } from 'lucide-react'
import { useEffect } from 'react'
import { useStore } from '../../store/store'
import { baht } from '../../lib/domain'
import { getProduct, itemText } from '../../lib/config'
import { useI18n } from '../../i18n'
import { go } from '../../lib/router'
import BakeryVisual from '../visuals/BakeryVisual'

export default function CartDrawer() {
  const { state, dispatch, cartOpen, setCartOpen } = useStore()
  const total = state.cart.reduce((s, i) => s + i.lineTotal, 0)
  const { t, lang } = useI18n()

  useEffect(() => {
    if (!cartOpen) return
    const on = (e) => e.key === 'Escape' && setCartOpen(false)
    window.addEventListener('keydown', on)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', on)
      document.body.style.overflow = ''
    }
  }, [cartOpen, setCartOpen])

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div className="fixed inset-0 z-50 bg-cocoa/25" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCartOpen(false)} />
          <motion.aside
            className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-[440px] flex-col bg-paper shadow-lift"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 32 }}
            role="dialog"
            aria-label={t('Cart')}
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <div>
                <p className="eyebrow">{t('Your cart')}</p>
                <p className="font-serif text-2xl text-cocoa">{state.cart.length ? t(state.cart.length > 1 ? '{n} creations' : '{n} creation', { n: state.cart.length }) : t('Empty, for now')}</p>
              </div>
              <button className="rounded-full p-2 hover:bg-cream" onClick={() => setCartOpen(false)} aria-label={t('Close cart')}>
                <X size={20} strokeWidth={1.6} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6">
              {!state.cart.length && (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="max-w-[240px] font-serif text-2xl leading-snug text-cocoa/70">{t('Nothing baking yet. Let’s make something that’s yours.')}</p>
                  <button
                    className="btn-primary mt-8"
                    onClick={() => {
                      setCartOpen(false)
                      go('/bakery')
                    }}
                  >
                    {t('Start creating')}
                  </button>
                </div>
              )}
              <AnimatePresence initial={false}>
                {state.cart.map((i) => { const x = itemText(i, lang); return (
                  <motion.div key={i.id} layout initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, height: 0, marginTop: 0 }} className="flex gap-4 border-b border-line py-5">
                    <div className="h-24 w-24 shrink-0 rounded-2xl" style={{ background: `color-mix(in srgb, var(--accent-${i.type}) 25%, transparent)` }}>
                      <BakeryVisual type={i.type} selections={i.selections} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-2">
                        <p className="font-serif text-lg leading-tight text-cocoa">{x.title}</p>
                        <button className="h-fit text-cocoa/35 hover:text-terracotta" onClick={() => dispatch({ type: 'cart/remove', id: i.id })} aria-label={t('Remove')}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <ul className="mt-1 text-xs leading-relaxed text-cocoa/55">
                        {x.summary.map((l) => (
                          <li key={l}>{l}</li>
                        ))}
                        {i.pieces > 1 && <li>{t('{n} pieces per box', { n: i.pieces })}</li>}
                      </ul>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-1 rounded-full border border-line bg-highlight">
                          <button className="p-1.5" onClick={() => dispatch({ type: 'cart/qty', id: i.id, qty: i.qty - 1 })} aria-label="Decrease">
                            <Minus size={12} />
                          </button>
                          <span className="text-center text-xs tabular-nums">{t('Qty: {n}', { n: i.qty })}</span>
                          <button className="p-1.5 pl-3" onClick={() => dispatch({ type: 'cart/qty', id: i.id, qty: i.qty + 1 })} aria-label="Increase">
                            <Plus size={12} />
                          </button>
                        </div>
                        <span className="font-serif text-lg tabular-nums text-cocoa">{baht(i.lineTotal)}</span>
                      </div>
                    </div>
                  </motion.div>
                )})}
              </AnimatePresence>
            </div>

            {state.cart.length > 0 && (
              <div className="border-t border-line px-6 py-6">
                <div className="flex items-end justify-between">
                  <span className="eyebrow">{t('Total')}</span>
                  <span className="font-serif text-3xl text-cocoa">{baht(total)}</span>
                </div>
                <p className="mt-1 text-xs text-cocoa/50">{t('Delivery fee calculated at checkout.')}</p>
                <button
                  className="btn-primary mt-5 w-full py-4"
                  onClick={() => {
                    setCartOpen(false)
                    go('/checkout')
                  }}
                >
                  {t('Checkout')}
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
