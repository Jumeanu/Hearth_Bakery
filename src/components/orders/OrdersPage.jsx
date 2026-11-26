import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Check, ChefHat, Search } from 'lucide-react'
import { useStore } from '../../store/store'
import { TRACK, trackIndex, baht, prettyDate, nextStatus, STATUS_MAP, timeOf } from '../../lib/domain'
import { go } from '../../lib/router'
import BakeryVisual from '../visuals/BakeryVisual'
import LineSimulator from './LineSimulator'
import { useI18n, L } from '../../i18n'
import { itemText } from '../../lib/config'

export default function OrdersPage({ id }) {
  const { state } = useStore()
  const [q, setQ] = useState('')
  const { t, lang } = useI18n()
  const mine = state.mine.map((x) => state.orders.find((o) => o.id === x)).filter(Boolean)
  const order = id ? state.orders.find((o) => o.id === id) : mine[0]

  const lookup = (e) => {
    e.preventDefault()
    const v = q.trim().toUpperCase().replace(/^#/, '')
    const hit = state.orders.find((o) => o.id === v || o.id === `HB-${v}` || o.customer.phone === q.trim())
    if (hit) go(`/orders/${hit.id}`)
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 md:px-10 md:pt-32">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">{t('Order tracking')}</p>
          <h1 className="display mt-4 text-[14vw] sm:text-7xl">{t('Your orders.')}</h1>
        </div>
        <form onSubmit={lookup} className="flex w-full max-w-sm items-center gap-2 rounded-full border border-line bg-highlight py-1.5 pl-4 pr-1.5">
          <Search size={16} className="text-cocoa/40" />
          <input className="flex-1 bg-transparent text-sm outline-none placeholder:text-cocoa/40" placeholder={t('Order no. (e.g. 1003) or phone')} value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="rounded-full bg-cocoa px-4 py-2 text-[11px] font-semibold uppercase tracking-[.14em] text-highlight">{t('Find')}</button>
        </form>
      </div>

      {(mine.length > 0 || (order && !mine.includes(order))) && (
        <div className="no-scrollbar mt-10 flex gap-2 overflow-x-auto">
          {[...new Set([...(order && !mine.includes(order) ? [order] : []), ...mine])].map((o) => (
            <button key={o.id} onClick={() => go(`/orders/${o.id}`)} className={`shrink-0 rounded-full border px-4 py-2 text-sm transition ${order?.id === o.id ? 'border-cocoa bg-cocoa text-highlight' : 'border-line bg-highlight hover:border-cocoa/40'}`}>
              {o.id} · {L(lang, STATUS_MAP[o.status])}
            </button>
          ))}
        </div>
      )}

      {!order ? (
        <div className="card mt-10 p-10 text-center">
          <p className="font-serif text-3xl text-cocoa">{t('No orders from this browser yet.')}</p>
          <p className="mt-3 text-cocoa/60">{t('Try a demo order — search {a} (awaiting slip check) or {b} (in the oven).', { a: '1003', b: '1004' })}</p>
          <button className="btn-primary mt-8" onClick={() => go('/bakery')}>{t('Create your first bake')}</button>
        </div>
      ) : (
        <OrderDetail order={order} />
      )}
    </div>
  )
}

function OrderDetail({ order }) {
  const { state, dispatch } = useStore()
  const { t, lang } = useI18n()
  const step = trackIndex(order.status)
  const msgs = state.line.filter((m) => m.orderId === order.id)
  const nxt = nextStatus(order.status)
  const when = (statuses) => order.history.find((h) => statuses.includes(h.status))?.at

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
      <div>
        <div className="card p-6 md:p-10">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="font-serif text-3xl text-cocoa">{t('Order {id}', { id: order.id })}</p>
            <p className="text-sm text-cocoa/55">
              {t(order.fulfillment.method === 'delivery' ? 'Delivery' : 'Pickup')} · {prettyDate(order.fulfillment.date, {}, lang)} · {order.fulfillment.slot}
            </p>
          </div>

          {/* timeline */}
          <ol className="relative mt-10">
            {TRACK.map((s, i) => {
              const done = i < step || (i === step && order.status === 'completed')
              const cur = i === step && order.status !== 'completed'
              const at = when(s.statuses)
              return (
                <li key={s.th} className="relative flex gap-5 pb-10 last:pb-0">
                  {i < TRACK.length - 1 && (
                    <span className="absolute left-[15px] top-8 h-[calc(100%-32px)] w-px bg-line">
                      <motion.span className="absolute inset-x-0 top-0 bg-cocoa" initial={{ height: 0 }} animate={{ height: i < step ? '100%' : '0%' }} transition={{ duration: 0.9, delay: i * 0.2 }} />
                    </span>
                  )}
                  <motion.span
                    className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs transition-colors duration-500 ${done || cur ? 'border-cocoa bg-cocoa text-highlight' : 'border-line bg-paper text-cocoa/40'}`}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: i * 0.15 }}
                  >
                    {done ? <Check size={14} /> : i + 1}
                    {cur && <span className="absolute inset-0 rounded-full border border-cocoa" style={{ animation: 'ripple 1.8s ease-out infinite' }} />}
                  </motion.span>
                  <div className="pt-0.5">
                    <p className={`font-serif text-xl ${done || cur ? 'text-cocoa' : 'text-cocoa/40'}`}>{lang === 'th' ? s.th : s.en}</p>
                    <p className={`text-sm ${done || cur ? 'text-cocoa/60' : 'text-cocoa/30'}`}>
                      {i === 2 && order.status === 'baking' ? t('In the oven now') : i === 3 && order.fulfillment.method === 'delivery' ? t('Out for delivery') : lang === 'th' ? t(s.en) : s.th}
                      {at && <span className="ml-2 text-xs text-cocoa/40">· {timeOf(at)}</span>}
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>

        <div className="mt-8 space-y-4">
          {order.items.map((i) => { const x = itemText(i, lang); return (
            <div key={i.id} className="flex gap-5 rounded-3xl border border-line bg-highlight p-4">
              <div className="h-24 w-24 shrink-0 rounded-2xl bg-paper">
                <BakeryVisual type={i.type} selections={i.selections} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-3">
                  <p className="font-serif text-xl text-cocoa">{x.title}</p>
                  <p className="font-serif tabular-nums text-cocoa">{baht(i.lineTotal)}</p>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-cocoa/60">{x.summary.join(' · ')}</p>
                <p className="mt-1 text-xs text-cocoa/45">
                  {i.pieces > 1 ? `${t('{n} pcs', { n: i.pieces })} × ` : ''}{t('Qty {n}', { n: i.qty })}
                </p>
              </div>
            </div>
          )})}
          <div className="flex justify-between px-2 pt-2 text-sm text-cocoa/60">
            <span>
              {order.customer.name} · {order.customer.phone}
              {order.deliveryFee ? ` · ${t('delivery {fee}', { fee: baht(order.deliveryFee) })}` : ''}
            </span>
            <span className="font-serif text-2xl text-cocoa">{baht(order.total)}</span>
          </div>
        </div>
      </div>

      <div>
        <p className="eyebrow mb-4 text-center">{t('LINE OA · what the customer receives')}</p>
        <LineSimulator messages={msgs} />
        <div className="mx-auto mt-6 max-w-[340px] rounded-3xl border border-dashed border-cocoa/20 p-5 text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[.14em] text-cocoa/60">
            <ChefHat size={14} /> {t('Demo controls')}
          </p>
          <p className="mt-2 text-xs text-cocoa/50">{t('Act as the baker to move this order forward and watch LINE update.')}</p>
          {nxt ? (
            <button className="btn-primary mt-4 w-full" onClick={() => dispatch({ type: 'order/status', id: order.id, status: nxt })}>
              {t('Mark as {status}', { status: L(lang, STATUS_MAP[nxt]) })} <ArrowRight size={14} />
            </button>
          ) : (
            <p className="mt-4 text-sm text-sage">{t('Order completed 🤍')}</p>
          )}
          <button className="mt-3 text-xs text-cocoa/50 underline-offset-4 hover:underline" onClick={() => go('/admin')}>
            {t('Open Baker Studio')}
          </button>
        </div>
      </div>
    </div>
  )
}
