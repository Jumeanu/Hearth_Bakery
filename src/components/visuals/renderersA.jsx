// Renderers: Cake, Croissant, Cookie, Macaron, Donut.
// Contract: ({ r: resolved options, at: stageId => reached?, stage, g: unique id prefix })
import { motion } from 'framer-motion'
import { Bit, Radial, Side, Vert, Shadow, dark, light, tf, fade, rand } from './kit'

const cyl = (x1, x2, yTop, yBot, rx, ry) => `M${x1} ${yTop} L${x1} ${yBot} A${rx} ${ry} 0 0 0 ${x2} ${yBot} L${x2} ${yTop} Z`
const spring = { type: 'spring', stiffness: 70, damping: 16 }

/** Spread chosen bit kinds across fixed positions. */
function scatter(kinds, points) {
  if (!kinds.length) return []
  return points.map((p, i) => ({ ...p, kind: kinds[i % kinds.length], i }))
}

/* ---------------------------------- CAKE ---------------------------------- */
// When a message is on the cake, toppings move to a ring around the edge.
const CAKE_RING = [
  [-100, 2], [-84, -12], [-58, -21], [-22, -26], [22, -26], [58, -21], [84, -12], [100, 2], [-86, 15], [86, 15], [-52, 24], [52, 24],
]
const CAKE_TOP = [
  [-62, -2], [-28, -12], [12, -14], [50, -6], [78, 4], [-80, 6], [-44, 10], [-6, 6], [32, 10], [62, 14], [0, -2], [-20, 18], [20, 22],
]
export function CakeArt({ r, at, stage, g }) {
  const base = r.base?.swatch ?? '#F1D9A4'
  const fill = r.filling?.swatch ?? '#D24E5A'
  const cream = r.cream?.swatch ?? '#FBF6EC'
  const tops = (r.topping ?? []).map((o) => o.bit ?? o.id)
  const hasFill = at('filling')
  const split = stage === 'filling'
  const creamed = at('cream')
  const topped = at('topping')
  const scale = at('size') ? r.size?.scale ?? 0.92 : 0.9
  const upperY = hasFill ? (split ? -58 : 0) : 12
  const choc = tops.includes('chocolate')
  const msg = at('message') && r.message && r.message.id !== 'none' ? r.message : null
  const items = topped ? scatter(tops, (msg ? CAKE_RING : CAKE_TOP).map(([x, y]) => ({ x, y }))) : []

  return (
    <g style={tf(`scale(${scale})`, '200px 300px')}>
      <defs>
        <Side id={`${g}sp`} color={base} />
        <Radial id={`${g}st`} color={light(base, 0.08)} cy="20%" />
        <Side id={`${g}fs`} color={fill} sh={0.2} />
        <Side id={`${g}cs`} color={cream} sh={0.12} />
        <Radial id={`${g}ct`} color={cream} hl={0.6} sh={0.08} />
        <clipPath id={`${g}cr`}>
          <motion.rect key={String(creamed)} x="40" y="140" width="320" initial={{ height: creamed ? 0 : 200 }} animate={{ height: 200 }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} />
        </clipPath>
      </defs>
      <Shadow g={g} cy={304} rx={150} />
      {/* cake stand */}
      <ellipse cx="200" cy="302" rx="150" ry="30" fill="#FFFDF8" stroke="#E4DACB" />
      <ellipse cx="200" cy="300" rx="150" ry="28" fill="#F6F1E8" />

      {/* lower sponge */}
      <path d={cyl(80, 320, 250, 296, 120, 28)} fill={`url(#${g}sp)`} />
      <ellipse cx="200" cy="250" rx="120" ry="28" fill={`url(#${g}st)`} />
      {/* filling */}
      <g style={{ ...fade(hasFill), ...tf(`translateY(${hasFill ? 0 : 6}px)`) }}>
        <path d={cyl(82, 318, 236, 250, 118, 27)} fill={`url(#${g}fs)`} />
        <ellipse cx="200" cy="236" rx="118" ry="27" fill={fill} style={{ transition: 'fill .7s' }} />
        <ellipse cx="170" cy="230" rx="60" ry="9" fill="#fff" opacity=".18" />
      </g>
      {/* upper sponge */}
      <g style={tf(`translateY(${upperY}px)`)}>
        <path d={cyl(80, 320, 188, 236, 120, 28)} fill={`url(#${g}sp)`} />
        <ellipse cx="200" cy="188" rx="120" ry="28" fill={`url(#${g}st)`} />
        {[...Array(14)].map((_, i) => (
          <circle key={i} cx={95 + rand(i) * 210} cy={200 + rand(i + 40) * 30} r={1.2 + rand(i + 9)} fill={dark(base, 0.15)} opacity=".35" />
        ))}
      </g>

      {/* cream coat, spread from the top down */}
      {creamed && (
        <g clipPath={`url(#${g}cr)`}>
          <path d={cyl(74, 326, 178, 300, 126, 30)} fill={`url(#${g}cs)`} />
          <ellipse cx="200" cy="178" rx="126" ry="30" fill={`url(#${g}ct)`} />
          <path d="M110 176 Q200 158 292 176" stroke={light(cream, 0.5)} strokeWidth="3" fill="none" opacity=".7" />
          <path d="M140 186 Q205 172 268 186" stroke={dark(cream, 0.06)} strokeWidth="2" fill="none" opacity=".6" />
          {[...Array(7)].map((_, i) => (
            <path key={i} d={`M${92 + i * 36} 214 q6 40 0 76`} stroke={light(cream, 0.4)} strokeWidth="2" fill="none" opacity=".35" />
          ))}
        </g>
      )}
      {/* chocolate drip */}
      {creamed && choc && (
        <g className="v-fade">
          <path
            d={`M74 178 A126 30 0 0 0 326 178 L326 186 ${[...Array(10)].map((_, i) => {
              const x = 326 - (i + 1) * 25.2
              const len = 14 + rand(i + 3) * 26
              const yEdge = 178 + 30 * Math.sqrt(Math.max(0, 1 - ((x - 200) / 126) ** 2))
              return `L${x + 7} ${yEdge + 6} Q${x + 4} ${yEdge + len} ${x} ${yEdge + len} Q${x - 4} ${yEdge + len} ${x - 4} ${yEdge + 6}`
            }).join(' ')} L74 186 Z`}
            fill="#4A2A1E"
          />
          <ellipse cx="200" cy="178" rx="122" ry="28" fill="#5A3424" />
          <ellipse cx="180" cy="172" rx="70" ry="10" fill="#fff" opacity=".12" />
        </g>
      )}
      {/* piped rosettes, back half */}
      {creamed &&
        [...Array(14)].map((_, i) => {
          const a = (i / 14) * Math.PI * 2
          const x = 200 + Math.cos(a) * 110, y = 178 + Math.sin(a) * 24
          if (Math.sin(a) >= 0) return null
          return <Rosette key={i} x={x} y={y} c={cream} d={i} />
        })}
      {items.map((it) => (
        <g key={`${it.kind}${it.i}`} transform={`translate(${200 + it.x} ${178 + it.y})`}>
          <g className="v-drop" style={{ animationDelay: `${it.i * 50}ms` }}>
            <Bit kind={it.kind} s={msg ? 1.25 : 1.5} r={rand(it.i) * 60 - 30} v={it.i} />
          </g>
        </g>
      ))}
      {creamed && msg && <CakeMessage msg={msg} g={g} />}
      {creamed &&
        [...Array(14)].map((_, i) => {
          const a = (i / 14) * Math.PI * 2
          const x = 200 + Math.cos(a) * 110, y = 178 + Math.sin(a) * 24
          if (Math.sin(a) < 0) return null
          return <Rosette key={i} x={x} y={y} c={cream} d={i} />
        })}
    </g>
  )
}

/** Writing on the cake: piped icing straight on the cream, or a chocolate plaque. */
function CakeMessage({ msg, g }) {
  const text = msg.text
  const len = Math.max(4, [...text].length)
  const MSG_FONT = "Charm, 'Noto Serif Thai', cursive"
  if (msg.id === 'plaque') {
    const fs = Math.min(17, 150 / (len * 0.52))
    const w = Math.max(96, Math.min(176, len * fs * 0.56 + 30))
    return (
      <g transform="translate(200 177) rotate(-4) scale(1 .8)">
        <g className="v-drop">
          <defs>
            <linearGradient id={`${g}pl`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#5E3828" />
              <stop offset="1" stopColor="#2E1A12" />
            </linearGradient>
          </defs>
          <rect x={-w / 2 + 3} y={-14} width={w} height={36} rx="7" fill="#1d120c" opacity=".25" />
          <rect x={-w / 2} y={-19} width={w} height={36} rx="7" fill={`url(#${g}pl)`} />
          <rect x={-w / 2 + 4} y={-15} width={w - 8} height={28} rx="5" fill="none" stroke="#7A4E3A" strokeWidth="1" />
          <path d={`M${-w / 2 + 10} -16 H${w / 2 - 10}`} stroke="#fff" strokeOpacity=".18" strokeWidth="2" strokeLinecap="round" />
          <text x="0" y={fs * 0.32} textAnchor="middle" fontFamily={MSG_FONT} fontWeight="700" fontSize={fs} fill="#F6E9D2">
            {text}
          </text>
        </g>
      </g>
    )
  }
  const fs = Math.min(30, 200 / (len * 0.5))
  const color = msg.color?.swatch ?? '#4A2A1E'
  return (
    <g transform="translate(200 178) scale(1 .62)">
      <defs>
        <clipPath id={`${g}mc`}>
          <motion.rect key={`${text.length > 0}`} x="-130" y="-40" height="80" initial={{ width: 0 }} animate={{ width: 260 }} transition={{ duration: 1.3, ease: 'easeInOut' }} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${g}mc)`}>
        <text x="1.5" y={fs * 0.34 + 2} textAnchor="middle" fontFamily={MSG_FONT} fontWeight="700" fontSize={fs} fill="#1d120c" opacity=".14">
          {text}
        </text>
        <text x="0" y={fs * 0.34} textAnchor="middle" fontFamily={MSG_FONT} fontWeight="700" fontSize={fs} fill="none" stroke="#FFF8EC" strokeWidth="4" strokeLinejoin="round" opacity=".9">
          {text}
        </text>
        <text x="0" y={fs * 0.34} textAnchor="middle" fontFamily={MSG_FONT} fontWeight="700" fontSize={fs} fill={color} stroke={light(color, 0.35)} strokeWidth=".6" paintOrder="stroke">
          {text}
        </text>
      </g>
    </g>
  )
}
function Rosette({ x, y, c, d }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="v-pop" style={{ animationDelay: `${600 + d * 40}ms` }}>
        <circle r="11" fill={light(c, 0.2)} stroke={dark(c, 0.1)} strokeWidth=".8" />
        <path d="M-6 1 Q0 -8 6 0 Q0 5 -3 0" stroke={dark(c, 0.12)} strokeWidth="1.2" fill="none" />
      </g>
    </g>
  )
}

/* ------------------------------- CROISSANT -------------------------------- */
const LOBES = [
  { x: 84, y: 280, rx: 20, ry: 11, r: -48 },
  { x: 316, y: 280, rx: 20, ry: 11, r: 48 },
  { x: 116, y: 258, rx: 36, ry: 23, r: -34 },
  { x: 284, y: 258, rx: 36, ry: 23, r: 34 },
  { x: 152, y: 236, rx: 44, ry: 34, r: -16 },
  { x: 248, y: 236, rx: 44, ry: 34, r: 16 },
  { x: 200, y: 226, rx: 54, ry: 45, r: 0 },
]
export function CroissantArt({ r, at, stage, g }) {
  const d = r.dough
  const baked = at('bake')
  const folded = at('fold')
  const color = baked ? d?.baked ?? '#D58E45' : d?.swatch ?? '#F2DDB2'
  const filling = r.filling
  const tops = (r.topping ?? []).map((o) => o.bit ?? o.id)
  const lerp = (a, b, t) => a + (b - a) * t
  return (
    <g>
      <defs>
        <Radial id={`${g}d`} color={color} hl={baked ? 0.3 : 0.2} sh={baked ? 0.32 : 0.14} />
      </defs>
      <Shadow g={g} cy={300} rx={folded ? 140 : 130} />
      {/* flat laminated sheet */}
      <g style={{ ...fade(!folded), ...tf(folded ? 'scale(.7)' : 'scale(1)', '200px 260px') }}>
        <path d="M86 296 Q200 318 314 296 L214 140 Q200 128 186 140 Z" fill={`url(#${g}d)`} />
        {at('butter') &&
          [0.15, 0.32, 0.5, 0.68, 0.84].map((t, i) => (
            <path key={i} className="v-fade" style={{ animationDelay: `${i * 120}ms` }} d={`M${lerp(92, 186, t)} ${lerp(298, 142, t)} Q200 ${lerp(314, 136, t)} ${lerp(308, 214, t)} ${lerp(298, 142, t)}`} stroke={light(color, 0.45)} strokeWidth="2" fill="none" opacity=".8" />
          ))}
        {stage === 'butter' && (
          <g className="v-press">
            <rect x="146" y="214" width="108" height="44" rx="7" fill="#F5D776" stroke="#E2BE4E" />
            <rect x="152" y="218" width="60" height="10" rx="4" fill="#FCEBA6" opacity=".8" />
          </g>
        )}
        {at('filling') && filling && filling.id !== 'plain' && (
          <g className="v-pop" key={filling.id}>
            {filling.id === 'chocolate' ? (
              <>
                <rect x="150" y="268" width="100" height="10" rx="3" fill="#4B2A1C" />
                <rect x="156" y="282" width="88" height="10" rx="3" fill="#5A3424" />
              </>
            ) : (
              <ellipse cx="200" cy="282" rx="62" ry="12" fill={filling.swatch} stroke={dark(filling.swatch, 0.15)} />
            )}
          </g>
        )}
      </g>
      {/* crescent */}
      <g style={{ ...fade(folded), ...tf(folded ? 'scale(1)' : 'scale(.8) translateY(20px)', '200px 260px') }}>
        {LOBES.map((l, i) => (
          <g key={i} transform={`rotate(${l.r} ${l.x} ${l.y})`}>
            <ellipse cx={l.x} cy={l.y} rx={l.rx} ry={l.ry} fill={`url(#${g}d)`} stroke={dark(color, 0.18)} strokeWidth="1" />
            <path d={`M${l.x - l.rx * 0.8} ${l.y + l.ry * 0.1} Q${l.x} ${l.y - l.ry * 0.9} ${l.x + l.rx * 0.8} ${l.y + l.ry * 0.1}`} stroke={dark(color, 0.2)} strokeWidth="1.4" fill="none" opacity=".55" />
            {d?.stripe && <path d={`M${l.x - l.rx * 0.7} ${l.y + l.ry * 0.45} Q${l.x} ${l.y - l.ry * 0.3} ${l.x + l.rx * 0.7} ${l.y + l.ry * 0.45}`} stroke={d.stripe} strokeWidth={l.ry * 0.22} fill="none" opacity=".85" strokeLinecap="round" />}
            {baked && <ellipse cx={l.x - l.rx * 0.25} cy={l.y - l.ry * 0.45} rx={l.rx * 0.45} ry={l.ry * 0.16} fill="#fff" opacity=".22" />}
          </g>
        ))}
        {at('topping') && tops.includes('chocolate') && (
          <path className="v-fade" d="M102 252 L130 228 L152 254 L176 212 L200 248 L224 210 L248 254 L270 226 L298 252" stroke="#4A2A1E" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {at('topping') &&
          tops.filter((t) => t !== 'chocolate').map((t, ti) =>
            [...Array(t === 'sugar' ? 22 : 9)].map((_, i) => {
              const k = i + ti * 31
              const lobe = LOBES[2 + (k % 5)]
              return (
                <g key={`${t}${i}`} transform={`translate(${lobe.x + (rand(k) - 0.5) * lobe.rx * 1.2} ${lobe.y - lobe.ry * 0.55 + (rand(k + 7) - 0.5) * lobe.ry * 0.6})`}>
                  <g className="v-drop" style={{ animationDelay: `${i * 35}ms` }}>
                    <Bit kind={t} s={t === 'sugar' ? 1 : 1.15} r={rand(k + 3) * 80 - 40} v={k} />
                  </g>
                </g>
              )
            }),
          )}
      </g>
    </g>
  )
}

/* --------------------------------- COOKIE --------------------------------- */
const CHUNKS = [...Array(13)].map((_, i) => {
  const a = rand(i + 1) * Math.PI * 2, d = Math.sqrt(rand(i + 20)) * 0.82
  return [Math.cos(a) * d, Math.sin(a) * d]
})
export function CookieArt({ r, at, g }) {
  const b = r.base
  const shaped = at('shape')
  const baked = at('bake')
  const tex = r.texture ?? { thick: 15, bake: 0.14, id: 'chewy' }
  const color = baked ? dark(b?.baked ?? '#C68E50', tex.bake) : b?.swatch ?? '#E8C690'
  const mix = (r.mixin ?? []).map((o) => o.bit ?? o.id)
  const tops = (r.topping ?? []).map((o) => o.bit ?? o.id)
  const rx = shaped ? 124 : 84, ry = shaped ? 50 : 84, cy = shaped ? 236 : 220
  const thick = shaped ? (baked ? tex.thick : 18) : 0
  const tr = { duration: 1, ease: [0.22, 1, 0.36, 1] }
  return (
    <g>
      <defs>
        <Radial id={`${g}c`} color={color} hl={0.22} sh={0.22} />
      </defs>
      <Shadow g={g} cy={300} rx={shaped ? 150 : 100} />
      <motion.ellipse cx="200" initial={false} animate={{ cy: cy + thick, rx, ry }} transition={tr} fill={dark(color, 0.22)} style={{ transition: 'fill .7s' }} />
      <motion.ellipse cx="200" initial={false} animate={{ cy, rx, ry }} transition={tr} fill={`url(#${g}c)`} />
      {baked && tex.id === 'crispy' && <ellipse cx="200" cy={cy} rx={rx - 4} ry={ry - 3} fill="none" stroke={dark(color, 0.2)} strokeWidth="8" opacity=".45" />}
      {baked &&
        ['M150 222 q20 -8 34 4', 'M214 214 q18 10 40 2', 'M168 252 q24 6 44 -6', 'M240 244 q14 -6 26 6'].map((p, i) => (
          <path key={i} d={p} stroke={light(color, 0.25)} strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" className="v-fade" />
        ))}
      {at('mixin') &&
        scatter(mix, CHUNKS.map(([x, y]) => ({ x, y }))).map((it) => (
          <g key={`${it.kind}${it.i}`} style={{ transform: `translate(${200 + it.x * rx}px, ${cy + it.y * ry}px)`, transition: 'transform 1s cubic-bezier(.22,1,.36,1)' }}>
            <g className="v-drop" style={{ animationDelay: `${it.i * 40}ms` }}>
              <Bit kind={it.kind} s={1.5} r={rand(it.i) * 90} v={it.i} />
            </g>
          </g>
        ))}
      {at('topping') && tops.includes('chocolate') && (
        <path className="v-fade" d={`M${200 - rx * 0.7} ${cy - 6} q30 -24 50 4 t50 -2 t50 4 t40 -4`} stroke="#4A2A1E" strokeWidth="4" fill="none" strokeLinecap="round" />
      )}
      {at('topping') &&
        tops.filter((t) => t !== 'chocolate').map((t, ti) =>
          [...Array(t === 'salt' || t === 'sugar' ? 14 : 6)].map((_, i) => {
            const k = i * 3 + ti * 17
            const [x, y] = CHUNKS[k % CHUNKS.length]
            return (
              <g key={`${t}${i}`} transform={`translate(${200 + (x + (rand(k) - 0.5) * 0.3) * rx} ${cy + (y + (rand(k + 2) - 0.5) * 0.3) * ry})`}>
                <g className="v-drop" style={{ animationDelay: `${i * 40}ms` }}>
                  <Bit kind={t} s={1.1} r={rand(k) * 90} v={k} />
                </g>
              </g>
            )
          }),
        )}
    </g>
  )
}

/* -------------------------------- MACARON --------------------------------- */
const scallop = (y, x1, x2, h) => {
  let p = `M${x1} ${y}`
  for (let x = x1; x < x2; x += 8) p += ` q4 ${h} 8 0`
  return p
}
export function MacaronArt({ r, at, stage, g }) {
  const shell = r.color && r.color.id !== 'natural' ? r.color.swatch : r.shell?.swatch ?? '#F3E6C8'
  const fill = r.filling?.swatch ?? '#F6ECD8'
  const together = at('sandwich')
  const hasFill = at('filling')
  const deco = at('decoration') ? r.decoration?.id : null
  const topY = together ? 0 : stage === 'filling' ? -70 : -56
  const botY = together ? 0 : 36
  return (
    <g>
      <defs>
        <Radial id={`${g}s`} color={shell} hl={0.35} sh={0.16} cy="25%" />
        <Vert id={`${g}f`} color={fill} />
      </defs>
      <Shadow g={g} cy={302} rx={120} />
      {/* bottom shell */}
      <g style={tf(`translateY(${botY}px)`)}>
        <path d="M108 250 L292 250 Q292 286 200 288 Q108 286 108 250Z" fill={`url(#${g}s)`} />
        <path d={`${scallop(250, 110, 290, -6)} L290 238 L110 238 Z`} fill={light(shell, 0.2)} stroke={dark(shell, 0.08)} strokeWidth=".6" />
        <g style={{ ...fade(hasFill), ...tf(hasFill ? 'scaleY(1)' : 'scaleY(.2)', '200px 238px') }}>
          <path d="M106 238 Q104 214 120 212 L280 212 Q296 214 294 238 Z" fill={`url(#${g}f)`} />
          <path d="M120 216 L280 216" stroke="#fff" strokeWidth="3" opacity=".25" strokeLinecap="round" />
        </g>
      </g>
      {/* top shell */}
      <g style={tf(`translateY(${topY}px)`)}>
        <path d={`${scallop(212, 110, 290, 6)} L290 200 L110 200 Z`} fill={light(shell, 0.2)} stroke={dark(shell, 0.08)} strokeWidth=".6" />
        <path d="M108 202 Q108 136 200 134 Q292 136 292 202Z" fill={`url(#${g}s)`} />
        <ellipse cx="168" cy="158" rx="34" ry="9" fill="#fff" opacity=".3" transform="rotate(-10 168 158)" />
        {deco === 'gold' && (
          <g className="v-pop">
            <Bit kind="goldleaf" x={220} y={156} s={3} r={20} />
            <Bit kind="goldleaf" x={244} y={170} s={1.6} r={-30} />
          </g>
        )}
        {deco === 'drizzle' && <path className="v-fade" d="M124 182 L150 150 L170 186 L196 142 L218 186 L244 146 L264 184 L282 166" stroke="#4A2A1E" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
        {deco === 'berry' &&
          [...Array(12)].map((_, i) => (
            <g key={i} transform={`translate(${150 + rand(i) * 110} ${150 + rand(i + 5) * 30})`}>
              <g className="v-drop" style={{ animationDelay: `${i * 40}ms` }}>
                <Bit kind="berrycrumb" s={1.6} r={rand(i) * 90} v={i} />
              </g>
            </g>
          ))}
      </g>
    </g>
  )
}

/* --------------------------------- DONUT ---------------------------------- */
const ring = (cx, cy, rx, ry, hrx, hry, hcy = cy) =>
  `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${rx * 2} 0 a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z M${cx - hrx} ${hcy} a${hrx} ${hry} 0 1 0 ${hrx * 2} 0 a${hrx} ${hry} 0 1 0 ${-hrx * 2} 0Z`
function wavyRing(cx, cy, rx, ry, hrx, hry) {
  let p = ''
  for (let i = 0; i <= 96; i++) {
    const t = (i / 96) * Math.PI * 2
    const k = 1 + 0.05 * Math.sin(t * 9) + (Math.sin(t) > 0.2 ? 0.04 * Math.sin(t * 4) : 0)
    p += `${i ? 'L' : 'M'}${(cx + Math.cos(t) * rx * k).toFixed(1)} ${(cy + Math.sin(t) * ry * k).toFixed(1)}`
  }
  return `${p}Z M${cx - hrx} ${cy} a${hrx} ${hry} 0 1 0 ${hrx * 2} 0 a${hrx} ${hry} 0 1 0 ${-hrx * 2} 0Z`
}
export function DonutArt({ r, at, g }) {
  const d = r.dough
  const shaped = at('shape')
  const fried = at('fry')
  const color = fried ? d?.baked ?? '#C8843E' : d?.swatch ?? '#EBCB98'
  const filled = at('filling') && r.filling && r.filling.id !== 'none'
  const glazed = at('glaze')
  const glaze = r.glaze?.swatch ?? '#5A3424'
  const tops = (r.topping ?? []).map((o) => o.bit ?? o.id)
  const pts = [...Array(22)].map((_, i) => {
    const t = (i / 22) * Math.PI * 2 + rand(i) * 0.2
    const f = i % 2 ? 0.5 : 0.78
    return { x: 200 + Math.cos(t) * (48 + 62 * f), y: 226 + Math.sin(t) * (28 + 40 * f), i }
  })
  return (
    <g>
      <defs>
        <Radial id={`${g}d`} color={color} hl={0.22} sh={0.2} cx="40%" cy="25%" />
        <Radial id={`${g}gz`} color={glaze} hl={0.4} sh={0.12} cx="38%" cy="22%" />
        <mask id={`${g}m`}>
          <rect width="400" height="400" fill="#fff" />
          <circle cx="318" cy="236" r={filled ? 34 : 0} fill="#000" style={{ transition: 'r .6s' }} />
        </mask>
        <clipPath id={`${g}clip`}>
          <ellipse cx="200" cy="232" rx="128" ry="82" />
        </clipPath>
      </defs>
      <Shadow g={g} cy={300} rx={shaped ? 150 : 100} />
      {/* proofed ball */}
      <g style={{ ...fade(!shaped), ...tf(shaped ? 'scale(1.2)' : 'scale(1)', '200px 240px') }}>
        <circle cx="200" cy="230" r="82" fill={`url(#${g}d)`} />
      </g>
      <g mask={`url(#${g}m)`} style={{ ...fade(shaped), ...tf(shaped ? 'scale(1)' : 'scale(.7)', '200px 240px') }}>
        <path d={ring(200, 246, 128, 76, 40, 18, 238)} fillRule="evenodd" fill={dark(color, 0.18)} style={{ transition: 'fill .7s' }} />
        {fried && <path d={ring(200, 240, 127, 75, 40, 18, 232)} fillRule="evenodd" fill="none" stroke={light(color, 0.55)} strokeWidth="5" opacity=".55" />}
        <path d={ring(200, 228, 128, 76, 40, 20)} fillRule="evenodd" fill={`url(#${g}d)`} />
        {glazed && (
          <g className="v-fade" key={r.glaze?.id}>
            <path d={wavyRing(200, 222, 112, 64, 48, 26)} fillRule="evenodd" fill={`url(#${g}gz)`} opacity={r.glaze?.id === 'sugar' ? 0.75 : 1} />
            <path d="M120 200 Q160 176 214 178" stroke="#fff" strokeWidth="5" fill="none" opacity=".35" strokeLinecap="round" />
          </g>
        )}
        {glazed &&
          at('topping') &&
          scatter(tops, pts).map((it) => (
            <g key={`${it.kind}${it.i}`} transform={`translate(${it.x} ${it.y})`}>
              <g className="v-drop" style={{ animationDelay: `${it.i * 30}ms` }}>
                <Bit kind={it.kind} s={1.3} r={rand(it.i) * 180} v={it.i} />
              </g>
            </g>
          ))}
      </g>
      {/* bite, revealing the filling */}
      {shaped && (
        <g style={fade(filled)}>
          <circle cx="318" cy="236" r="34" fill="none" stroke={light(color, 0.35)} strokeWidth="5" clipPath={`url(#${g}clip)`} opacity=".9" />
          <ellipse cx="306" cy="240" rx="18" ry="14" fill={r.filling?.swatch ?? 'transparent'} stroke={dark(r.filling?.swatch ?? '#ccc', 0.15)} />
          <ellipse cx="301" cy="236" rx="7" ry="4" fill="#fff" opacity=".3" />
        </g>
      )}
    </g>
  )
}
