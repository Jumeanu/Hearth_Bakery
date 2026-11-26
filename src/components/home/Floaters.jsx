import { motion, useTransform } from 'framer-motion'
import { BitIcon } from '../visuals/BakeryVisual'
import { rand } from '../visuals/kit'

/**
 * Three-depth ingredient field. `mx`/`my` are motion values in [-1, 1]
 * (mouse); each layer moves by a different amount to create parallax depth.
 */
export default function Floaters({ kinds, mx, my, density = 12, className = '' }) {
  const layers = [
    { depth: 8, scale: 0.7, blur: 1.5, opacity: 0.45 }, // background
    { depth: 22, scale: 1, blur: 0, opacity: 0.8 }, // midground
    { depth: 40, scale: 1.35, blur: 0, opacity: 0.95 }, // foreground
  ]
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden>
      {layers.map((l, li) => (
        <Layer key={li} l={l} li={li} kinds={kinds} mx={mx} my={my} n={Math.ceil(density / 3)} />
      ))}
    </div>
  )
}

function Layer({ l, li, kinds, mx, my, n }) {
  const x = useTransform(mx, (v) => v * l.depth)
  const y = useTransform(my, (v) => v * l.depth)
  return (
    <motion.div className="absolute inset-0" style={{ x, y }}>
      {[...Array(n)].map((_, i) => {
        const k = li * 17 + i * 5
        const left = 6 + rand(k) * 88
        const top = 8 + rand(k + 3) * 80
        // keep the centre clear for the product
        const cx = Math.abs(left - 50) < 16 && Math.abs(top - 50) < 22 ? (left < 50 ? left - 18 : left + 18) : left
        return (
          <div
            key={i}
            className="drift absolute"
            style={{ left: `${cx}%`, top: `${top}%`, '--d': `${12 + rand(k + 1) * 10}s`, animationDelay: `${-rand(k + 2) * 10}s`, opacity: l.opacity, filter: l.blur ? `blur(${l.blur}px)` : undefined }}
          >
            <BitIcon kind={kinds[(i + li) % kinds.length]} size={Math.round((18 + rand(k + 4) * 16) * l.scale)} />
          </div>
        )
      })}
    </motion.div>
  )
}
