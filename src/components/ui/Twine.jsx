/**
 * Baker's twine: the one line that runs down the home page and leads the eye.
 * `d` is drawn on a 100 × 100 grid stretched over the parent, so a section's
 * exit point (x at y=100) must match the next section's entry (x at y=0).
 */
export default function Twine({ d, className = '', viewBox = '0 0 100 100' }) {
  return (
    <svg viewBox={viewBox} preserveAspectRatio="none" className={`twine pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden>
      <path d={d} />
      <path d={d} className="twist" />
    </svg>
  )
}
