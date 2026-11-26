import { memo, useId } from 'react'
import { getProduct, resolve, stagesOf, piecesOf, defaultSelections } from '../../lib/config'
import { CakeArt, CroissantArt, CookieArt, MacaronArt, DonutArt } from './renderersA'
import { ShioPanArt, WholeWheatArt, SourdoughArt, BaguetteArt } from './renderersB'
import { Bit } from './kit'

// Registry: add a new bakery type by adding a schema + one renderer here.
export const RENDERERS = {
  cake: CakeArt,
  croissant: CroissantArt,
  cookie: CookieArt,
  macaron: MacaronArt,
  donut: DonutArt,
  shiopan: ShioPanArt,
  wholewheat: WholeWheatArt,
  sourdough: SourdoughArt,
  baguette: BaguetteArt,
}

const BEHIND = [
  { x: -78, y: -34, s: 0.62 },
  { x: 82, y: -30, s: 0.6 },
]

function BakeryVisual({ type, selections, stage = 'final', className = '' }) {
  const product = getProduct(type)
  const sel = selections ?? defaultSelections(product)
  const r = resolve(product, sel)
  const stages = stagesOf(product)
  const idx = stage === 'intro' ? -1 : stages.indexOf(stage)
  const at = (id) => idx >= 0 && stages.indexOf(id) <= idx
  const Art = RENDERERS[product.renderer]
  const g = 'v' + useId().replace(/[^a-zA-Z0-9]/g, '') + '_'
  const pieces = piecesOf(product, r)
  const showMany = product.multiples && (stage === 'final' || stage === 'qty') && pieces > 1
  const extra = showMany ? BEHIND.slice(0, pieces > 2 ? 2 : 1) : []

  return (
    <svg viewBox="0 0 400 400" className={className} role="img" aria-label={`${product.name} preview`}>
      {extra.map((b, i) => (
        <g key={i} className="v-fade" style={{ animationDelay: `${i * 120}ms` }} transform={`translate(${200 + b.x} ${200 + b.y}) scale(${b.s}) translate(-200 -200)`} opacity=".96">
          <Art r={r} at={at} stage="final" g={`${g}b${i}`} />
        </g>
      ))}
      <g transform={showMany ? 'translate(0 26) scale(.92) translate(16 0)' : undefined} style={{ transition: 'transform .8s' }}>
        <Art r={r} at={at} stage={stage} g={g} />
      </g>
    </svg>
  )
}

export default memo(BakeryVisual)

/** Small standalone ingredient icon (floaters, fly-ins, chips). */
export function BitIcon({ kind, size = 28, className = '', style }) {
  return (
    <svg viewBox="-16 -16 32 32" width={size} height={size} className={className} style={style} aria-hidden>
      <Bit kind={kind} s={1} />
    </svg>
  )
}
