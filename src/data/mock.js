// Seed data so every flow (tracking, admin, production, LINE) is explorable on first load.
import { PRODUCTS } from './products'
import { makeCartItem, withQty } from '../lib/config'
import { addDays, isoLocal, lineMessageFor } from '../lib/domain'

export const DEFAULT_SLOTS = [
  { id: 'slot1', label: '09:00 – 11:00', active: true },
  { id: 'slot2', label: '11:00 – 13:00', active: true },
  { id: 'slot3', label: '14:00 – 16:00', active: true },
  { id: 'slot4', label: '16:00 – 18:00', active: false },
]

export function seedInventory() {
  return Object.fromEntries(PRODUCTS.map((p) => [p.type, { quota: p.defaultQuota, open: true }]))
}

function order({ n, name, phone, items, status, date, slot, method = 'pickup', address = '', hoursAgo }) {
  const created = Date.now() - hoursAgo * 3600e3
  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0)
  const deliveryFee = method === 'delivery' ? 60 : 0
  const flow = ['pending', 'verified', 'preparing', 'baking', 'ready', 'completed']
  const history = flow.slice(0, flow.indexOf(status) + 1).map((s, i) => ({ status: s, at: created + i * 40 * 60e3 }))
  return {
    id: `HB-${n}`,
    createdAt: created,
    customer: { name, phone },
    fulfillment: { method, date, slot, address },
    items,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    payment: { status: status === 'pending' ? 'review' : 'verified', slip: null, slipName: 'slip-demo.jpg', method: 'PromptPay' },
    status,
    history,
    source: 'seed',
  }
}

export function seedOrders() {
  const today = isoLocal()
  const tmr = addDays(today, 1)
  return [
    order({
      n: 1005, name: 'Mild T.', phone: '0891234567', status: 'ready', date: today, slot: '14:00 – 16:00', hoursAgo: 30,
      items: [
        withQty(makeCartItem('cookie', { base: 'chocolate', mixin: ['chip', 'macadamia'], texture: 'chewy', topping: ['seasalt'], qty: 'q12' }), 1),
        makeCartItem('donut', { dough: 'original', filling: 'custard', glaze: 'strawberry', topping: ['sprinkles'], qty: 'q4' }),
      ],
    }),
    order({
      n: 1004, name: 'Pim K.', phone: '0819876543', status: 'baking', date: tmr, slot: '11:00 – 13:00', method: 'delivery', address: '88 Sukhumvit 49, Bangkok', hoursAgo: 20,
      items: [makeCartItem('sourdough', { starter: 'classic', mixin: ['olive', 'cheese'], texture: 'open', shape: 'boule', size: 'medium' })],
    }),
    order({
      n: 1003, name: 'Aom S.', phone: '0865551234', status: 'pending', date: tmr, slot: '09:00 – 11:00', hoursAgo: 2,
      items: [makeCartItem('macaron', { shell: 'matcha', color: 'natural', filling: 'buttercream', decoration: 'gold', qty: 'q12' })],
    }),
    order({
      n: 1002, name: 'Beam W.', phone: '0823334444', status: 'verified', date: tmr, slot: '09:00 – 11:00', hoursAgo: 8,
      items: [
        makeCartItem('croissant', { dough: 'classic', filling: 'almond', topping: ['almond', 'sugar'], qty: 'q6' }),
        withQty(makeCartItem('croissant', { dough: 'chocolate', filling: 'chocolate', topping: [], qty: 'q1' }), 2),
        makeCartItem('shiopan', { dough: 'original', butter: 'salted', salt: 'sea', topping: [], qty: 'q4' }),
      ],
    }),
    order({
      n: 1001, name: 'Ploy N.', phone: '0812223333', status: 'preparing', date: tmr, slot: '14:00 – 16:00', hoursAgo: 26,
      items: [makeCartItem('cake', { base: 'chocolate', filling: 'strawberry', cream: 'fresh', topping: ['strawberry'], size: '2lb' })],
    }),
    order({
      n: 1000, name: 'Nok P.', phone: '0857778888', status: 'completed', date: addDays(today, -1), slot: '11:00 – 13:00', hoursAgo: 60,
      items: [makeCartItem('baguette', { dough: 'classic', size: 'standard', texture: 'crisp', qty: 'q2' }), makeCartItem('wholewheat', { flour: 'multigrain', seeds: ['pumpkin', 'sunflower'], size: 'medium' })],
    }),
  ]
}

export function seedLine(orders) {
  const msgs = []
  for (const o of orders) {
    for (const h of o.history) {
      const m = lineMessageFor(o, h.status, h.at)
      if (m) msgs.push(m)
    }
  }
  return msgs.sort((a, b) => a.at - b.at)
}

export function seedCustomers(orders) {
  const map = {}
  for (const o of orders) {
    const c = (map[o.customer.phone] ??= { phone: o.customer.phone, name: o.customer.name, orders: [] })
    c.orders.push(o.id)
  }
  return map
}
