import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useRoute, go, scrollToId } from './lib/router'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import Hero from './components/home/Hero'
import CategorySection from './components/home/CategorySection'
import HowItWorks from './components/home/HowItWorks'
import CategoryTransition from './components/home/CategoryTransition'
import Builder from './components/builder/Builder'
import CartDrawer from './components/cart/CartDrawer'
import Checkout from './components/checkout/Checkout'
import OrdersPage from './components/orders/OrdersPage'
import AdminDashboard from './components/admin/AdminDashboard'
import Toasts from './components/ui/Toasts'
import LineBanner from './components/orders/LineBanner'
import { getProduct } from './lib/config'
import Lab from './components/Lab'
import { useI18n } from './i18n'
import DesignEditor from './design/DesignEditor'

export default function App() {
  const route = useRoute()
  const [transition, setTransition] = useState(null)

  // scroll handling between views
  useEffect(() => {
    if (route.view === 'home' && route.section) {
      const t = setTimeout(() => scrollToId(route.section), 60)
      return () => clearTimeout(t)
    }
  }, [route.view, route.type, route.section, route.id])
  const onSwap = () => {
    if (!(route.view === 'home' && route.section)) window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const startCreate = (type, point) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return go(`/create/${type}`)
    setTransition({ type, x: point?.x ?? window.innerWidth / 2, y: point?.y ?? window.innerHeight / 2 })
  }

  const key = route.view === 'create' ? `create-${route.type}` : route.view
  const valid = route.view !== 'create' || getProduct(route.type)

  return (
    <>
      <Header route={route} />
      <AnimatePresence mode="wait" onExitComplete={onSwap}>
        <motion.main key={key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
          {route.view === 'home' && (
            <>
              <Hero onCreate={() => scrollToId('bakery')} />
              <CategorySection onPick={startCreate} />
              <HowItWorks />
            </>
          )}
          {route.view === 'create' && valid && <Builder type={route.type} />}
          {route.view === 'create' && !valid && <NotFound />}
          {route.view === 'checkout' && <Checkout />}
          {route.view === 'orders' && <OrdersPage id={route.id} />}
          {route.view === 'admin' && <AdminDashboard tab={route.tab} />}
          {route.view === 'lab' && <Lab />}
        </motion.main>
      </AnimatePresence>
      {route.view !== 'create' && <Footer />}
      <CartDrawer />
      <Toasts />
      <LineBanner />
      <DesignEditor />
      <CategoryTransition
        state={transition}
        onCovered={() => transition && go(`/create/${transition.type}`)}
        onDone={() => setTransition(null)}
      />
    </>
  )
}

function NotFound() {
  const { t } = useI18n()
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow">404</p>
      <h1 className="display mt-4 text-5xl">{t('Not on the menu.')}</h1>
      <button className="btn-primary mt-8" onClick={() => go('/bakery')}>{t('Explore bakery')}</button>
    </div>
  )
}
