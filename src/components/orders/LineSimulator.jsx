import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { baht, timeOf, lineContent } from '../../lib/domain'
import { useI18n } from '../../i18n'
import { useStore } from '../../store/store'

export function LineMark({ size = 22 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <rect width="24" height="24" rx="6" fill="#06C755" />
      <path d="M12 5.2c-4 0-7.2 2.6-7.2 5.8 0 2.9 2.5 5.3 6 5.7.6.1.5.7.4 1.3-.1.5.4.7.8.4 2.3-1.4 7.2-4.2 7.2-7.4 0-3.2-3.2-5.8-7.2-5.8Z" fill="#fff" />
    </svg>
  )
}

/** Phone-framed LINE OA chat that renders Flex / text / push messages. */
export default function LineSimulator({ messages: raw, title = 'HEARTH Bakehouse', className = '', height = 'h-[560px]' }) {
  const ref = useRef(null)
  const { t, lang } = useI18n()
  const { state } = useStore()
  const messages = raw.map((m) => ({ ...lineContent(m, state.orders.find((o) => o.id === m.orderId), lang), totalLabel: t('Total') }))
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: 'smooth' })
  }, [messages.length])
  return (
    <div className={`mx-auto w-full max-w-[340px] rounded-[44px] border border-cocoa/10 bg-[#1f1a17] p-2.5 shadow-lift ${className}`}>
      <div className="overflow-hidden rounded-[36px] bg-[#8CABD9]/25">
        <div className="flex items-center gap-2.5 bg-[#2B3442] px-5 pb-3 pt-5 text-white">
          <LineMark size={26} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{title}</p>
            <p className="text-[10px] text-white/60">{t('Official Account · Simulator')}</p>
          </div>
        </div>
        <div ref={ref} className={`${height} space-y-4 overflow-y-auto bg-[#B4C7E0] px-3 py-4`}>
          {!messages.length && <p className="pt-20 text-center text-xs text-[#2B3442]/60">{t('No messages yet. Place an order to see one arrive.')}</p>}
          <AnimatePresence initial={false}>
            {messages.map((m) => (
              <motion.div key={m.id} initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }} className="flex items-end gap-2">
                <span className="mb-5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cocoa font-serif text-[11px] text-cream">H</span>
                <div className="min-w-0 flex-1">
                  {m.kind === 'flex' ? <Flex m={m} /> : <Bubble m={m} />}
                  <p className="mt-1 text-[10px] text-[#2B3442]/60">{timeOf(m.at)}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

function Flex({ m }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-white text-[#292522] shadow-sm">
      <div className="px-4 py-3" style={{ background: m.tone + '33' }}>
        <p className="text-[15px] font-bold leading-tight">
          {m.emoji} {m.title}
        </p>
        <p className="mt-0.5 text-[11px] text-[#292522]/60">{m.subtitle}</p>
      </div>
      <div className="space-y-2.5 px-4 py-3">
        {m.items.map((it, i) => (
          <div key={i}>
            <p className="text-[13px] font-semibold">{it.title}</p>
            {it.lines.map((l) => (
              <p key={l} className="text-[11px] leading-snug text-[#292522]/60">
                {l}
              </p>
            ))}
          </div>
        ))}
        <div className="flex justify-between border-t border-black/5 pt-2.5 text-[13px] font-bold">
          <span>{m.totalLabel}</span>
          <span>{baht(m.total)}</span>
        </div>
        <p className="text-[11px] text-[#292522]/60">{m.footer}</p>
      </div>
      <div className="border-t border-black/5 py-2.5 text-center text-[12px] font-semibold text-[#06C755]">{m.cta}</div>
    </div>
  )
}

function Bubble({ m }) {
  return (
    <div className={`w-fit max-w-full rounded-2xl rounded-bl-md px-3.5 py-2.5 text-[13px] leading-snug shadow-sm ${m.kind === 'push' ? 'bg-[#06C755] text-white' : 'bg-white text-[#292522]'}`}>
      <p className="font-semibold">
        {m.emoji} {m.title}
      </p>
      <p className={m.kind === 'push' ? 'text-white/90' : 'text-[#292522]/70'}>{m.body}</p>
    </div>
  )
}
