// Schema interpreter: turns raw selections into everything downstream needs
// (visual props, price, titles, cart lines, production keys).
import { PRODUCT_MAP } from '../data/products'
import { L } from '../i18n'

export const getProduct = (type) => PRODUCT_MAP[type]

/** Ordered visual stages for a product, plus the final reveal. */
export function stagesOf(product) {
  const out = []
  for (const s of product.steps) if (!out.includes(s.stage)) out.push(s.stage)
  out.push('final')
  return out
}

export function defaultSelections(product) {
  const sel = {}
  for (const st of product.steps) {
    if (st.kind === 'process') continue
    sel[st.id] = st.kind === 'multi' ? [...(st.default ?? [])] : st.kind === 'message' ? { ...st.default } : st.default ?? st.options[0].id
  }
  return sel
}

export function findOption(step, value) {
  if (step.kind === 'color' && typeof value === 'string' && value.startsWith('custom:')) {
    return { id: 'custom', label: 'Custom', swatch: value.slice(7), price: step.customPrice ?? 0, custom: true }
  }
  return step.options?.find((o) => o.id === value) ?? null
}

/** stepId -> option | option[] */
export function resolve(product, sel) {
  const r = {}
  for (const st of product.steps) {
    if (st.kind === 'process') continue
    const v = sel?.[st.id]
    if (st.kind === 'message') {
      r[st.id] = resolveMessage(st, v)
      continue
    }
    r[st.id] = st.kind === 'multi'
      ? (v ?? []).map((id) => findOption(st, id)).filter(Boolean)
      : findOption(st, v) ?? (st.options?.[0] ?? null)
  }
  return r
}

/** Message steps resolve to the chosen style option plus the text and colour. */
function resolveMessage(st, v) {
  const val = v && typeof v === 'object' ? v : st.default
  const style = st.options.find((o) => o.id === val.style) ?? st.options[0]
  const text = String(val.text ?? '').slice(0, st.maxLength ?? 40)
  const color = st.colors?.find((c) => c.id === val.color) ?? st.colors?.[0] ?? null
  // an empty message costs nothing and prints nothing
  return text.trim() ? { ...style, text, color } : { ...st.options[0], text: '', color }
}

/** Human line for a message step, e.g. 'Chocolate plaque: “Happy Birthday”'. */
function messageLine(lang, st, v) {
  if (!v || v.id === 'none') return null
  const col = v.id === 'piped' && v.color ? ` (${L(lang, v.color)})` : ''
  return `${L(lang, v)}${col}: “${v.text}”`
}

/** Returns an English error key when a selection cannot be ordered yet, else null. */
export function validateSelections(product, sel) {
  for (const st of product.steps) {
    if (st.kind !== 'message') continue
    const v = sel?.[st.id]
    if (v && v.style !== 'none' && !String(v.text ?? '').trim()) return 'Please type the message for the cake'
  }
  return null
}

export function piecesOf(product, r) {
  const q = product.steps.find((s) => s.kind === 'quantity')
  return q ? r[q.id]?.pieces ?? 1 : 1
}

const fmt = (tpl, label) => (tpl ? tpl.replace('{}', label) : label)
const sumTpl = (lang, st) => (st.summary ? L(lang, st, 'summary') : null)

export function priceOf(product, sel, lang = 'en') {
  const r = resolve(product, sel)
  const lines = []
  let custom = 0
  for (const st of product.steps) {
    if (st.kind === 'process' || st.kind === 'quantity') continue
    const v = r[st.id]
    for (const o of Array.isArray(v) ? v : v ? [v] : []) {
      if (o.price) {
        custom += o.price
        lines.push({ label: fmt(sumTpl(lang, st) || '{}', L(lang, o)), price: o.price })
      }
    }
  }
  const pieces = piecesOf(product, r)
  const unit = product.basePrice + custom
  return { base: product.basePrice, custom, unit, pieces, total: unit * pieces, lines }
}

const labelOf = (lang, o) => (o.short ? L(lang, o, 'short') : L(lang, o))

export function titleOf(product, sel, lang = 'en') {
  const r = resolve(product, sel)
  const join = lang === 'th' ? 'และ' : ' & '
  return L(lang, product, 'titleTemplate')
    .replace(/\{(\w+)\}/g, (_, id) => {
      const st = product.steps.find((s) => s.id === id)
      const v = r[id]
      if (Array.isArray(v)) return v.length ? v.map((o) => labelOf(lang, o)).join(join) : L(lang, st, 'emptyLabel') ?? ''
      return v ? labelOf(lang, v) : ''
    })
    .replace(/\s+/g, ' ')
    .trim()
}

/** Human summary lines, e.g. ["Strawberry Filling", "Fresh Cream", "2 Pound"] */
export function summaryOf(product, sel, { includeQty = true, lang = 'en' } = {}) {
  const r = resolve(product, sel)
  const out = []
  for (const st of product.steps) {
    if (st.kind === 'process' || st.inTitle || st.summary === false) continue
    if (st.kind === 'quantity' && !includeQty) continue
    const v = r[st.id]
    if (st.kind === 'message') {
      const line = messageLine(lang, st, v)
      if (line) out.push(line)
      continue
    }
    if (Array.isArray(v)) {
      if (v.length) out.push(fmt(sumTpl(lang, st), v.map((o) => L(lang, o)).join(', ')))
    } else if (v) {
      if (st.kind === 'color' && v.id === 'natural') continue
      if (v.id === 'none' || v.id === 'plain') continue
      out.push(fmt(sumTpl(lang, st), L(lang, v)))
    }
  }
  return out
}

/** Ingredient-level tallies for the baker, one entry per chosen option. */
export function prepLinesOf(product, sel, lang = 'en') {
  const r = resolve(product, sel)
  const out = []
  for (const st of product.steps) {
    if (st.kind === 'process' || st.kind === 'quantity') continue
    const v = r[st.id]
    if (st.kind === 'message') {
      const line = messageLine(lang, st, v)
      if (line) out.push({ step: L(lang, st), label: line })
      continue
    }
    for (const o of Array.isArray(v) ? v : v ? [v] : []) {
      if (o.id === 'none' || o.id === 'plain' || o.id === 'natural') continue
      out.push({ step: L(lang, st), label: st.inTitle ? L(lang, o) : fmt(sumTpl(lang, st) || '{}', L(lang, o)) })
    }
  }
  return out
}

let seq = 0
export const uid = (p = 'id') => `${p}_${Date.now().toString(36)}${(seq++).toString(36)}${Math.random().toString(36).slice(2, 6)}`

export function makeCartItem(type, sel, qty = 1) {
  const product = getProduct(type)
  const price = priceOf(product, sel)
  return {
    id: uid('ci'),
    type,
    name: product.name,
    title: titleOf(product, sel),
    summary: summaryOf(product, sel, { includeQty: false }),
    selections: JSON.parse(JSON.stringify(sel)),
    basePrice: price.base,
    customPrice: price.custom,
    unitPrice: price.unit,
    pieces: price.pieces,
    packPrice: price.total,
    qty,
    units: price.pieces * qty,
    lineTotal: price.total * qty,
  }
}

export const withQty = (item, qty) => ({ ...item, qty, units: item.pieces * qty, lineTotal: item.packPrice * qty })

/** Title + summary of a stored cart/order item in the current language. */
export function itemText(item, lang = 'en') {
  const product = getProduct(item.type)
  if (!product || lang === 'en') return { title: item.title, summary: item.summary }
  return { title: titleOf(product, item.selections, lang), summary: summaryOf(product, item.selections, { includeQty: false, lang }) }
}
