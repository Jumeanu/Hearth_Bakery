import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useNewLineMessage, useStore } from '../../store/store'
import { lineContent } from '../../lib/domain'
import { useI18n } from '../../i18n'
import { go } from '../../lib/router'
import { LineMark } from './LineSimulator'

/** Simulated phone push notification for every new LINE OA message. */
export default function LineBanner() {
  const [raw, setMsg] = useState(null)
  const { state } = useStore()
  const { t, lang } = useI18n()
  const msg = raw && lineContent(raw, state.orders.find((o) => o.id === raw.orderId), lang)
  const onMsg = useCallback((m) => setMsg(m), [])
  useNewLineMessage(onMsg)
  useEffect(() => {
    if (!raw) return
    const t = setTimeout(() => setMsg(null), 5200)
    return () => clearTimeout(t)
  }, [raw])
  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[80] flex justify-center px-4 sm:justify-end sm:px-5">
    <AnimatePresence>
      {msg && (
        <motion.button
          key={msg.id}
          initial={{ y: -120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -120, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          onClick={() => {
            setMsg(null)
            go(`/orders/${msg.orderId}`)
          }}
          className="pointer-events-auto flex w-full max-w-[380px] items-start gap-3 rounded-3xl border border-white/60 bg-white/90 p-3.5 text-left shadow-lift backdrop-blur-xl"
        >
          <LineMark size={36} />
          <span className="min-w-0 flex-1">
            <span className="flex justify-between text-[11px] text-ink/50">
              <span className="font-semibold uppercase tracking-wide">LINE · HEARTH</span>
              <span>{t('now')}</span>
            </span>
            <span className="mt-0.5 block text-sm font-semibold text-ink">
              {msg.emoji} {msg.title}
            </span>
            <span className="block truncate text-[13px] text-ink/65">{msg.body ?? msg.subtitle}</span>
          </span>
        </motion.button>
      )}
    </AnimatePresence>
    </div>
  )
}
