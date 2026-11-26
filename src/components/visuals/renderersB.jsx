// Renderers: Shio Pan, Whole Wheat, Sourdough, Baguette.
import { motion } from 'framer-motion'
import { Bit, Radial, Side, Shadow, dark, light, tf, fade, rand } from './kit'

const tr = { duration: 1, ease: [0.22, 1, 0.36, 1] }

function Sprinkle({ kinds, n, area, seed = 0, s = 1.1 }) {
  return kinds.flatMap((k, ki) =>
    [...Array(n(k))].map((_, i) => {
      const q = seed + i * 7 + ki * 29
      const [x, y] = area(rand(q), rand(q + 3))
      return (
        <g key={`${k}${i}`} transform={`translate(${x} ${y})`}>
          <g className="v-drop" style={{ animationDelay: `${i * 35}ms` }}>
            <Bit kind={k} s={s} r={rand(q + 5) * 120 - 60} v={q} />
          </g>
        </g>
      )
    }),
  )
}

/* -------------------------------- SHIO PAN -------------------------------- */
export function ShioPanArt({ r, at, stage, g }) {
  const d = r.dough
  const rolled = at('roll')
  const baked = at('bake')
  const color = baked ? d?.baked ?? '#D59852' : d?.swatch ?? '#F2DDB1'
  const butter = r.butter
  const salt = at('salt') ? r.salt : null
  const tops = (r.topping ?? []).map((o) => o.bit ?? o.id)
  return (
    <g>
      <defs>
        <Radial id={`${g}d`} color={color} hl={0.26} sh={0.26} cy="22%" />
      </defs>
      <Shadow g={g} cy={302} rx={150} />
      {/* triangle sheet */}
      <g style={{ ...fade(!rolled), ...tf(rolled ? 'scale(.7)' : 'scale(1)', '200px 280px') }}>
        <path d="M112 298 Q200 314 288 298 L210 118 Q200 106 190 118 Z" fill={`url(#${g}d)`} />
        <path d="M150 230 Q200 240 250 230" stroke={light(color, 0.3)} strokeWidth="2" fill="none" opacity=".6" />
        {at('butter') && butter && (
          <g className="v-press" key={butter.id}>
            <rect x="146" y="266" width="108" height="24" rx="11" fill={butter.swatch} stroke={dark(butter.swatch, 0.15)} />
            <rect x="154" y="270" width="64" height="6" rx="3" fill="#fff" opacity=".35" />
            {butter.fleck && [...Array(9)].map((_, i) => <circle key={i} cx={156 + rand(i) * 90} cy={272 + rand(i + 4) * 14} r="1.6" fill={butter.fleck} />)}
          </g>
        )}
      </g>
      {/* rolled */}
      <g style={{ ...fade(rolled), ...tf(rolled ? 'scale(1)' : 'scale(.8) translateY(20px)', '200px 260px') }}>
        {baked && (
          <path className="v-fade" d="M58 284 Q70 270 120 276 Q200 268 280 276 Q330 270 344 286 Q336 300 300 302 Q200 312 100 302 Q62 300 58 284Z" fill={dark(color, 0.12)} opacity=".9" />
        )}
        {baked && [...Array(10)].map((_, i) => <circle key={i} cx={74 + i * 28} cy={292 + rand(i) * 8} r={3 + rand(i + 3) * 3} fill={light(color, 0.1)} opacity=".6" />)}
        <path d="M68 254 C76 196 148 174 200 174 C252 174 324 196 332 254 C324 286 252 294 200 294 C148 294 76 286 68 254Z" fill={`url(#${g}d)`} />
        {[118, 158, 200, 242, 282].map((x, i) => (
          <path key={i} d={`M${x - 10} ${180 + Math.abs(x - 200) * 0.12} Q${x + 16} 236 ${x - 6} ${290 - Math.abs(x - 200) * 0.08}`} stroke={dark(color, 0.2)} strokeWidth="2.4" fill="none" opacity=".45" />
        ))}
        {baked && <path d="M120 196 Q200 172 280 196" stroke="#fff" strokeWidth="9" opacity=".22" fill="none" strokeLinecap="round" />}
        {salt && (
          <Sprinkle kinds={[salt.bit ?? 'salt']} n={() => 14} seed={3} s={salt.id === 'fleur' ? 1.5 : 1.25} area={(a, b) => [120 + a * 160, 186 + b * 22 - Math.abs(a - 0.5) * 6]} />
        )}
        {at('topping') && <Sprinkle kinds={tops} n={(k) => (k === 'sesame' ? 18 : 7)} seed={11} area={(a, b) => [110 + a * 180, 196 + b * 34]} />}
      </g>
    </g>
  )
}

/* ------------------------------- WHOLE WHEAT ------------------------------ */
export function WholeWheatArt({ r, at, g }) {
  const f = r.flour
  const shaped = at('shape')
  const baked = at('bake')
  const color = baked ? f?.baked ?? '#8A5A33' : f?.swatch ?? '#C79E6E'
  const seeds = (r.seeds ?? []).map((o) => o.bit ?? o.id)
  const scale = at('size') ? r.size?.scale ?? 0.92 : 0.92
  return (
    <g style={tf(`scale(${scale})`, '200px 304px')}>
      <defs>
        <Radial id={`${g}d`} color={color} hl={0.22} sh={0.22} />
        <Side id={`${g}s`} color={color} />
      </defs>
      <Shadow g={g} cy={306} rx={shaped ? 150 : 110} />
      {/* dough ball */}
      <g style={{ ...fade(!shaped), ...tf(shaped ? 'scale(1.15)' : 'scale(1)', '200px 260px') }}>
        <path d="M110 296 C100 210 150 168 200 168 C250 168 300 210 290 296 Q200 310 110 296Z" fill={`url(#${g}d)`} />
        {f?.fleck && [...Array(26)].map((_, i) => <circle key={i} cx={130 + rand(i) * 140} cy={200 + rand(i + 8) * 90} r="1.8" fill={dark(color, 0.35)} />)}
        {at('seeds') && <Sprinkle kinds={seeds} n={() => 8} seed={1} area={(a, b) => [140 + a * 120, 178 + b * 34]} />}
      </g>
      {/* tin loaf */}
      <g style={{ ...fade(shaped), ...tf(shaped ? 'scale(1)' : 'scale(.85) translateY(16px)', '200px 280px') }}>
        <path d="M92 302 L92 212 C92 160 140 144 200 144 C260 144 308 160 308 212 L308 302 Q200 314 92 302Z" fill={`url(#${g}s)`} />
        <path d="M92 214 C92 160 140 144 200 144 C260 144 308 160 308 214 C280 196 120 196 92 214Z" fill={`url(#${g}d)`} />
        {f?.fleck && [...Array(30)].map((_, i) => <circle key={i} cx={100 + rand(i) * 200} cy={160 + rand(i + 8) * 140} r="1.6" fill={dark(color, 0.3)} opacity=".7" />)}
        {baked && <path className="v-fade" d="M130 176 Q200 156 270 176" stroke={light(color, 0.35)} strokeWidth="7" fill="none" strokeLinecap="round" />}
        {at('seeds') && <Sprinkle kinds={seeds} n={() => 10} seed={5} area={(a, b) => [110 + a * 180, 156 + b * 36 + Math.abs(a - 0.5) * 18]} s={1.2} />}
      </g>
    </g>
  )
}

/* -------------------------------- SOURDOUGH ------------------------------- */
const HOLES = { small: [10, 3, 5], medium: [8, 5, 9], large: [7, 7, 15] }
export function SourdoughArt({ r, at, stage, g }) {
  const st = r.starter
  const showJar = !at('dough')
  const shaped = at('shape')
  const baked = at('bake')
  const boule = (r.shape?.id ?? 'boule') === 'boule'
  const dough = '#EEDFC3'
  const color = baked ? st?.crust ?? '#6B4424' : dough
  const mix = (r.mixin ?? []).map((o) => o.bit ?? o.id)
  const risen = at('ferment')
  const scale = at('size') ? r.size?.scale ?? 0.94 : 0.94
  const rx = shaped ? (boule ? 124 : 158) : risen ? 100 : 84
  const ry = shaped ? (boule ? 92 : 70) : risen ? 92 : 80
  const cy = shaped ? (boule ? 222 : 236) : 228
  const score = boule ? 'M150 182 Q200 150 258 186' : 'M90 214 Q200 172 312 206'
  const holes = HOLES[r.texture?.holes ?? 'medium']
  return (
    <g style={tf(`scale(${scale})`, '200px 306px')}>
      <defs>
        <Radial id={`${g}d`} color={color} hl={baked ? 0.2 : 0.3} sh={baked ? 0.3 : 0.12} cy="22%" />
        <radialGradient id={`${g}fl`} cx="45%" cy="30%" r="50%">
          <stop offset="0" stopColor="#fff" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <Shadow g={g} cy={306} rx={shaped ? 160 : 110} />
      {/* starter jar */}
      <g style={{ ...fade(showJar), ...tf(showJar ? 'translateX(0)' : 'translateX(-60px) scale(.6)', '200px 300px') }}>
        <rect x="140" y="120" width="120" height="186" rx="26" fill="#FFFDF8" opacity=".55" stroke="#C8B9A6" strokeWidth="2" />
        <rect x="132" y="108" width="136" height="22" rx="8" fill="#D9C7B5" />
        <path d={`M144 ${196 - (st?.bubbles ?? 6) * 3} Q200 ${186 - (st?.bubbles ?? 6) * 3} 256 ${196 - (st?.bubbles ?? 6) * 3} L256 282 Q256 302 236 302 L164 302 Q144 302 144 282Z`} fill={st?.swatch ?? '#EADCC0'} style={{ transition: 'all .7s' }} />
        <line x1="140" y1="214" x2="260" y2="214" stroke="#C97859" strokeWidth="3" opacity=".6" />
        {[...Array(st?.bubbles ?? 6)].map((_, i) => (
          <circle key={i} className="v-bubble" style={{ animationDelay: `${i * 0.45}s` }} cx={158 + rand(i) * 84} cy={230 + rand(i + 3) * 60} r={2 + rand(i + 6) * 4} fill="#fff" opacity=".7" />
        ))}
      </g>
      {/* dough → loaf */}
      <g style={fade(!showJar)}>
        <motion.ellipse cx="200" initial={false} animate={{ cy, rx, ry }} transition={tr} fill={`url(#${g}d)`} transform={shaped && !boule ? 'rotate(-6 200 236)' : undefined} />
        {shaped && !baked && <motion.ellipse cx="200" initial={false} animate={{ cy, rx, ry }} transition={tr} fill={`url(#${g}fl)`} />}
        {baked && (
          <g className="v-fade">
            {[...Array(16)].map((_, i) => (
              <circle key={i} cx={200 + (rand(i) - 0.5) * rx * 1.2} cy={cy - ry * 0.4 + (rand(i + 9) - 0.5) * ry * 0.5} r={3 + rand(i + 2) * 6} fill="#fff" opacity=".22" />
            ))}
          </g>
        )}
        {risen && !shaped && [...Array(9)].map((_, i) => <circle key={i} cx={150 + rand(i) * 100} cy={180 + rand(i + 2) * 90} r={2 + rand(i + 4) * 3} fill="none" stroke={dark(dough, 0.15)} className="v-fade" />)}
        {!shaped && <Sprinkle kinds={mix} n={() => 7} seed={4} s={1.5} area={(a, b) => [140 + a * 120, 180 + b * 90]} />}
        {shaped && mix.length > 0 && <Sprinkle kinds={mix} n={() => 4} seed={9} s={1.4} area={(a, b) => [200 + (a - 0.5) * rx * 1.4, cy + ry * 0.2 + b * ry * 0.5]} />}
        {at('score') && (
          <g key={`${boule}`}>
            {baked && <path d={score} stroke={light('#EEDFC3', 0.2)} strokeWidth="16" fill="none" strokeLinecap="round" transform={boule ? undefined : 'rotate(-6 200 236)'} />}
            <motion.path d={score} stroke={baked ? dark(color, 0.35) : '#B9A07E'} strokeWidth={baked ? 4 : 3} fill="none" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: 'easeInOut' }} transform={boule ? undefined : 'rotate(-6 200 236)'} />
          </g>
        )}
      </g>
      {/* slice for the final reveal */}
      {stage === 'final' && (
        <g transform="translate(250 228)">
        <g className="v-pop" style={{ animationDelay: '400ms' }}>
          <path d="M0 80 C0 20 40 0 76 0 C112 0 152 20 152 80 Z" fill={dark(color, 0.1)} />
          <path d="M8 80 C8 26 44 8 76 8 C108 8 144 26 144 80 Z" fill="#F4E8D2" />
          {[...Array(holes[0] * 2)].map((_, i) => (
            <ellipse key={i} cx={22 + rand(i + 50) * 108} cy={26 + rand(i + 70) * 48} rx={holes[1] * (0.5 + rand(i + 3) * 0.8)} ry={holes[1] * (0.35 + rand(i + 1) * 0.5)} fill="#D9C6A6" />
          ))}
          {mix.slice(0, 2).map((k, i) => <Bit key={k} kind={k} x={46 + i * 56} y={56 - i * 18} s={1.3} v={i} />)}
        </g>
        </g>
      )}
    </g>
  )
}

/* -------------------------------- BAGUETTE -------------------------------- */
export function BaguetteArt({ r, at, g }) {
  const d = r.dough
  const shaped = at('shape')
  const scored = at('score')
  const baked = at('bake')
  const depth = r.texture?.depth ?? 0
  const bakedC = depth >= 0 ? dark(d?.baked ?? '#C9893F', depth) : light(d?.baked ?? '#C9893F', -depth * 1.6)
  const color = baked ? bakedC : d?.swatch ?? '#EFDDB8'
  const L = shaped ? r.size?.length ?? 290 : 150
  const H = shaped ? 58 : 130
  const x = 200 - L / 2, y = 236 - H / 2
  const cuts = (r.size?.length ?? 290) < 240 ? 3 : 5
  return (
    <g>
      <defs>
        <linearGradient id={`${g}b`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: light(color, 0.22), transition: 'stop-color .7s' }} />
          <stop offset=".5" style={{ stopColor: color, transition: 'stop-color .7s' }} />
          <stop offset="1" style={{ stopColor: dark(color, 0.3), transition: 'stop-color .7s' }} />
        </linearGradient>
      </defs>
      <Shadow g={g} cy={300} rx={shaped ? L / 2 + 20 : 100} />
      <g transform="rotate(-12 200 240)">
        <motion.rect initial={false} animate={{ x, y, width: L, height: H, rx: H / 2 }} transition={tr} fill={`url(#${g}b)`} />
        {d?.fleck && shaped && [...Array(28)].map((_, i) => <circle key={i} cx={x + 14 + rand(i) * (L - 28)} cy={y + 10 + rand(i + 4) * (H - 20)} r="1.6" fill={dark(color, 0.35)} />)}
        {scored &&
          [...Array(cuts)].map((_, i) => {
            const cx = x + (L / (cuts + 1)) * (i + 1)
            return (
              <g key={`${i}-${L}`} transform={`rotate(-24 ${cx} ${y + H / 2})`}>
                <ellipse className="v-fade" style={{ animationDelay: `${i * 140}ms` }} cx={cx} cy={y + H / 2 - 4} rx={L / (cuts + 1) * 0.55} ry={baked ? 7 : 2.4} fill={baked ? light(color, 0.45) : dark(color, 0.18)} />
                {baked && <path d={`M${cx - L / (cuts + 1) * 0.5} ${y + H / 2 - 8} Q${cx} ${y + H / 2 - 16} ${cx + L / (cuts + 1) * 0.5} ${y + H / 2 - 8}`} stroke={dark(color, 0.25)} strokeWidth="2.5" fill="none" />}
              </g>
            )
          })}
        {baked && r.texture?.dust && [...Array(30)].map((_, i) => <circle key={i} cx={x + rand(i) * L} cy={y + 6 + rand(i + 2) * 16} r={1.5 + rand(i + 5) * 2.5} fill="#fff" opacity=".5" />)}
        {baked && <rect x={x + 16} y={y + 8} width={L - 32} height="8" rx="4" fill="#fff" opacity=".18" />}
      </g>
    </g>
  )
}
