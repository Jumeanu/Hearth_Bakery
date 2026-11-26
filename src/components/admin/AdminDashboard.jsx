import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Eye, Minus, Plus, Trash2, X } from 'lucide-react'
import { useStore, soldUnits } from '../../store/store'
import { PRODUCTS } from '../../data/products'
import { STATUSES, STATUS_MAP, nextStatus, baht, prettyDate, isoLocal, timeOf, lineContent } from '../../lib/domain'
import { productionFor } from '../../lib/production'
import { go } from '../../lib/router'
import BakeryVisual from '../visuals/BakeryVisual'
import LineSimulator from '../orders/LineSimulator'
import { useI18n, L, pname } from '../../i18n'
import { itemText } from '../../lib/config'

const TABS = [
  { id: 'orders', label: 'Orders' },
  { id: 'production', label: 'Production' },
  { id: 'quota', label: 'Quota & Rounds' },
  { id: 'line', label: 'LINE OA' },
]

export default function AdminDashboard({ tab }) {
  const { state } = useStore()
  const { t, lang } = useI18n()
  const today = isoLocal()
  const pending = state.orders.filter((o) => o.status === 'pending').length
  const live = state.orders.filter((o) => o.status !== 'completed')
  const revenue = state.orders.filter((o) => o.status !== 'pending').reduce((s, o) => s + o.total, 0)
  const todayCount = state.orders.filter((o) => o.fulfillment.date === today).length
  const current = TABS.some((t) => t.id === tab) ? tab : 'orders'

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 md:px-10 md:pt-32">
      <p className="eyebrow">{t('Baker Studio · admin')}</p>
      <div className="mt-4 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <h1 className="display text-[13vw] sm:text-7xl">{t('Good morning, baker.')}</h1>
        <p className="max-w-xs text-sm text-cocoa/55">{t('{date} · everything here reads and writes the same LocalStorage as the shop.', { date: prettyDate(today, {}, lang) })}</p>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat k={t('Open orders')} v={live.length} />
        <Stat k={t('Slips to check')} v={pending} accent={pending > 0} />
        <Stat k={t('Pickups today')} v={todayCount} />
        <Stat k={t('Confirmed revenue')} v={baht(revenue)} />
      </div>

      <div className="no-scrollbar mt-12 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((tb) => (
          <button key={tb.id} onClick={() => go(`/admin/${tb.id}`)} className={`relative shrink-0 px-4 pb-3 text-[11px] font-semibold uppercase tracking-[.16em] transition ${current === tb.id ? 'text-cocoa' : 'text-cocoa/45 hover:text-cocoa'}`}>
            {t(tb.label)}
            {tb.id === 'orders' && pending > 0 && <span className="ml-2 rounded-full bg-terracotta px-1.5 py-0.5 text-[9px] text-highlight">{pending}</span>}
            {current === tb.id && <motion.span layoutId="admintab" className="absolute inset-x-2 -bottom-px h-[2px] bg-cocoa" />}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={current} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="mt-10">
          {current === 'orders' && <OrdersTab />}
          {current === 'production' && <ProductionTab />}
          {current === 'quota' && <QuotaTab />}
          {current === 'line' && <LineTab />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function Stat({ k, v, accent }) {
  return (
    <div className="rounded-3xl border border-line bg-highlight p-5">
      <p className="eyebrow">{k}</p>
      <p className={`mt-3 font-serif text-3xl tabular-nums md:text-4xl ${accent ? 'text-terracotta' : 'text-cocoa'}`}>{v}</p>
    </div>
  )
}

export function StatusPill({ status }) {
  const { lang } = useI18n()
  const s = STATUS_MAP[status]
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[.12em]" style={{ background: s.tone + '22', color: s.tone === '#9BAA91' ? '#5f7058' : s.tone }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.tone }} />
      {L(lang, s)}
    </span>
  )
}

/* ------------------------------ Orders ------------------------------ */
function OrdersTab() {
  const { state, dispatch, toast } = useStore()
  const { t, lang } = useI18n()
  const [filter, setFilter] = useState('all')
  const [slip, setSlip] = useState(null)
  const list = state.orders.filter((o) => filter === 'all' || o.status === filter)
  const set = (o, status) => {
    dispatch({ type: 'order/status', id: o.id, status })
    toast(`${o.id} → ${L(lang, STATUS_MAP[status])}`)
  }

  return (
    <div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2">
        {[{ id: 'all', label: 'All' }, ...STATUSES].map((s) => {
          const n = s.id === 'all' ? state.orders.length : state.orders.filter((o) => o.status === s.id).length
          return (
            <button key={s.id} onClick={() => setFilter(s.id)} className={`shrink-0 rounded-full border px-4 py-2 text-xs transition ${filter === s.id ? 'border-cocoa bg-cocoa text-highlight' : 'border-line bg-highlight hover:border-cocoa/40'}`}>
              {L(lang, s)} <span className="ml-1 opacity-60">{n}</span>
            </button>
          )
        })}
      </div>

      <div className="mt-6 space-y-3">
        {!list.length && <p className="py-16 text-center text-cocoa/50">{t('No orders with this status.')}</p>}
        <AnimatePresence initial={false}>
          {list.map((o) => {
            const nxt = nextStatus(o.status)
            return (
              <motion.div layout key={o.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-3xl border border-line bg-highlight p-5 md:p-6">
                <div className="flex flex-col gap-5 md:flex-row md:items-start">
                  <div className="flex -space-x-5">
                    {o.items.slice(0, 3).map((i) => (
                      <div key={i.id} className="h-16 w-16 rounded-2xl border-2 border-highlight bg-paper">
                        <BakeryVisual type={i.type} selections={i.selections} />
                      </div>
                    ))}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-serif text-xl text-cocoa">{o.id}</span>
                      <StatusPill status={o.status} />
                      {o.source === 'web' && <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] uppercase tracking-wider text-cocoa/60">{t('new')}</span>}
                    </div>
                    <p className="mt-1 text-sm text-cocoa/60">
                      {o.customer.name} · {o.customer.phone} · {t(o.fulfillment.method === 'delivery' ? 'Delivery' : 'Pickup')} {prettyDate(o.fulfillment.date, { year: false }, lang)}, {o.fulfillment.slot}
                    </p>
                    <ul className="mt-3 space-y-1 text-sm text-cocoa/80">
                      {o.items.map((i) => { const x = itemText(i, lang); return (
                        <li key={i.id}>
                          <span className="font-semibold">{x.title}</span>
                          {i.units > 1 && <span className="text-cocoa/55"> × {i.units}</span>}
                          <span className="text-cocoa/50"> — {x.summary.join(', ')}</span>
                        </li>
                      )})}
                    </ul>
                    {o.fulfillment.address && <p className="mt-2 text-xs text-cocoa/50">📍 {o.fulfillment.address}</p>}
                    {o.fulfillment.note && <p className="mt-1 text-xs text-cocoa/50">✎ {o.fulfillment.note}</p>}
                  </div>
                  <div className="flex shrink-0 flex-col gap-2 md:w-56 md:items-end">
                    <span className="font-serif text-2xl text-cocoa">{baht(o.total)}</span>
                    <button onClick={() => setSlip(o)} className="inline-flex items-center gap-1.5 text-xs text-cocoa/55 hover:text-cocoa">
                      <Eye size={13} /> {t('View slip')}
                    </button>
                    <div className="mt-1 flex w-full gap-2">
                      <select value={o.status} onChange={(e) => set(o, e.target.value)} className="flex-1 rounded-full border border-line bg-paper px-3 py-2 text-xs outline-none" aria-label={t('Order status')}>
                        {STATUSES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {L(lang, s)}
                          </option>
                        ))}
                      </select>
                      {nxt && (
                        <button onClick={() => set(o, nxt)} className="flex items-center gap-1 rounded-full bg-cocoa px-3 py-2 text-xs text-highlight hover:bg-ink" title={t('Move to {status}', { status: L(lang, STATUS_MAP[nxt]) })}>
                          {t(o.status === 'pending' ? 'Verify' : 'Next')} <ArrowRight size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {slip && (
          <motion.div className="fixed inset-0 z-[60] flex items-center justify-center bg-cocoa/40 p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSlip(null)}>
            <motion.div className="w-full max-w-sm rounded-3xl bg-paper p-6" initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }} onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <p className="font-serif text-xl">{t('Slip · {id}', { id: slip.id })}</p>
                <button onClick={() => setSlip(null)} aria-label={t('Close')}>
                  <X size={18} />
                </button>
              </div>
              <div className="mt-4 flex aspect-[3/4] items-center justify-center overflow-hidden rounded-2xl border border-line bg-highlight">
                {slip.payment.slip ? <img src={slip.payment.slip} alt={t('Payment slip preview')} className="h-full w-full object-contain" /> : <MockSlip o={slip} />}
              </div>
              <p className="mt-3 text-xs text-cocoa/55">
                {slip.payment.slipName} · {t('expected {total}', { total: baht(slip.total) })}
              </p>
              {slip.status === 'pending' && (
                <button
                  className="btn-primary mt-4 w-full"
                  onClick={() => {
                    set(slip, 'verified')
                    setSlip(null)
                  }}
                >
                  {t('Payment Verified')}
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function MockSlip({ o }) {
  const { t, lang } = useI18n()
  return (
    <div className="w-[78%] rounded-2xl bg-white p-5 text-center text-xs text-ink/70 shadow-soft">
      <p className="font-semibold text-[#1E4598]">{t('Transfer successful')}</p>
      <p className="mt-4 font-serif text-3xl text-ink">{baht(o.total)}</p>
      <p className="mt-4">{t('From · {name}', { name: o.customer.name })}</p>
      <p>{t('To · Hearth Bakehouse')}</p>
      <p className="mt-3 text-[10px] text-ink/40">{prettyDate(isoLocal(new Date(o.createdAt)), {}, lang)} · {timeOf(o.createdAt)}</p>
      <p className="mt-3 text-[10px] uppercase tracking-widest text-ink/30">{t('demo slip')}</p>
    </div>
  )
}

/* ---------------------------- Production ---------------------------- */
function ProductionTab() {
  const { state } = useStore()
  const { t, lang } = useI18n()
  const dates = useMemo(() => [...new Set(state.orders.map((o) => o.fulfillment.date))].sort(), [state.orders])
  const today = isoLocal()
  const upcoming = dates.filter((d) => d >= today)
  const [date, setDate] = useState(() => upcoming.find((d) => productionFor(state.orders, d).length) ?? upcoming[0] ?? today)
  const rows = productionFor(state.orders, date === 'all' ? null : date, lang)

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-serif text-3xl text-cocoa">{date === 'all' ? t('All upcoming production') : date === today ? t('Today’s production') : t('Production · {date}', { date: prettyDate(date, {}, lang) })}</p>
          <p className="mt-1 text-sm text-cocoa/55">{t('Counts only orders with verified payment (Payment Verified → Ready).')}</p>
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {[...upcoming, 'all'].map((d) => (
            <button key={d} onClick={() => setDate(d)} className={`shrink-0 rounded-full border px-4 py-2 text-xs transition ${date === d ? 'border-cocoa bg-cocoa text-highlight' : 'border-line bg-highlight hover:border-cocoa/40'}`}>
              {d === 'all' ? t('All') : d === today ? t('Today') : prettyDate(d, { year: false }, lang)}
            </button>
          ))}
        </div>
      </div>

      {!rows.length ? (
        <p className="mt-16 text-center text-cocoa/50">{t('Nothing confirmed for this day yet. Verify a slip in Orders to add it here.')}</p>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {rows.map((r) => (
              <div key={r.type} className="rounded-3xl border border-line bg-highlight p-5">
                <div className="mx-auto -mt-2 h-16 w-16">
                  <BakeryVisual type={r.type} />
                </div>
                <p className="eyebrow mt-2 text-center">{r.name}</p>
                <p className="mt-1 text-center font-serif text-4xl tabular-nums text-cocoa">{r.units}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {rows.map((r) => (
              <div key={r.type} className="rounded-3xl border border-line bg-highlight p-6">
                <div className="flex items-baseline justify-between border-b border-line pb-3">
                  <p className="font-serif text-2xl text-cocoa">{r.name}</p>
                  <p className="text-sm text-cocoa/55">{t('{n} total', { n: r.units })}</p>
                </div>
                <div className="mt-4 space-y-5">
                  {r.groups.map((g) => (
                    <div key={g.title}>
                      <p className="flex justify-between text-[15px] font-semibold text-cocoa">
                        {g.title} <span className="tabular-nums">× {g.units}</span>
                      </p>
                      <ul className="mt-1 space-y-0.5 text-sm text-cocoa/60">
                        {Object.entries(g.lines).map(([l, n]) => (
                          <li key={l} className="flex justify-between pl-3">
                            <span>{l}</span>
                            <span className="tabular-nums">× {n}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <details className="mt-5 rounded-2xl bg-paper p-4 text-sm">
                  <summary className="cursor-pointer text-xs font-semibold uppercase tracking-[.14em] text-cocoa/60">{t('Ingredient prep list')}</summary>
                  <ul className="mt-3 space-y-1 text-cocoa/70">
                    {r.prep.map((p) => (
                      <li key={p.step + p.label} className="flex justify-between">
                        <span>
                          <span className="text-cocoa/40">{p.step} · </span>
                          {p.label}
                        </span>
                        <span className="tabular-nums">× {p.n}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

/* ------------------------------ Quota ------------------------------- */
function QuotaTab() {
  const { state, dispatch, toast } = useStore()
  const { t, lang } = useI18n()
  const [label, setLabel] = useState('')
  return (
    <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
      <div>
        <p className="font-serif text-3xl text-cocoa">{t('Quota per bake')}</p>
        <p className="mt-1 text-sm text-cocoa/55">{t('Units for the current pre-order round. When remaining hits zero the bake shows SOLD OUT.')}</p>
        <div className="mt-6 divide-y divide-line rounded-3xl border border-line bg-highlight">
          {PRODUCTS.map((p) => {
            const inv = state.inventory[p.type]
            const sold = soldUnits(state.orders, p.type)
            const left = Math.max(0, inv.quota - sold)
            const pct = inv.quota ? Math.min(100, (sold / inv.quota) * 100) : 100
            return (
              <div key={p.type} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                <div className="flex flex-1 items-center gap-4">
                  <div className="h-12 w-12 shrink-0">
                    <BakeryVisual type={p.type} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-semibold text-cocoa">{pname(lang, p)}</p>
                      <p className={`text-xs tabular-nums ${left === 0 ? 'font-semibold text-terracotta' : 'text-cocoa/55'}`}>{left === 0 ? t('SOLD OUT') : t('{n} / {q} remaining', { n: left, q: inv.quota })}</p>
                    </div>
                    <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-cocoa/10">
                      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: left === 0 ? '#C97859' : '#9BAA91' }} />
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-full border border-line bg-paper">
                    <button className="p-2" onClick={() => dispatch({ type: 'inv/quota', product: p.type, quota: inv.quota - 1 })} aria-label={`Decrease ${p.name} quota`}>
                      <Minus size={13} />
                    </button>
                    <input type="number" className="w-12 bg-transparent text-center text-sm tabular-nums outline-none" value={inv.quota} onChange={(e) => dispatch({ type: 'inv/quota', product: p.type, quota: Number(e.target.value) || 0 })} aria-label={`${p.name} quota`} />
                    <button className="p-2" onClick={() => dispatch({ type: 'inv/quota', product: p.type, quota: inv.quota + 1 })} aria-label={`Increase ${p.name} quota`}>
                      <Plus size={13} />
                    </button>
                  </div>
                  <Toggle on={inv.open} onChange={(v) => { dispatch({ type: 'inv/open', product: p.type, open: v }); toast(t(v ? '{name} pre-order opened' : '{name} pre-order closed', { name: pname(lang, p) })) }} label={`${p.name} pre-order open`} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div>
        <p className="font-serif text-3xl text-cocoa">{t('Pickup rounds')}</p>
        <p className="mt-1 text-sm text-cocoa/55">{t('Customers choose from active rounds at checkout.')}</p>
        <div className="mt-6 space-y-2">
          {state.settings.slots.map((s) => (
            <div key={s.id} className="flex items-center justify-between rounded-2xl border border-line bg-highlight px-4 py-3">
              <span className={`tabular-nums ${s.active ? 'text-cocoa' : 'text-cocoa/40 line-through'}`}>{s.label}</span>
              <div className="flex items-center gap-3">
                <Toggle on={s.active} onChange={() => dispatch({ type: 'slots/toggle', id: s.id })} label={`Round ${s.label}`} />
                <button onClick={() => dispatch({ type: 'slots/remove', id: s.id })} className="text-cocoa/35 hover:text-terracotta" aria-label={t('Remove round')}>
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
        <form
          className="mt-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (!label.trim()) return
            dispatch({ type: 'slots/add', label: label.trim() })
            setLabel('')
            toast(t('Round added'))
          }}
        >
          <input className="input py-3" placeholder={t('e.g. 18:00 – 19:30')} value={label} onChange={(e) => setLabel(e.target.value)} />
          <button className="btn-primary px-5">{t('Add')}</button>
        </form>
      </div>
    </div>
  )
}

function Toggle({ on, onChange, label }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${on ? 'bg-sage' : 'bg-cocoa/15'}`}>
      <motion.span layout transition={{ type: 'spring', stiffness: 500, damping: 32 }} className={`absolute top-1 h-4 w-4 rounded-full bg-highlight shadow ${on ? 'right-1' : 'left-1'}`} />
    </button>
  )
}

/* ------------------------------- LINE ------------------------------- */
function LineTab() {
  const { state } = useStore()
  const { t, lang } = useI18n()
  const [orderId, setOrderId] = useState('all')
  const msgs = state.line.filter((m) => orderId === 'all' || m.orderId === orderId)
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <div>
        <p className="font-serif text-3xl text-cocoa">{t('LINE OA simulator')}</p>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-cocoa/60">
          {t('Messages are generated automatically from order events: a Flex receipt when an order is placed, a Flex confirmation when payment is verified, a text when baking starts, and a push notification when it’s ready.')}
        </p>
        <div className="mt-6 overflow-hidden rounded-3xl border border-line bg-highlight">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-[10px] uppercase tracking-[.14em] text-cocoa/50">
              <tr>
                <th className="px-5 py-3 font-semibold">{t('Time')}</th>
                <th className="px-5 py-3 font-semibold">{t('Order')}</th>
                <th className="px-5 py-3 font-semibold">{t('Type')}</th>
                <th className="hidden px-5 py-3 font-semibold sm:table-cell">{t('Message')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {[...state.line].reverse().slice(0, 14).map((raw) => lineContent(raw, state.orders.find((o) => o.id === raw.orderId), lang)).map((m) => (
                <tr key={m.id} className="cursor-pointer hover:bg-paper" onClick={() => setOrderId(m.orderId)}>
                  <td className="px-5 py-3 tabular-nums text-cocoa/55">{timeOf(m.at)}</td>
                  <td className="px-5 py-3 font-semibold text-cocoa">{m.orderId}</td>
                  <td className="px-5 py-3">
                    <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] uppercase tracking-wider text-cocoa/70">{m.kind}</span>
                  </td>
                  <td className="hidden px-5 py-3 text-cocoa/70 sm:table-cell">
                    {m.emoji} {m.title}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div>
        <select value={orderId} onChange={(e) => setOrderId(e.target.value)} className="mb-4 w-full rounded-full border border-line bg-highlight px-4 py-2.5 text-sm outline-none" aria-label={t('Filter conversation')}>
          <option value="all">{t('All conversations')}</option>
          {state.orders.map((o) => (
            <option key={o.id} value={o.id}>
              {o.id} · {o.customer.name}
            </option>
          ))}
        </select>
        <LineSimulator messages={msgs} />
      </div>
    </div>
  )
}
