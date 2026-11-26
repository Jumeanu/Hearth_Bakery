// Single source of truth. Every slice is persisted to its own LocalStorage key
// so the data model is inspectable in DevTools → Application → Local Storage.
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { PRODUCTS } from '../data/products'
import { DEFAULT_SLOTS, seedCustomers, seedInventory, seedLine, seedOrders } from '../data/mock'
import { lineMessageFor } from '../lib/domain'
import { uid, withQty } from '../lib/config'

const NS = 'hearth'
const KEYS = {
  catalog: `${NS}:catalog`, // product configuration schema snapshot
  inventory: `${NS}:inventory`, // quota + open/closed per product
  settings: `${NS}:settings`, // pickup rounds
  cart: `${NS}:cart`,
  orders: `${NS}:orders`, // includes customer info, payment + order status
  customers: `${NS}:customers`,
  line: `${NS}:line`, // LINE OA messages
  mine: `${NS}:myOrders`, // order ids placed from this browser
  seeded: `${NS}:seeded:v2`, // bump when the stored shape changes
}

const read = (k, fb) => {
  try {
    const v = localStorage.getItem(k)
    return v ? JSON.parse(v) : fb
  } catch {
    return fb
  }
}
const write = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch {
    /* quota exceeded / private mode — the app keeps working in memory */
  }
}

function fresh() {
  const orders = seedOrders()
  return {
    inventory: seedInventory(),
    settings: { slots: DEFAULT_SLOTS },
    cart: [],
    orders,
    customers: seedCustomers(orders),
    line: seedLine(orders),
    mine: [],
  }
}

function load() {
  if (!read(KEYS.seeded, false)) return fresh()
  const base = fresh()
  const inv = read(KEYS.inventory, base.inventory)
  for (const p of PRODUCTS) inv[p.type] ??= { quota: p.defaultQuota, open: true }
  return {
    inventory: inv,
    settings: read(KEYS.settings, base.settings),
    cart: read(KEYS.cart, []),
    orders: read(KEYS.orders, base.orders),
    customers: read(KEYS.customers, base.customers),
    line: read(KEYS.line, base.line),
    mine: read(KEYS.mine, []),
  }
}

function reducer(s, a) {
  switch (a.type) {
    case 'cart/add': {
      const same = s.cart.find((i) => i.type === a.item.type && JSON.stringify(i.selections) === JSON.stringify(a.item.selections))
      if (same) return { ...s, cart: s.cart.map((i) => (i === same ? withQty(i, i.qty + a.item.qty) : i)) }
      return { ...s, cart: [...s.cart, a.item] }
    }
    case 'cart/qty':
      return { ...s, cart: s.cart.map((i) => (i.id === a.id ? withQty(i, Math.max(1, a.qty)) : i)) }
    case 'cart/remove':
      return { ...s, cart: s.cart.filter((i) => i.id !== a.id) }
    case 'order/place': {
      const o = a.order
      const c = s.customers[o.customer.phone] ?? { phone: o.customer.phone, name: o.customer.name, orders: [] }
      const msg = lineMessageFor(o, 'pending')
      return {
        ...s,
        cart: [],
        orders: [o, ...s.orders],
        mine: [o.id, ...s.mine],
        customers: { ...s.customers, [c.phone]: { ...c, name: o.customer.name, orders: [o.id, ...c.orders] } },
        line: msg ? [...s.line, msg] : s.line,
      }
    }
    case 'order/status': {
      const at = Date.now()
      let msg = null
      const orders = s.orders.map((o) => {
        if (o.id !== a.id || o.status === a.status) return o
        const next = {
          ...o,
          status: a.status,
          history: [...o.history, { status: a.status, at }],
          payment: { ...o.payment, status: a.status === 'pending' ? 'review' : 'verified' },
        }
        msg = lineMessageFor(next, a.status, at)
        return next
      })
      return { ...s, orders, line: msg ? [...s.line, msg] : s.line }
    }
    case 'inv/quota':
      return { ...s, inventory: { ...s.inventory, [a.product]: { ...s.inventory[a.product], quota: Math.max(0, a.quota) } } }
    case 'inv/open':
      return { ...s, inventory: { ...s.inventory, [a.product]: { ...s.inventory[a.product], open: a.open } } }
    case 'slots/add':
      return { ...s, settings: { ...s.settings, slots: [...s.settings.slots, { id: uid('slot'), label: a.label, active: true }] } }
    case 'slots/toggle':
      return { ...s, settings: { ...s.settings, slots: s.settings.slots.map((x) => (x.id === a.id ? { ...x, active: !x.active } : x)) } }
    case 'slots/remove':
      return { ...s, settings: { ...s.settings, slots: s.settings.slots.filter((x) => x.id !== a.id) } }
    case 'demo/reset':
      return fresh()
    default:
      return s
  }
}

const Ctx = createContext(null)

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, load)

  useEffect(() => {
    write(KEYS.catalog, PRODUCTS)
    write(KEYS.seeded, true)
  }, [])
  useEffect(() => write(KEYS.inventory, state.inventory), [state.inventory])
  useEffect(() => write(KEYS.settings, state.settings), [state.settings])
  useEffect(() => write(KEYS.cart, state.cart), [state.cart])
  useEffect(() => write(KEYS.orders, state.orders), [state.orders])
  useEffect(() => write(KEYS.customers, state.customers), [state.customers])
  useEffect(() => write(KEYS.line, state.line), [state.line])
  useEffect(() => write(KEYS.mine, state.mine), [state.mine])

  // ---- UI state (not persisted) ----
  const [cartOpen, setCartOpen] = useState(false)
  const [toasts, setToasts] = useState([])
  const toast = useCallback((text, tone = 'default') => {
    const id = uid('t')
    setToasts((t) => [...t, { id, text, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200)
  }, [])

  const value = useMemo(() => ({ state, dispatch, cartOpen, setCartOpen, toasts, toast }), [state, cartOpen, toasts, toast])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)

/** Quota maths: units sold in live orders + units already sitting in the cart. */
export function soldUnits(orders, type) {
  let n = 0
  for (const o of orders) for (const i of o.items) if (i.type === type) n += i.units
  return n
}

export function useInventory(type) {
  const { state } = useStore()
  const inv = state.inventory[type] ?? { quota: 0, open: false }
  const sold = soldUnits(state.orders, type)
  const inCart = state.cart.filter((i) => i.type === type).reduce((s, i) => s + i.units, 0)
  const remaining = Math.max(0, inv.quota - sold)
  return { ...inv, sold, inCart, remaining, available: Math.max(0, remaining - inCart), soldOut: remaining <= 0 }
}

/** Fires once for each LINE message appended after mount. */
export function useNewLineMessage(cb) {
  const { state } = useStore()
  const seen = useRef(state.line.length)
  useEffect(() => {
    if (state.line.length > seen.current) cb(state.line[state.line.length - 1])
    seen.current = state.line.length
  }, [state.line, cb])
}
