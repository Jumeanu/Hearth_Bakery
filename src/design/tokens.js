// Design tokens the owner can edit in the page. Everything visual reads these
// through CSS variables, so a change repaints the whole site instantly.
import { PRODUCTS } from '../data/products'

export const FONTS = {
  display: [
    { name: 'Anton', spec: null, fallback: 'Impact, sans-serif' },
    { name: 'Playfair Display', spec: 'ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,500', fallback: 'Georgia, serif' },
    { name: 'Cormorant Garamond', spec: 'ital,wght@0,400;0,500;0,600;0,700;1,400;1,500', fallback: 'Georgia, serif' },
    { name: 'Fraunces', spec: 'ital,wght@0,400;0,600;0,700;0,800;1,400', fallback: 'Georgia, serif' },
    { name: 'DM Serif Display', spec: 'ital@0;1', fallback: 'Georgia, serif' },
    { name: 'Libre Caslon Display', spec: null, fallback: 'Georgia, serif' },
    { name: 'Space Grotesk', spec: 'wght@400;500;600;700', fallback: 'system-ui, sans-serif' },
  ],
  displayTh: [
    { name: 'Noto Sans Thai', spec: 'wdth,wght@62.5..100,100..900' },
    { name: 'Noto Serif Thai', spec: 'wght@500;600;700' },
    { name: 'Trirong', spec: 'ital,wght@0,400;0,600;0,700;1,400' },
    { name: 'Chonburi', spec: null },
    { name: 'Mitr', spec: 'wght@400;500;600' },
    { name: 'Prompt', spec: 'ital,wght@0,400;0,500;0,600;0,700;1,400' },
    { name: 'Kanit', spec: 'ital,wght@0,400;0,500;0,600;1,400' },
  ],
  body: [
    { name: 'IBM Plex Sans', spec: 'wght@400;500;600;700' },
    { name: 'Manrope', spec: 'wght@400;500;600;700' },
    { name: 'Inter', spec: 'wght@400;500;600;700' },
    { name: 'DM Sans', spec: 'wght@400;500;600;700' },
    { name: 'Karla', spec: 'wght@400;500;600;700' },
  ],
  bodyTh: [
    { name: 'Noto Sans Thai', spec: 'wght@400;500;600' },
    { name: 'IBM Plex Sans Thai', spec: 'wght@400;500;600;700' },
    { name: 'Sarabun', spec: 'ital,wght@0,400;0,500;0,600;1,400' },
    { name: 'Anuphan', spec: 'wght@400;500;600' },
    { name: 'Prompt', spec: 'ital,wght@0,400;0,500;0,600;0,700;1,400' },
  ],
}

export const COLOR_KEYS = [
  { key: 'paper', label: 'Page background' },
  { key: 'highlight', label: 'Cards & surfaces' },
  { key: 'cream', label: 'Soft fill' },
  { key: 'beige', label: 'Rings & details' },
  { key: 'line', label: 'Thin lines' },
  { key: 'cocoa', label: 'Headings & buttons' },
  { key: 'ink', label: 'Body text' },
  { key: 'terracotta', label: 'Accent' },
  { key: 'sage', label: 'Success & progress' },
]

export const DEFAULT_DESIGN = {
  v: 1,
  colors: {
    paper: '#F1F2ED', highlight: '#FBFBF8', cream: '#E0E3DA', beige: '#BFC5B6', line: '#D3D7CB',
    cocoa: '#232B25', ink: '#232B25', terracotta: '#9E3F2C', sage: '#5E7A62',
  },
  accents: Object.fromEntries(PRODUCTS.map((p) => [p.type, p.accent])),
  fonts: { display: 'Anton', displayTh: 'Noto Sans Thai', body: 'IBM Plex Sans', bodyTh: 'IBM Plex Sans Thai' },
  headingWeight: 800,
  headingUpper: true,
  radius: 6,
  buttons: 'square',
  grain: false,
  motion: 'full',
  brand: 'HEARTH',
  copy: {
    th: { heroA: '', heroB: '', heroSub: '', tagline: '' },
    en: { heroA: '', heroB: '', heroSub: '', tagline: '' },
  },
}

export const PRESETS = [
  { id: 'twine', label: 'Tied with twine', colors: DEFAULT_DESIGN.colors },
  {
    id: 'original', label: 'Warm original',
    colors: { paper: '#F8F6F1', highlight: '#FFFDF8', cream: '#EDE4D7', beige: '#D9C7B5', line: '#E4DACB', cocoa: '#3A2922', ink: '#292522', terracotta: '#C97859', sage: '#9BAA91' },
  },
  {
    id: 'matcha', label: 'Matcha morning',
    colors: { paper: '#F5F5EE', highlight: '#FDFDF8', cream: '#E4E8D8', beige: '#C7CFB4', line: '#DCE1CF', cocoa: '#2F3A2A', ink: '#262B23', terracotta: '#7E9A55', sage: '#9BAA91' },
  },
  {
    id: 'blush', label: 'Strawberry blush',
    colors: { paper: '#FBF5F3', highlight: '#FFFCFB', cream: '#F4E2DE', beige: '#E5C6BF', line: '#EDDAD5', cocoa: '#4A2B2E', ink: '#2E2224', terracotta: '#D26A73', sage: '#A3B49B' },
  },
  {
    id: 'seasalt', label: 'Sea salt',
    colors: { paper: '#F4F6F6', highlight: '#FCFDFD', cream: '#E2E8EA', beige: '#C3CFD3', line: '#DBE2E4', cocoa: '#24323A', ink: '#1F272B', terracotta: '#5E8CA0', sage: '#93AE9A' },
  },
  {
    id: 'midnight', label: 'Midnight cocoa',
    colors: { paper: '#1E1714', highlight: '#2A211D', cream: '#382C26', beige: '#5A4A40', line: '#3E322C', cocoa: '#F3E8DC', ink: '#EADFD3', terracotta: '#E08E6D', sage: '#A9BC9F' },
  },
]

/** Deep-merge a saved design over the defaults so new tokens always have a value. */
export function normalize(saved) {
  const d = structuredClone(DEFAULT_DESIGN)
  if (!saved || typeof saved !== 'object') return d
  const isHex = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)
  for (const k of Object.keys(d.colors)) if (isHex(saved.colors?.[k])) d.colors[k] = saved.colors[k]
  for (const k of Object.keys(d.accents)) if (isHex(saved.accents?.[k])) d.accents[k] = saved.accents[k]
  for (const k of Object.keys(d.fonts)) {
    const list = FONTS[k].map((f) => f.name)
    if (list.includes(saved.fonts?.[k])) d.fonts[k] = saved.fonts[k]
  }
  if ([400, 500, 600, 700, 800].includes(saved.headingWeight)) d.headingWeight = saved.headingWeight
  if (typeof saved.headingUpper === 'boolean') d.headingUpper = saved.headingUpper
  if (Number.isFinite(saved.radius)) d.radius = Math.max(0, Math.min(40, saved.radius))
  if (['pill', 'soft', 'square'].includes(saved.buttons)) d.buttons = saved.buttons
  if (typeof saved.grain === 'boolean') d.grain = saved.grain
  if (['full', 'calm'].includes(saved.motion)) d.motion = saved.motion
  if (typeof saved.brand === 'string') d.brand = saved.brand.slice(0, 24)
  for (const l of ['th', 'en'])
    for (const k of Object.keys(d.copy[l])) if (typeof saved.copy?.[l]?.[k] === 'string') d.copy[l][k] = saved.copy[l][k].slice(0, 140)
  return d
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(' ')
const fam = (n) => `'${n}'`

/** Paint a design onto the document. */
export function applyDesign(d) {
  const root = document.documentElement
  const s = root.style
  for (const [k, v] of Object.entries(d.colors)) s.setProperty(`--c-${k}`, rgb(v))
  for (const [k, v] of Object.entries(d.accents)) {
    s.setProperty(`--accent-${k}`, v)
    s.setProperty(`--on-${k}`, luminance(v) > 0.45 ? '#232B25' : '#FBFBF8') // text on that colour
  }
  const dFall = FONTS.display.find((f) => f.name === d.fonts.display)?.fallback ?? 'Georgia, serif'
  s.setProperty('--font-display', `${fam(d.fonts.display)}, ${fam(d.fonts.displayTh)}, ${dFall}`)
  s.setProperty('--font-body', `${fam(d.fonts.body)}, ${fam(d.fonts.bodyTh)}, system-ui, sans-serif`)
  s.setProperty('--heading-weight', String(d.headingWeight))
  s.setProperty('--heading-case', d.headingUpper ? 'uppercase' : 'none')
  s.setProperty('--radius', `${d.radius}px`)
  s.setProperty('--btn-radius', d.buttons === 'pill' ? '9999px' : d.buttons === 'soft' ? `${Math.max(8, Math.round(d.radius * 0.5))}px` : '4px')
  root.dataset.grain = d.grain ? 'on' : 'off'
  root.classList.toggle('calm', d.motion === 'calm')
  const dark = luminance(d.colors.paper) < 0.3
  root.style.colorScheme = dark ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', d.colors.paper)
  loadFonts(d.fonts)
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const BASE_LOADED = ['Anton', 'IBM Plex Sans', 'IBM Plex Sans Thai', 'Noto Sans Thai']
function loadFonts(fonts) {
  const names = [...new Set(Object.values(fonts))].filter((n) => !BASE_LOADED.includes(n))
  const all = Object.values(FONTS).flat()
  const id = 'design-fonts'
  let link = document.getElementById(id)
  if (!names.length) return link?.remove()
  const q = names
    .map((n) => {
      const f = all.find((x) => x.name === n)
      return `family=${n.replace(/ /g, '+')}${f?.spec ? `:${f.spec}` : ''}`
    })
    .join('&')
  const href = `https://fonts.googleapis.com/css2?${q}&display=swap`
  if (!link) {
    link = document.createElement('link')
    link.id = id
    link.rel = 'stylesheet'
    document.head.appendChild(link)
  }
  if (link.href !== href) link.href = href
}
