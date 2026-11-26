import { useEffect, useRef } from 'react'
import { animate } from 'framer-motion'
import { baht } from '../../lib/domain'

/** Price that counts to its new value. */
export default function AnimatedNumber({ value, format = baht, className = '' }) {
  const ref = useRef(null)
  const prev = useRef(value)
  useEffect(() => {
    const from = prev.current
    prev.current = value
    if (!ref.current) return
    if (from === value) {
      ref.current.textContent = format(value)
      return
    }
    const c = animate(from, value, { duration: 0.6, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => ref.current && (ref.current.textContent = format(v)) })
    return () => c.stop()
  }, [value, format])
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {format(value)}
    </span>
  )
}
