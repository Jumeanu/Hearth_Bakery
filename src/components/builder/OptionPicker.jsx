import { motion } from 'framer-motion'
import { Check, Plus } from 'lucide-react'
import { BitIcon } from '../visuals/BakeryVisual'
import { useI18n, L } from '../../i18n'

/**
 * Renders any step kind from the schema. No product-specific logic lives here.
 * single · multi · color · quantity
 */
export default function OptionPicker({ step, value, onChange, accent }) {
  if (step.kind === 'color') return <ColorPicker step={step} value={value} onChange={onChange} />
  if (step.kind === 'quantity') return <QuantityPicker step={step} value={value} onChange={onChange} />
  if (step.kind === 'message') return <MessagePicker step={step} value={value} onChange={onChange} />

  const { t, lang } = useI18n()
  const multi = step.kind === 'multi'
  const chosen = multi ? value ?? [] : [value]
  const toggle = (o) => {
    if (!multi) return onChange(o.id, o)
    const has = chosen.includes(o.id)
    if (has) return onChange(chosen.filter((x) => x !== o.id), null)
    if (step.max && chosen.length >= step.max) return onChange([...chosen.slice(1), o.id], o)
    onChange([...chosen, o.id], o)
  }

  return (
    <div>
      {multi && (
        <p className="mb-3 text-xs text-cocoa/50">
          {t('{n} of {max} selected', { n: chosen.length, max: step.max })}
          {step.default?.length ? '' : t(' · optional')}
        </p>
      )}
      <div className="no-scrollbar -mx-5 flex snap-x gap-2.5 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 xl:gap-3" role={multi ? 'group' : 'radiogroup'} aria-label={L(lang, step)}>
        {step.options.map((o, i) => {
          const on = chosen.includes(o.id)
          return (
            <motion.button
              key={o.id}
              type="button"
              role={multi ? 'checkbox' : 'radio'}
              aria-checked={on}
              onClick={() => toggle(o)}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04, duration: 0.5 }}
              whileTap={{ scale: 0.97 }}
              className={`group relative flex min-w-[164px] snap-start items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-colors duration-300 sm:min-w-0 ${
                on ? 'border-cocoa bg-cocoa text-highlight' : 'border-line bg-highlight text-cocoa hover:border-cocoa/40'
              }`}
            >
              <Swatch o={o} on={on} accent={accent} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-semibold">{L(lang, o)}</span>
                <span className={`block truncate text-xs ${on ? 'text-highlight/60' : 'text-cocoa/50'}`}>{o.note ? L(lang, o, 'note') : o.price ? `+฿${o.price}` : t('Included')}</span>
              </span>
              {o.note && o.price > 0 && <span className={`text-xs tabular-nums ${on ? 'text-highlight/70' : 'text-cocoa/50'}`}>+฿{o.price}</span>}
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${on ? 'border-highlight bg-highlight text-cocoa' : 'border-cocoa/20 text-transparent'}`}>
                {on && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>
                    <Check size={12} strokeWidth={3} />
                  </motion.span>
                )}
              </span>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

function Swatch({ o, on, accent }) {
  if (o.bit)
    return (
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${on ? 'bg-highlight/15' : 'bg-paper'}`}>
        <BitIcon kind={o.bit} size={24} />
      </span>
    )
  if (o.swatch)
    return <span className="h-10 w-10 shrink-0 rounded-full border border-black/5 shadow-inner" style={{ background: `radial-gradient(circle at 35% 30%, #ffffff66, transparent 55%), ${o.swatch}` }} />
  return (
    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-serif text-sm ${on ? 'bg-highlight/15' : 'bg-paper'}`} style={{ color: on ? undefined : accent }}>
      {o.label.slice(0, 1)}
    </span>
  )
}

function ColorPicker({ step, value, onChange }) {
  const { t, lang } = useI18n()
  const custom = typeof value === 'string' && value.startsWith('custom:') ? value.slice(7) : null
  return (
    <div className="flex flex-wrap items-center gap-3">
      {step.options.map((o) => {
        const on = value === o.id
        return (
          <button key={o.id} type="button" onClick={() => onChange(o.id, o)} className="group flex flex-col items-center gap-2" aria-pressed={on}>
            <span className={`relative flex h-14 w-14 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-105 ${on ? 'ring-2 ring-cocoa ring-offset-4 ring-offset-paper' : ''}`} style={{ background: o.swatch ?? 'conic-gradient(from 180deg, #F3E6C8, #7A4E3A, #B5C98A, #F0B5BC, #F3E6C8)' }}>
              {on && <Check size={16} className="text-cocoa/70" />}
            </span>
            <span className="text-[11px] font-medium text-cocoa/70">{L(lang, o)}</span>
          </button>
        )
      })}
      <label className="group flex cursor-pointer flex-col items-center gap-2">
        <span className={`relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-dashed border-cocoa/30 transition group-hover:border-cocoa ${custom ? 'ring-2 ring-cocoa ring-offset-4 ring-offset-paper' : ''}`} style={{ background: custom ?? undefined }}>
          {!custom && <Plus size={16} className="text-cocoa/60" />}
          <input type="color" className="absolute inset-0 cursor-pointer opacity-0" value={custom ?? '#e7c6d8'} onChange={(e) => onChange(`custom:${e.target.value}`, { swatch: e.target.value })} aria-label={t('Custom shell colour')} />
        </span>
        <span className="text-[11px] font-medium text-cocoa/70">{t('Custom')}{step.customPrice ? ` +฿${step.customPrice}` : ''}</span>
      </label>
    </div>
  )
}

function QuantityPicker({ step, value, onChange }) {
  const { t } = useI18n()
  return (
    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
      {step.options.map((o) => {
        const on = value === o.id
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id, o)}
            className={`flex flex-col items-center rounded-2xl border px-3 py-5 transition-colors duration-300 ${on ? 'border-cocoa bg-cocoa text-highlight' : 'border-line bg-highlight text-cocoa hover:border-cocoa/40'}`}
            aria-pressed={on}
          >
            <span className="font-serif text-4xl tabular-nums">{o.pieces}</span>
            <span className={`mt-1 text-[11px] uppercase tracking-[.14em] ${on ? 'text-highlight/60' : 'text-cocoa/50'}`}>{t(o.label).replace(/^\d+\s/, '')}</span>
          </button>
        )
      })}
    </div>
  )
}

/** Cake message: style (none / piped / chocolate plaque), the text, and the icing colour. */
function MessagePicker({ step, value, onChange }) {
  const { t, lang } = useI18n()
  const v = value ?? step.default
  const set = (patch, opt) => onChange({ ...v, ...patch }, opt)
  const max = step.maxLength ?? 28
  return (
    <div className="space-y-5">
      <div className="grid gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label={L(lang, step)}>
        {step.options.map((o) => {
          const on = v.style === o.id
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => set({ style: o.id }, o)}
              className={`flex flex-col items-start gap-2 rounded-2xl border px-4 py-4 text-left transition-colors duration-300 ${on ? 'border-cocoa bg-cocoa text-highlight' : 'border-line bg-highlight text-cocoa hover:border-cocoa/40'}`}
            >
              <MessageIcon id={o.id} on={on} />
              <span className="text-[14px] font-semibold leading-tight">{L(lang, o)}</span>
              <span className={`text-xs ${on ? 'text-highlight/60' : 'text-cocoa/50'}`}>{o.price ? `+฿${o.price}` : L(lang, o, 'note')}</span>
            </button>
          )
        })}
      </div>

      {v.style !== 'none' && (
        <div className="space-y-4">
          <div>
            <label htmlFor="cake-message" className="label">
              {t('Your message')}
            </label>
            <div className="relative">
              <input
                id="cake-message"
                className="input pr-16 font-[Charm,cursive] text-xl"
                maxLength={max}
                value={v.text}
                placeholder={t('e.g. Happy Birthday Mae')}
                onChange={(e) => set({ text: e.target.value })}
                autoComplete="off"
              />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs tabular-nums text-cocoa/40">
                {v.text.length}/{max}
              </span>
            </div>
            {!v.text.trim() && <p className="mt-1.5 text-xs text-terracotta">{t('Type the words you want on the cake.')}</p>}
          </div>
          {v.style === 'piped' && (
            <div>
              <p className="label">{t('Icing colour')}</p>
              <div className="flex flex-wrap gap-2">
                {step.colors.map((c) => (
                  <button key={c.id} type="button" onClick={() => set({ color: c.id })} aria-pressed={v.color === c.id} className={`flex items-center gap-2 rounded-full border px-3 py-2 text-sm ${v.color === c.id ? 'border-cocoa bg-highlight' : 'border-line bg-highlight/60'}`}>
                    <span className="h-4 w-4 rounded-full" style={{ background: c.swatch }} />
                    {L(lang, c)}
                  </button>
                ))}
              </div>
            </div>
          )}
          {v.style === 'plaque' && <p className="text-xs text-cocoa/55">{t('Written in white chocolate on a dark chocolate plaque, placed in the centre.')}</p>}
        </div>
      )}
    </div>
  )
}

function MessageIcon({ id, on }) {
  const c = on ? 'currentColor' : 'rgb(var(--c-cocoa))'
  return (
    <svg viewBox="0 0 40 24" className="h-6 w-10" aria-hidden>
      <ellipse cx="20" cy="14" rx="18" ry="8" fill="none" stroke={c} strokeOpacity=".35" />
      {id === 'piped' && <path d="M8 14 q3 -6 6 0 t6 0 t6 0 t6 0" fill="none" stroke={c} strokeWidth="1.6" strokeLinecap="round" />}
      {id === 'plaque' && (
        <>
          <rect x="9" y="9" width="22" height="10" rx="2" fill={c} opacity=".85" />
          <path d="M12 14 h16" stroke={on ? 'rgb(var(--c-cocoa))' : '#fff'} strokeWidth="1.2" strokeDasharray="2 1.5" />
        </>
      )}
    </svg>
  )
}
