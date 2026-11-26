import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Bike, Check, ImageUp, Store, X } from 'lucide-react'
import { useStore, soldUnits } from '../../store/store'
import { addDays, baht, isoLocal, prettyDate } from '../../lib/domain'
import { go } from '../../lib/router'
import BakeryVisual from '../visuals/BakeryVisual'
import DemoQR from './DemoQR'
import { useI18n, pname } from '../../i18n'
import { getProduct, itemText } from '../../lib/config'

const DELIVERY_FEE = 60

/** Downscale an image file to a small JPEG data URL (keeps LocalStorage light). */
function compress(file) {
  return new Promise((res) => {
    if (!file.type.startsWith('image/')) return res(null)
    const r = new FileReader()
    r.onload = () => {
      const img = new Image()
      img.onload = () => {
        const s = Math.min(1, 420 / Math.max(img.width, img.height))
        const c = document.createElement('canvas')
        c.width = img.width * s
        c.height = img.height * s
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
        res(c.toDataURL('image/jpeg', 0.7))
      }
      img.onerror = () => res(null)
      img.src = r.result
    }
    r.readAsDataURL(file)
  })
}

export default function Checkout() {
  const { state, dispatch, toast } = useStore()
  const { t, lang } = useI18n()
  const slots = state.settings.slots.filter((s) => s.active)
  const minDate = addDays(isoLocal(), 1)
  const [f, setF] = useState({ name: '', phone: '', date: minDate, slot: slots[0]?.label ?? '', method: 'pickup', address: '', note: '' })
  const [slip, setSlip] = useState(null)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const fileRef = useRef(null)

  const subtotal = state.cart.reduce((s, i) => s + i.lineTotal, 0)
  const fee = f.method === 'delivery' ? DELIVERY_FEE : 0
  const total = subtotal + fee
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e?.target ? e.target.value : e }))
  const dates = useMemo(() => [...Array(7)].map((_, i) => addDays(minDate, i)), [minDate])

  if (!state.cart.length)
    return (
      <div className="mx-auto flex min-h-[80vh] max-w-xl flex-col items-center justify-center px-6 text-center">
        <p className="eyebrow">{t('Checkout')}</p>
        <h1 className="display mt-4 text-5xl">{t('Your cart is empty.')}</h1>
        <button className="btn-primary mt-8" onClick={() => go('/bakery')}>{t('Create something')}</button>
      </div>
    )

  const validate = () => {
    const e = {}
    if (f.name.trim().length < 2) e.name = t('Please tell us your name')
    if (!/^0\d{8,9}$/.test(f.phone.replace(/[\s-]/g, ''))) e.phone = t('Thai mobile number, e.g. 0812345678')
    if (!f.date || f.date < minDate) e.date = t('Pre-orders need at least one day')
    if (!f.slot) e.slot = t('Choose a round')
    if (f.method === 'delivery' && f.address.trim().length < 6) e.address = t('Where should we deliver?')
    if (!slip) e.slip = t('Upload your payment slip to confirm')
    setErrors(e)
    return !Object.keys(e).length
  }

  const onFile = async (file) => {
    if (!file) return
    const data = await compress(file)
    setSlip({ name: file.name, data })
    setErrors((e) => ({ ...e, slip: undefined }))
    toast(t('Payment slip attached'))
  }

  const place = () => {
    if (!validate()) return toast(t('A few details need your attention'), 'error')
    // final quota check against live orders
    for (const i of state.cart) {
      const inv = state.inventory[i.type]
      const used = soldUnits(state.orders, i.type) + state.cart.filter((c) => c.type === i.type).reduce((s, c) => s + c.units, 0)
      if (!inv?.open || used > inv.quota) return toast(t('{name} is no longer available in that quantity', { name: pname(lang, getProduct(i.type)) }), 'error')
    }
    setBusy(true)
    const n = Math.max(1000, ...state.orders.map((o) => Number(o.id.split('-')[1]) || 0)) + 1
    const now = Date.now()
    const order = {
      id: `HB-${n}`,
      createdAt: now,
      customer: { name: f.name.trim(), phone: f.phone.replace(/[\s-]/g, '') },
      fulfillment: { method: f.method, date: f.date, slot: f.slot, address: f.method === 'delivery' ? f.address.trim() : '', note: f.note.trim() },
      items: state.cart,
      subtotal,
      deliveryFee: fee,
      total,
      payment: { status: 'review', slip: slip.data, slipName: slip.name, method: 'PromptPay' },
      status: 'pending',
      history: [{ status: 'pending', at: now }],
      source: 'web',
    }
    setTimeout(() => {
      dispatch({ type: 'order/place', order })
      toast(t('Pre-order {id} placed', { id: order.id }))
      go(`/orders/${order.id}`)
    }, 700)
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 md:px-10 md:pt-32">
      <button onClick={() => window.history.back()} className="mb-8 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-label text-cocoa/50 hover:text-cocoa">
        <ArrowLeft size={14} /> {t('Back')}
      </button>
      <h1 className="display text-[14vw] sm:text-7xl">{t('Checkout.')}</h1>
      <p className="mt-3 text-cocoa/60">{t('Three quiet steps: your details, a pickup round, and your payment slip.')}</p>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        {/* form */}
        <div className="space-y-12">
          <Block n="01" title={t('Your details')}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('Name')} error={errors.name}>
                <input className="input" value={f.name} onChange={set('name')} placeholder={t('Your name')} autoComplete="name" />
              </Field>
              <Field label={t('Phone')} error={errors.phone}>
                <input className="input" value={f.phone} onChange={set('phone')} placeholder="08x xxx xxxx" inputMode="tel" autoComplete="tel" />
              </Field>
            </div>
          </Block>

          <Block n="02" title={t('When & how')}>
            <Field label={t('Pickup date')} error={errors.date}>
              <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
                {dates.map((d) => {
                  const on = f.date === d
                  const dt = new Date(d + 'T00:00')
                  const loc = lang === 'th' ? 'th-TH' : 'en-GB'
                  const wd = dt.toLocaleDateString(loc, { weekday: 'short' })
                  const day = dt.getDate()
                  const mon = dt.toLocaleDateString(loc, { month: 'short' })
                  return (
                    <button key={d} type="button" onClick={() => set('date')(d)} className={`flex min-w-[68px] flex-col items-center rounded-2xl border px-3 py-3 transition ${on ? 'border-cocoa bg-cocoa text-highlight' : 'border-line bg-highlight hover:border-cocoa/40'}`}>
                      <span className={`text-[10px] uppercase tracking-[.14em] ${on ? 'text-highlight/60' : 'text-cocoa/50'}`}>{wd}</span>
                      <span className="font-serif text-2xl">{day}</span>
                      <span className={`text-[10px] uppercase ${on ? 'text-highlight/60' : 'text-cocoa/50'}`}>{mon}</span>
                    </button>
                  )
                })}
              </div>
            </Field>
            <Field label={t('Pickup round')} error={errors.slot}>
              <div className="flex flex-wrap gap-2">
                {slots.map((s) => (
                  <button key={s.id} type="button" onClick={() => set('slot')(s.label)} className={`rounded-full border px-4 py-2.5 text-sm transition ${f.slot === s.label ? 'border-cocoa bg-cocoa text-highlight' : 'border-line bg-highlight hover:border-cocoa/40'}`}>
                    {s.label}
                  </button>
                ))}
              </div>
            </Field>
            <Field label={t('Method')}>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'pickup', label: t('Pickup'), sub: t('At our home kitchen'), Icon: Store },
                  { id: 'delivery', label: t('Delivery'), sub: t('Bangkok · +{fee}', { fee: baht(DELIVERY_FEE) }), Icon: Bike },
                ].map(({ id, label, sub, Icon }) => (
                  <button key={id} type="button" onClick={() => set('method')(id)} className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${f.method === id ? 'border-cocoa bg-cocoa text-highlight' : 'border-line bg-highlight hover:border-cocoa/40'}`}>
                    <Icon size={20} strokeWidth={1.5} />
                    <span>
                      <span className="block text-sm font-semibold">{label}</span>
                      <span className={`block text-xs ${f.method === id ? 'text-highlight/60' : 'text-cocoa/50'}`}>{sub}</span>
                    </span>
                  </button>
                ))}
              </div>
            </Field>
            <AnimatePresence>
              {f.method === 'delivery' && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <Field label={t('Delivery address')} error={errors.address}>
                    <textarea className="input min-h-[90px]" value={f.address} onChange={set('address')} placeholder={t('House no., street, district')} />
                  </Field>
                </motion.div>
              )}
            </AnimatePresence>
            <Field label={t('Note for the baker (optional)')}>
              <input className="input" value={f.note} onChange={set('note')} placeholder={t('e.g. “Happy birthday, Mae” on the box')} />
            </Field>
          </Block>

          <Block n="03" title={t('Pay with PromptPay')}>
            <div className="card flex flex-col items-center gap-6 p-6 sm:flex-row sm:items-start">
              <div className="rounded-2xl border border-line bg-white p-3">
                <DemoQR seed={total} size={168} />
              </div>
              <div className="flex-1 text-center sm:text-left">
                <p className="eyebrow">{t('Scan to pay')}</p>
                <p className="mt-2 font-serif text-4xl text-cocoa">{baht(total)}</p>
                <p className="mt-1 text-sm text-cocoa/55">Hearth Bakehouse · PromptPay 08x-xxx-0426</p>
                <p className="mt-1 text-[11px] uppercase tracking-[.14em] text-terracotta/80">{t('Demo QR — not scannable')}</p>
                <input ref={fileRef} type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
                {!slip ? (
                  <button type="button" className="btn-ghost mt-5 w-full sm:w-auto" onClick={() => fileRef.current?.click()}>
                    <ImageUp size={16} /> {t('Upload payment slip')}
                  </button>
                ) : (
                  <div className="mt-5 flex items-center gap-3 rounded-2xl border border-sage/50 bg-sage/10 p-3 text-left">
                    {slip.data ? <img src={slip.data} alt={t('Payment slip preview')} className="h-14 w-11 rounded-lg object-cover" /> : <span className="flex h-14 w-11 items-center justify-center rounded-lg bg-cream text-xs">PDF</span>}
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 text-sm font-semibold text-cocoa">
                        <Check size={14} className="text-sage" /> {t('Slip attached')}
                      </p>
                      <p className="truncate text-xs text-cocoa/55">{slip.name}</p>
                    </div>
                    <button type="button" onClick={() => setSlip(null)} className="p-1 text-cocoa/40 hover:text-cocoa" aria-label={t('Remove slip')}>
                      <X size={16} />
                    </button>
                  </div>
                )}
                {errors.slip && <p className="mt-2 text-xs text-terracotta">{errors.slip}</p>}
              </div>
            </div>
          </Block>
        </div>

        {/* summary */}
        <aside className="lg:sticky lg:top-28 lg:h-fit">
          <div className="card p-6 md:p-8">
            <p className="eyebrow">{t('Order summary')}</p>
            <div className="mt-4 divide-y divide-line">
              {state.cart.map((i) => { const x = itemText(i, lang); return (
                <div key={i.id} className="flex gap-4 py-4">
                  <div className="h-16 w-16 shrink-0 rounded-xl bg-paper">
                    <BakeryVisual type={i.type} selections={i.selections} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-lg leading-tight text-cocoa">{x.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-cocoa/55">{[...x.summary, i.pieces > 1 ? t('{n} pcs', { n: i.pieces }) : null].filter(Boolean).join(' · ')}</p>
                    <p className="mt-1 text-xs text-cocoa/45">{t('Qty {n}', { n: i.qty })}</p>
                  </div>
                  <span className="font-serif tabular-nums text-cocoa">{baht(i.lineTotal)}</span>
                </div>
              )})}
            </div>
            <dl className="mt-2 space-y-2 border-t border-line pt-4 text-sm text-cocoa/70">
              <div className="flex justify-between">
                <dt>{t('Subtotal')}</dt>
                <dd className="tabular-nums">{baht(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>{t(f.method === 'delivery' ? 'Delivery' : 'Pickup')}</dt>
                <dd className="tabular-nums">{fee ? baht(fee) : t('Free')}</dd>
              </div>
              <div className="flex items-end justify-between border-t border-line pt-4">
                <dt className="eyebrow">{t('Total')}</dt>
                <dd className="font-serif text-4xl text-cocoa">{baht(total)}</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs text-cocoa/55">
              {t(f.method === 'delivery' ? 'Delivery' : 'Pickup')} · {prettyDate(f.date, {}, lang)} · {f.slot || '—'}
            </p>
            <button className="btn-accent mt-6 w-full py-4 text-[13px]" disabled={!slip || busy} onClick={place}>
              {t(busy ? 'Placing your pre-order…' : 'Confirm pre-order')}
            </button>
            {!slip && <p className="mt-3 text-center text-xs text-cocoa/45">{t('Upload your payment slip to confirm.')}</p>}
          </div>
        </aside>
      </div>
    </div>
  )
}

function Block({ n, title, children }) {
  return (
    <section>
      <div className="mb-6 flex items-baseline gap-3 border-b border-line pb-3">
        <span className="font-serif text-terracotta">{n}</span>
        <h2 className="font-serif text-2xl text-cocoa">{title}</h2>
      </div>
      <div className="space-y-6">{children}</div>
    </section>
  )
}
function Field({ label, error, children }) {
  return (
    <div>
      <span className="label">{label}</span>
      {children}
      {error && <p className="mt-1.5 text-xs text-terracotta">{error}</p>}
    </div>
  )
}
