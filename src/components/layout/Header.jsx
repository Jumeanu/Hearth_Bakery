import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, ShoppingBag, X, ChefHat } from 'lucide-react'
import { useStore } from '../../store/store'
import { go } from '../../lib/router'
import { useI18n, LangSwitch } from '../../i18n'
import { useDesign } from '../../design'

const NAV = [
  { label: 'Bakery', path: '/bakery' },
  { label: 'Create', path: '/bakery', hint: 'create' },
  { label: 'How it works', path: '/how' },
  { label: 'Orders', path: '/orders' },
]

export function Logo({ className = '' }) {
  const { design } = useDesign()
  return (
    <span className={`poster-type text-[28px] ${className}`}>{design.brand || 'HEARTH'}</span>
  )
}

export default function Header({ route }) {
  const { state, setCartOpen } = useStore()
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const count = state.cart.reduce((s, i) => s + i.qty, 0)

  useEffect(() => setOpen(false), [route])

  const isActive = (n) =>
    (n.path === '/orders' && route.view === 'orders') ||
    (n.hint === 'create' && route.view === 'create') ||
    (n.path === '/how' && route.section === 'how')

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 bg-highlight text-cocoa">
        <div className="flex h-14 items-center justify-between px-5 md:px-[5vw]">
          <button onClick={() => go('/')} aria-label="Hearth home">
            <Logo />
          </button>
          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <button
                key={n.label}
                onClick={() => go(n.path)}
                className={`rounded-full px-4 py-2 text-[14px] font-semibold transition-colors ${
                  isActive(n) ? 'text-cocoa' : 'text-cocoa/55 hover:text-cocoa'
                }`}
              >
                {t(n.label)}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <LangSwitch className="hidden sm:flex" />
            <button
              onClick={() => go('/admin')}
              className={`hidden items-center gap-1.5 rounded-full px-3 py-2 text-[14px] font-semibold transition-colors sm:flex ${route.view === 'admin' ? 'text-terracotta' : 'text-cocoa/45 hover:text-cocoa'}`}
            >
              <ChefHat size={15} strokeWidth={1.6} /> {t('Baker')}
            </button>
            <button
              onClick={() => setCartOpen(true)}
              className="group flex items-center gap-2 rounded px-3 py-2 bg-cocoa !text-highlight text-[14px] font-semibold text-cocoa transition hover:border-cocoa hover:bg-highlight"
            >
              <ShoppingBag size={15} strokeWidth={1.6} />
              <span className="hidden sm:inline">{t('Cart')}</span>
              <motion.span key={count} initial={{ scale: 1.6 }} animate={{ scale: 1 }} className="tabular-nums">
                ({count})
              </motion.span>
            </button>
            <button className="ml-1 rounded-full p-2 text-cocoa md:hidden" onClick={() => setOpen(true)} aria-label={t('Open menu')}>
              <Menu size={20} strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex flex-col bg-paper px-6 pb-10 pt-5"
            initial={{ clipPath: 'circle(0% at 92% 4%)' }}
            animate={{ clipPath: 'circle(150% at 92% 4%)' }}
            exit={{ clipPath: 'circle(0% at 92% 4%)' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between">
              <Logo />
              <button className="rounded-full p-2" onClick={() => setOpen(false)} aria-label={t('Close menu')}>
                <X size={22} strokeWidth={1.6} />
              </button>
            </div>
            <nav className="mt-16 flex flex-col gap-2">
              {[...NAV, { label: 'Baker Studio', path: '/admin' }].map((n, i) => (
                <motion.button
                  key={n.label}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.06 }}
                  onClick={() => {
                    setOpen(false)
                    go(n.path)
                  }}
                  className="display border-b border-line py-4 text-left text-4xl"
                >
                  {t(n.label)}
                </motion.button>
              ))}
            </nav>
            <div className="mt-auto flex items-center justify-between">
              <p className="text-sm text-cocoa/50">{t('Homemade pre-order bakery · Bangkok')}</p>
              <LangSwitch />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
