// Shared drawing kit for the stylised "soft 3D" bakery renders.
// Everything is SVG: crisp at any size, tiny, and animatable with CSS.

const toRgb = (h) => {
  const s = h.replace('#', '')
  const f = s.length === 3 ? s.split('').map((c) => c + c).join('') : s
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16))
}
const toHex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('')
export const mix = (a, b, t) => {
  const A = toRgb(a), B = toRgb(b)
  return toHex(A.map((v, i) => Math.round(v + (B[i] - v) * t)))
}
export const light = (h, t = 0.25) => mix(h, '#ffffff', t)
export const dark = (h, t = 0.25) => mix(h, '#1d120c', t)

const EASE = 'cubic-bezier(.22,1,.36,1)'
/** CSS-transitioned transform for SVG groups (smooth, GPU-friendly). */
export const tf = (transform, origin = '200px 300px', dur = 0.9) => ({
  transform,
  transformBox: 'view-box',
  transformOrigin: origin,
  transition: `transform ${dur}s ${EASE}, opacity .6s ease`,
})
export const fade = (on, dur = 0.6) => ({ opacity: on ? 1 : 0, transition: `opacity ${dur}s ease` })
const S = (c) => ({ stopColor: c, transition: 'stop-color .7s ease' })

export function Radial({ id, color, hl = 0.32, sh = 0.26, cx = '38%', cy = '30%', r = '78%' }) {
  return (
    <radialGradient id={id} cx={cx} cy={cy} r={r}>
      <stop offset="0" style={S(light(color, hl))} />
      <stop offset=".55" style={S(color)} />
      <stop offset="1" style={S(dark(color, sh))} />
    </radialGradient>
  )
}
export function Side({ id, color, sh = 0.28 }) {
  return (
    <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" style={S(dark(color, sh))} />
      <stop offset=".28" style={S(color)} />
      <stop offset=".5" style={S(light(color, 0.12))} />
      <stop offset=".78" style={S(color)} />
      <stop offset="1" style={S(dark(color, sh + 0.06))} />
    </linearGradient>
  )
}
export function Vert({ id, color, hl = 0.18, sh = 0.2 }) {
  return (
    <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" style={S(light(color, hl))} />
      <stop offset="1" style={S(dark(color, sh))} />
    </linearGradient>
  )
}

export function Shadow({ g, cx = 200, cy = 312, rx = 140, ry = 16, o = 0.2 }) {
  return (
    <>
      <defs>
        <filter id={`${g}sh`} x="-50%" y="-200%" width="200%" height="500%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#3A2922" opacity={o} filter={`url(#${g}sh)`} style={{ transition: 'all .9s ' + EASE }} />
    </>
  )
}

/** Deterministic pseudo-random for stable scatter layouts. */
export const rand = (seed) => {
  let x = Math.sin(seed * 9301 + 49297) * 233280
  return x - Math.floor(x)
}

const SPRINKLE = ['#E3A2A8', '#F3E1A2', '#BFE0CF', '#BCD3E6', '#FFFDF8', '#CDBFE3']

/** Ingredient bits — used on products, as floaters and as fly-in particles. */
export function Bit({ kind, x = 0, y = 0, s = 1, r = 0, v = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <BitShape kind={kind} v={v} />
    </g>
  )
}

function BitShape({ kind, v }) {
  switch (kind) {
    case 'strawberry':
      return (
        <g>
          <path d="M0 -8 C7 -10 11 -3 8 4 C6 9 2 12 0 13 C-2 12 -6 9 -8 4 C-11 -3 -7 -10 0 -8Z" fill="#D2434F" />
          <path d="M-3 -6 C-6 -3 -6 2 -4 5" stroke="#F08A8F" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".6" />
          {[[-3, -1], [3, -2], [0, 4], [-4, 5], [4, 4], [0, -4]].map(([a, b], i) => (
            <ellipse key={i} cx={a} cy={b} rx=".8" ry="1.2" fill="#F6E1A0" />
          ))}
          <path d="M-7 -8 L-2 -11 L0 -14 L2 -11 L7 -8 L2 -7 L0 -9 L-2 -7Z" fill="#6F8F4E" />
        </g>
      )
    case 'blueberry':
      return (
        <g>
          <circle r="7" fill="#3E4A82" />
          <circle cx="-2.4" cy="-2.4" r="2.6" fill="#8B95C9" opacity=".55" />
          <path d="M-2 -5.5 L0 -3.8 L2 -5.5" stroke="#262E5C" strokeWidth="1.2" fill="none" />
        </g>
      )
    case 'chocolate':
      return (
        <g>
          <path d="M-9 -5 L7 -8 L10 4 L-5 8Z" fill="#4A2A1E" />
          <path d="M-9 -5 L7 -8 L6 -5 L-7 -2Z" fill="#6E4433" />
        </g>
      )
    case 'chip':
      return <path d="M0 -6 C4 -2 6 2 5 4 C3 7 -3 7 -5 4 C-6 2 -4 -2 0 -6Z" fill="#3E2418" />
    case 'almond':
      return (
        <g>
          <ellipse rx="9" ry="4.2" fill="#E2B57E" />
          <ellipse rx="9" ry="4.2" fill="none" stroke="#B07B45" strokeWidth="1" />
          <path d="M-6 0 Q0 -1.6 6 0" stroke="#C9935A" strokeWidth=".8" fill="none" />
        </g>
      )
    case 'flower':
      return (
        <g>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy="-5" rx="3.6" ry="5.4" fill={v % 2 ? '#CDB6E3' : '#EBAFC0'} transform={`rotate(${a})`} />
          ))}
          <circle r="2.6" fill="#F2C14E" />
        </g>
      )
    case 'fruit':
      return v % 2 ? (
        <g>
          <circle r="8.5" fill="#E9A23B" />
          <circle r="7" fill="#F6C668" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <line key={a} x1="0" y1="0" x2="0" y2="-6.5" stroke="#E9A23B" strokeWidth="1" transform={`rotate(${a})`} />
          ))}
        </g>
      ) : (
        <g>
          <circle r="8.5" fill="#7FA03A" />
          <circle r="7" fill="#B9D46E" />
          <circle r="2.2" fill="#EEF3D2" />
          {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => (
            <ellipse key={a} cx="0" cy="-4.2" rx=".7" ry="1.2" fill="#2B2A1E" transform={`rotate(${a})`} />
          ))}
        </g>
      )
    case 'sprinkle':
      return <rect x="-4.5" y="-1.4" width="9" height="2.8" rx="1.4" fill={SPRINKLE[v % SPRINKLE.length]} />
    case 'coconut':
      return <path d="M-5 2 Q-2 -4 5 -2" stroke="#FFFDF8" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    case 'sugar':
      return (
        <g fill="#FFFFFF" opacity=".95">
          <circle r="1.6" />
          <circle cx="4" cy="2" r="1.1" />
          <circle cx="-3" cy="3" r="1" />
          <circle cx="2" cy="-3" r=".9" />
        </g>
      )
    case 'pistachio':
      return <path d="M-4 -3 L3 -4 L5 1 L1 4 L-4 2Z" fill={v % 2 ? '#9CB45E' : '#B9C97A'} />
    case 'sesame':
      return <ellipse rx="2.6" ry="1.4" fill="#F4E6C6" stroke="#D9C49A" strokeWidth=".4" />
    case 'herb':
      return (
        <g>
          <path d="M0 -6 C4 -3 4 3 0 6 C-4 3 -4 -3 0 -6Z" fill="#6E8B4C" />
          <path d="M0 -5 L0 5" stroke="#8FAA6A" strokeWidth=".7" />
        </g>
      )
    case 'cheese':
      return <path d="M-6 -4 L5 -5 L7 3 L-4 5Z" fill="#F0C35A" stroke="#D9A43B" strokeWidth=".8" />
    case 'salt':
      return <rect x="-2.4" y="-2.4" width="4.8" height="4.8" fill="#FFFFFF" stroke="#D8D2C8" strokeWidth=".5" transform="rotate(45)" />
    case 'smokedsalt':
      return <rect x="-2.4" y="-2.4" width="4.8" height="4.8" fill="#B9A797" stroke="#8C7B6C" strokeWidth=".5" transform="rotate(30)" />
    case 'nut':
      return <path d="M-5 -3 L3 -5 L6 1 L2 5 L-5 3Z" fill="#A46B3C" stroke="#7E4F29" strokeWidth=".8" />
    case 'macadamia':
      return (
        <g>
          <circle r="5.5" fill="#F1E3C4" />
          <circle cx="-1.6" cy="-1.6" r="2" fill="#FFF8E9" />
        </g>
      )
    case 'marshmallow':
      return <rect x="-5" y="-4" width="10" height="8" rx="3" fill="#FFF3EE" stroke="#F1D6CF" strokeWidth=".6" />
    case 'whitechoc':
      return <rect x="-4.5" y="-4" width="9" height="8" rx="1.6" fill="#F4ECDC" stroke="#E2D4BA" strokeWidth=".6" />
    case 'sunflower':
      return (
        <g>
          <path d="M0 -6 C3 -3 3 3 0 6 C-3 3 -3 -3 0 -6Z" fill="#8F9184" />
          <path d="M0 -5 L0 5" stroke="#E6E4D8" strokeWidth=".9" />
        </g>
      )
    case 'pumpkin':
      return <path d="M0 -6 C3.4 -3 3.4 3 0 6 C-3.4 3 -3.4 -3 0 -6Z" fill="#7E9A55" stroke="#5F7A3D" strokeWidth=".6" />
    case 'flax':
      return <ellipse rx="2.8" ry="1.6" fill="#7A4E2E" />
    case 'grain':
      return <ellipse rx="4" ry="2" fill={v % 2 ? '#D9C49A' : '#B7A27A'} stroke="#9F8960" strokeWidth=".5" />
    case 'olive':
      return (
        <g>
          <ellipse rx="6" ry="4.6" fill={v % 2 ? '#5D5B33' : '#3F2E35'} />
          <ellipse rx="2.2" ry="1.6" fill="#B03A48" opacity=".75" />
        </g>
      )
    case 'garlic':
      return <path d="M0 -6 C5 -3 4 4 0 6 C-4 4 -5 -3 0 -6Z" fill="#F3EBDA" stroke="#D8CBB1" strokeWidth=".7" />
    case 'cranberry':
      return v % 2 ? <path d="M-4 -3 L4 -4 L5 2 L-3 4Z" fill="#7E5232" /> : <circle r="3.6" fill="#B03A48" />
    case 'goldleaf':
      return <path d="M-6 -2 L-2 -6 L4 -4 L6 2 L1 5 L-5 3Z" fill="#D9B44A" stroke="#F1D88A" strokeWidth=".6" />
    case 'berrycrumb':
      return <path d="M-3 -2 L2 -3 L3 2 L-2 3Z" fill={v % 2 ? '#D8667A' : '#B83E58'} />
    case 'butter':
      return (
        <g>
          <path d="M-9 -3 L3 -8 L11 -4 L-1 1Z" fill="#FBE79F" />
          <path d="M-9 -3 L-1 1 L-1 8 L-9 4Z" fill="#E8C55A" />
          <path d="M-1 1 L11 -4 L11 3 L-1 8Z" fill="#F2D676" />
        </g>
      )
    case 'flour':
      return <circle r="6" fill="#FFFFFF" opacity=".85" />
    case 'wheat':
      return (
        <g>
          <path d="M0 14 L0 -12" stroke="#C99A55" strokeWidth="1.4" />
          {[-8, -3, 2, 7].map((yy) => (
            <g key={yy}>
              <ellipse cx="-3" cy={yy} rx="2.2" ry="4" fill="#DDB06A" transform={`rotate(-25 -3 ${yy})`} />
              <ellipse cx="3" cy={yy} rx="2.2" ry="4" fill="#D3A35A" transform={`rotate(25 3 ${yy})`} />
            </g>
          ))}
        </g>
      )
    case 'vanilla':
      return (
        <g>
          <path d="M-10 6 Q0 -2 10 -8" stroke="#3B2418" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <circle cx="7" cy="2" r="2.6" fill="#F6EED7" />
        </g>
      )
    default:
      return <circle r="5" fill="#D9C7B5" />
  }
}
