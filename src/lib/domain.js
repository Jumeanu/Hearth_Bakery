// Order lifecycle, LINE message generation, formatting helpers.
import { uid, itemText } from './config'
import { tr } from '../i18n'

export const BRAND = 'HEARTH'

export const STATUSES = [
  { id: 'pending', label: 'Payment Pending', th: 'รอตรวจสลิป', tone: '#C97859' },
  { id: 'verified', label: 'Payment Verified', th: 'ยืนยันออเดอร์', tone: '#9BAA91' },
  { id: 'preparing', label: 'Preparing', th: 'กำลังเตรียม', tone: '#B9A06A' },
  { id: 'baking', label: 'Baking', th: 'กำลังอบ', tone: '#D3A35A' },
  { id: 'ready', label: 'Ready', th: 'พร้อมรับ', tone: '#6F8F6A' },
  { id: 'completed', label: 'Completed', th: 'เสร็จสิ้น', tone: '#8C7D72' },
]
export const STATUS_MAP = Object.fromEntries(STATUSES.map((s) => [s.id, s]))
export const nextStatus = (id) => STATUSES[STATUSES.findIndex((s) => s.id === id) + 1]?.id ?? null

/** Customer-facing 4-step tracker */
export const TRACK = [
  { th: 'รอตรวจสลิป', en: 'Checking your slip', statuses: ['pending'] },
  { th: 'ยืนยันออเดอร์', en: 'Order confirmed', statuses: ['verified'] },
  { th: 'กำลังเตรียม/อบขนม', en: 'Preparing & baking', statuses: ['preparing', 'baking'] },
  { th: 'พร้อมรับ / พร้อมจัดส่ง', en: 'Ready for you', statuses: ['ready', 'completed'] },
]
export const trackIndex = (status) => TRACK.findIndex((t) => t.statuses.includes(status))

/** Orders that count toward production (payment confirmed, not yet handed over). */
export const PRODUCTION_STATUSES = ['verified', 'preparing', 'baking', 'ready']

export const baht = (n) => `฿${Math.round(n).toLocaleString('en-US')}`

export function isoLocal(d = new Date()) {
  const z = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`
}
export function addDays(iso, n) {
  const [y, m, d] = iso.split('-').map(Number)
  return isoLocal(new Date(y, m - 1, d + n))
}
export function prettyDate(iso, opts = {}, lang = 'en') {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', { weekday: opts.weekday === false ? undefined : 'short', day: 'numeric', month: 'short', year: opts.year === false ? undefined : 'numeric' })
}
export const timeOf = (ts) => new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

export const fulfilLabel = (o, lang = 'en') =>
  tr(lang, '{method}: {date} · {slot}', {
    method: tr(lang, o.fulfillment.method === 'delivery' ? 'Delivery' : 'Pickup'),
    date: prettyDate(o.fulfillment.date, { weekday: false }, lang),
    slot: o.fulfillment.slot,
  })

/** A stored LINE event — the visible content is rendered per language by lineContent(). */
export function lineMessageFor(order, status, at = Date.now()) {
  if (!['pending', 'verified', 'baking', 'ready', 'completed'].includes(status)) return null
  return { id: uid('msg'), orderId: order.id, at, status }
}

/** LINE OA message content for an order event, in the given language. */
export function lineContent(msg, order, lang = 'en') {
  const t = (s, v) => tr(lang, s, v)
  const base = { ...msg }
  if (!order) return { ...base, kind: 'text', emoji: '🥐', title: msg.title ?? '', body: msg.body ?? '' }
  const items = order.items.map((i) => {
    const x = itemText(i, lang)
    return { title: `${x.title}${i.units > 1 ? ` × ${i.units}` : ''}`, lines: x.summary }
  })
  const delivery = order.fulfillment.method === 'delivery'
  switch (msg.status) {
    case 'pending':
      return { ...base, kind: 'flex', tone: '#C97859', emoji: '🧾', title: t('We received your pre-order'), subtitle: t('Order {id} · checking your payment slip', { id: order.id }), items, total: order.total, footer: fulfilLabel(order, lang), cta: t('Track order') }
    case 'verified':
      return { ...base, kind: 'flex', tone: '#9BAA91', emoji: '🥐', title: t('Your order is confirmed!'), subtitle: t('Order {id} · payment verified', { id: order.id }), items, total: order.total, footer: fulfilLabel(order, lang), cta: t('View order') }
    case 'baking':
      return { ...base, kind: 'text', emoji: '🔥', title: t('Your bake is in the oven'), body: t('Our bakers are working on it right now. We’ll tell you the moment it’s ready.') }
    case 'ready':
      return { ...base, kind: 'push', emoji: '🎉', title: t('Your bakery is ready!'), body: t(delivery ? 'Your order is freshly baked and on its way to you.' : 'Your order is freshly baked and ready for pickup.') }
    case 'completed':
      return { ...base, kind: 'text', emoji: '🤍', title: t('Thank you for baking with us'), body: t('Hope it tasted like you. See you next pre-order round.') }
    default:
      return { ...base, kind: 'text', emoji: '🥐', title: '', body: '' }
  }
}
