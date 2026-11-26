// Aggregates confirmed orders into what the baker actually needs to make.
import { PRODUCTS } from '../data/products'
import { getProduct, prepLinesOf, itemText } from './config'
import { pname } from '../i18n'
import { PRODUCTION_STATUSES } from './domain'

export function productionFor(orders, date, lang = 'en') {
  const live = orders.filter((o) => PRODUCTION_STATUSES.includes(o.status) && (!date || o.fulfillment.date === date))
  const byType = {}
  for (const o of live) {
    for (const it of o.items) {
      const t = (byType[it.type] ??= { type: it.type, name: pname(lang, getProduct(it.type)), units: 0, groups: {}, prep: {} })
      const x = itemText(it, lang)
      t.units += it.units
      const g = (t.groups[x.title] ??= { title: x.title, units: 0, lines: {} })
      g.units += it.units
      for (const l of x.summary) g.lines[l] = (g.lines[l] ?? 0) + it.units
      for (const p of prepLinesOf(getProduct(it.type), it.selections, lang)) {
        const key = `${p.step}|${p.label}`
        t.prep[key] = { ...p, n: (t.prep[key]?.n ?? 0) + it.units }
      }
    }
  }
  return PRODUCTS.map((p) => byType[p.type]).filter(Boolean).map((t) => ({
    ...t,
    groups: Object.values(t.groups).sort((a, b) => b.units - a.units),
    prep: Object.values(t.prep).sort((a, b) => b.n - a.n),
  }))
}
