import { rand } from '../visuals/kit'

/**
 * Visual stand-in for a PromptPay QR (portfolio prototype — not scannable).
 * Deterministic per amount so it feels "generated".
 */
export default function DemoQR({ seed = 1, size = 180 }) {
  const n = 25
  const cells = []
  const finder = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7)
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      if (finder(x, y)) continue
      if (rand(seed * 0.013 + x * 31 + y * 17) > 0.52) cells.push([x, y])
    }
  const F = ({ x, y }) => (
    <g transform={`translate(${x} ${y})`}>
      <rect width="7" height="7" rx="1.4" fill="#3A2922" />
      <rect x="1" y="1" width="5" height="5" rx="1" fill="#FFFDF8" />
      <rect x="2" y="2" width="3" height="3" rx=".6" fill="#3A2922" />
    </g>
  )
  return (
    <svg viewBox={`-1 -1 ${n + 2} ${n + 2}`} width={size} height={size} role="img" aria-label="Demo payment QR code">
      <rect x="-1" y="-1" width={n + 2} height={n + 2} fill="#FFFDF8" />
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x + 0.08} y={y + 0.08} width=".84" height=".84" rx=".2" fill="#3A2922" />
      ))}
      <F x={0} y={0} />
      <F x={n - 7} y={0} />
      <F x={0} y={n - 7} />
      <rect x={n / 2 - 2.5} y={n / 2 - 2.5} width="5" height="5" rx="1.2" fill="#C97859" />
    </svg>
  )
}
