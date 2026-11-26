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
    <span className={`flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
        <circle cx="16" cy="16" r="15" fill="#3A2922" />
        <path d="M8.5 19.5c2.2-6.6 12.8-6.6 15 0" stroke="#EDE4D7" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <circle cx="16" cy="11" r="1.6" fill="#C97859" />
      </svg>
      <span className="font-serif text-[22px] font-semibold tracking-[.08em] text-cocoa">{design.brand || 'HEARTH'}</span>
    </span>
  )
}

export default function Header({ route }) {
  const { state, setCartOpen } = useStore()
  const { t } = useI18n()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const count = state.cart.reduce((s, i) => s + i.qty, 0)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => setOpen(false), [route])

  const isActive = (n) =>
    (n.path === '/orders' && route.view === 'orders') ||
    (n.hint === 'create' && route.view === 'create') ||
    (n.path === '/how' && route.section === 'how')

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5">
        <div
          className={`mx-auto flex h-14 items-center justify-between rounded-full px-4 transition-all duration-500 sm:px-6 ${
            scrolled || route.view !== 'home'
              ? 'max-w-6xl border border-line/80 bg-highlight/85 shadow-soft backdrop-blur-md'
              : 'max-w-7xl border border-transparent bg-transparent'
          }`}
        >
          <button onClick={() => go('/')} aria-label="Hearth home">
            <Logo />
          </button>
          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <button
                key={n.label}
                onClick={() => go(n.path)}
                className={`rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[.18em] transition-colors ${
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
              className={`hidden items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-semibold uppercase tracking-[.16em] transition-colors sm:flex ${route.view === 'admin' ? 'text-terracotta' : 'text-cocoa/45 hover:text-cocoa'}`}
            >
              <ChefHat size={15} strokeWidth={1.6} /> {t('Baker')}
            </button>
            <button
              onClick={() => setCartOpen(true)}
              className="group flex items-center gap-2 rounded-full border border-cocoa/15 px-4 py-2 text-[11px] font-semibold uppercase tracking-[.16em] text-cocoa transition hover:border-cocoa hover:bg-highlight"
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
