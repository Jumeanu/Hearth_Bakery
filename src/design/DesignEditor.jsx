import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Brush, Check, ChevronDown, Copy, RotateCcw, X } from 'lucide-react'
import { useDesign } from '.'
import { COLOR_KEYS, DEFAULT_DESIGN, FONTS, PRESETS } from './tokens'
import { PRODUCTS } from '../data/products'
import { useI18n, pname } from '../i18n'
import { useStore } from '../store/store'

/** Floating button + side panel. Rendered only for the owner and Editors. */
export default function DesignEditor() {
  const ds = useDesign()
  const { t } = useI18n()
  if (!ds.canEdit) return null
  return (
    <>
      {!ds.open && (
        <button
          onClick={ds.startEditing}
          className="fixed bottom-5 left-5 z-[65] flex items-center gap-2 rounded-full bg-cocoa px-4 py-3 text-[12px] font-semibold text-highlight shadow-lift transition hover:-translate-y-0.5"
          style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <Brush size={15} /> {t('Edit design')}
          {ds.dirty && <span className="h-2 w-2 rounded-full bg-terracotta" title={t('Unsaved changes')} />}
        </button>
      )}
      <AnimatePresence>{ds.open && <Panel />}</AnimatePresence>
    </>
  )
}

function Panel() {
  const ds = useDesign()
  const { toast } = useStore()
  const { t, lang } = useI18n()
  const d = ds.design
  const [busy, setBusy] = useState(false)
  const [code, setCode] = useState('')
  const set = (fn) => ds.update((x) => (fn(x), x))

  const save = async () => {
    setBusy(true)
    try {
      await ds.save()
      toast(t(ds.shared ? 'Design published for everyone' : 'Design saved in this browser'))
    } catch {
      toast(t('Could not save. Check your connection and try again.'), 'error')
    }
    setBusy(false)
  }
  const copy = async () => {
    const json = JSON.stringify(d)
    try {
      await navigator.clipboard.writeText(json)
      toast(t('Design code copied'))
    } catch {
      setCode(json)
    }
  }
  const paste = () => {
    try {
      const obj = JSON.parse(code)
      ds.update(() => obj)
      setCode('')
      toast(t('Design code applied — save to keep it'))
    } catch {
      toast(t('That design code is not valid'), 'error')
    }
  }

  return (
    <motion.aside
      className="fixed bottom-0 right-0 top-0 z-[75] flex w-full max-w-[400px] flex-col border-l border-line bg-paper shadow-lift"
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', stiffness: 260, damping: 32 }}
      aria-label={t('Design editor')}
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-4" style={{ paddingTop: 'max(16px, env(safe-area-inset-top, 0px))' }}>
        <div>
          <p className="eyebrow">{t('Design editor')}</p>
          <p className="text-xs text-cocoa/55">{t(ds.shared ? 'Changes preview live. Save to publish for everyone.' : 'Changes preview live. Saved in this browser only.')}</p>
        </div>
        <button onClick={() => ds.setOpen(false)} className="rounded-full p-2 hover:bg-cream" aria-label={t('Close')} title={t('Hide panel (keeps your draft)')}>
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto px-5 py-4">
        <Section title={t('Colour presets')} open>
          <div className="grid grid-cols-2 gap-2">
            {PRESETS.map((p) => (
              <button key={p.id} onClick={() => set((x) => (x.colors = { ...p.colors }))} className="flex items-center gap-2 rounded-xl border border-line bg-highlight p-2 text-left text-xs text-cocoa hover:border-cocoa/40">
                <span className="flex">
                  {['paper', 'cocoa', 'terracotta', 'sage'].map((k) => (
                    <span key={k} className="-mr-1.5 h-5 w-5 rounded-full border border-black/10" style={{ background: p.colors[k] }} />
                  ))}
                </span>
                <span className="ml-2 truncate">{t(p.label)}</span>
              </button>
            ))}
          </div>
        </Section>

        <Section title={t('Colours')} open>
          {COLOR_KEYS.map((c) => (
            <ColorRow key={c.key} label={t(c.label)} value={d.colors[c.key]} onChange={(v) => set((x) => (x.colors[c.key] = v))} />
          ))}
        </Section>

        <Section title={t('Bakery accent colours')}>
          {PRODUCTS.map((p) => (
            <ColorRow key={p.type} label={pname(lang, p)} value={d.accents[p.type]} onChange={(v) => set((x) => (x.accents[p.type] = v))} />
          ))}
        </Section>

        <Section title={t('Typography')} open>
          <FontSelect label={t('Headings (English)')} list={FONTS.display} value={d.fonts.display} onChange={(v) => set((x) => (x.fonts.display = v))} />
          <FontSelect label={t('Headings (Thai)')} list={FONTS.displayTh} value={d.fonts.displayTh} onChange={(v) => set((x) => (x.fonts.displayTh = v))} />
          <FontSelect label={t('Body text (English)')} list={FONTS.body} value={d.fonts.body} onChange={(v) => set((x) => (x.fonts.body = v))} />
          <FontSelect label={t('Body text (Thai)')} list={FONTS.bodyTh} value={d.fonts.bodyTh} onChange={(v) => set((x) => (x.fonts.bodyTh = v))} />
          <Range label={t('Heading weight')} min={400} max={800} step={100} value={d.headingWeight} onChange={(v) => set((x) => (x.headingWeight = v))} />
          <Toggle label={t('Uppercase English headings')} on={d.headingUpper} onChange={(v) => set((x) => (x.headingUpper = v))} />
        </Section>

        <Section title={t('Shape & corners')}>
          <Range label={t('Corner roundness')} min={0} max={40} step={2} value={d.radius} suffix="px" onChange={(v) => set((x) => (x.radius = v))} />
          <p className="label mt-3">{t('Button shape')}</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              ['pill', 'Pill'],
              ['soft', 'Soft corners'],
              ['square', 'Square'],
            ].map(([id, l]) => (
              <button key={id} onClick={() => set((x) => (x.buttons = id))} className={`border px-2 py-2 text-xs ${d.buttons === id ? 'border-cocoa bg-cocoa text-highlight' : 'border-line bg-highlight text-cocoa'}`} style={{ borderRadius: id === 'pill' ? 999 : id === 'soft' ? 10 : 3 }}>
                {t(l)}
              </button>
            ))}
          </div>
        </Section>

        <Section title={t('Words')}>
          <Text label={t('Shop name')} value={d.brand} placeholder="HEARTH" onChange={(v) => set((x) => (x.brand = v))} />
          {['th', 'en'].map((l) => (
            <div key={l} className="mt-4 rounded-xl border border-line p-3">
              <p className="label">{l === 'th' ? 'ภาษาไทย' : 'English'}</p>
              <Text label={t('Hero line 1')} value={d.copy[l].heroA} placeholder={l === 'th' ? 'มาสร้าง' : 'Make it'} onChange={(v) => set((x) => (x.copy[l].heroA = v))} />
              <Text label={t('Hero line 2')} value={d.copy[l].heroB} placeholder={l === 'th' ? 'ออเดอร์กัน' : 'yours.'} onChange={(v) => set((x) => (x.copy[l].heroB = v))} />
              <Text label={t('Hero sentence')} value={d.copy[l].heroSub} placeholder={l === 'th' ? 'เลือกขนมที่ชอบ ปรับได้ตามใจ…' : 'Build a bakery that tastes like you…'} onChange={(v) => set((x) => (x.copy[l].heroSub = v))} />
              <Text label={t('Footer line')} value={d.copy[l].tagline} placeholder={l === 'th' ? 'ร้านขนมเล็ก ๆ ทำกันที่บ้าน…' : 'A small home bakery…'} onChange={(v) => set((x) => (x.copy[l].tagline = v))} />
            </div>
          ))}
          <p className="mt-2 text-[11px] text-cocoa/50">{t('Leave a field empty to use the original wording.')}</p>
        </Section>

        <Section title={t('Effects')}>
          <Toggle label={t('Paper grain texture')} on={d.grain} onChange={(v) => set((x) => (x.grain = v))} />
          <Toggle label={t('Calm motion (fewer animations)')} on={d.motion === 'calm'} onChange={(v) => set((x) => (x.motion = v ? 'calm' : 'full'))} />
        </Section>

        <Section title={t('Design code')}>
          <p className="text-xs text-cocoa/55">{t('Copy the code to keep a backup or send it to Claude. Paste a code to restore a design.')}</p>
          <div className="mt-3 flex gap-2">
            <button className="btn-ghost flex-1 px-3 py-2.5" onClick={copy}>
              <Copy size={14} /> {t('Copy code')}
            </button>
          </div>
          <label htmlFor="design-code" className="label mt-4">
            {t('Paste a design code')}
          </label>
          <textarea id="design-code" className="input min-h-[70px] font-mono text-xs" value={code} onChange={(e) => setCode(e.target.value)} />
          <button className="btn-ghost mt-2 w-full px-3 py-2.5" disabled={!code.trim()} onClick={paste}>
            {t('Apply code')}
          </button>
        </Section>
      </div>

      <div className="space-y-2 border-t border-line px-5 py-4" style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom, 0px))' }}>
        <button className="btn-primary w-full py-3.5" disabled={!ds.dirty || busy} onClick={save}>
          <Check size={15} /> {busy ? t('Saving…') : t(ds.shared ? 'Save & publish' : 'Save')}
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button className="btn-ghost px-3 py-2.5" onClick={ds.discard}>
            {t('Discard changes')}
          </button>
          <button className="btn-ghost px-3 py-2.5" onClick={() => ds.update(() => structuredClone(DEFAULT_DESIGN))}>
            <RotateCcw size={13} /> {t('Original design')}
          </button>
        </div>
      </div>
    </motion.aside>
  )
}

function Section({ title, open: initial = false, children }) {
  const [open, setOpen] = useState(initial)
  return (
    <div className="border-b border-line py-2">
      <button className="flex w-full items-center justify-between py-2 text-left" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="font-serif text-lg text-cocoa">{title}</span>
        <ChevronDown size={16} className={`text-cocoa/50 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="space-y-2 pb-3 pt-1">{children}</div>}
    </div>
  )
}

function ColorRow({ label, value, onChange }) {
  const [text, setText] = useState(value)
  const [last, setLast] = useState(value)
  if (value !== last) {
    setLast(value)
    setText(value)
  }
  return (
    <div className="flex items-center gap-3">
      <label className="relative h-8 w-8 shrink-0 cursor-pointer overflow-hidden rounded-full border border-black/10" style={{ background: value }}>
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" aria-label={label} />
      </label>
      <span className="min-w-0 flex-1 truncate text-sm text-cocoa/80">{label}</span>
      <input
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          if (/^#[0-9a-f]{6}$/i.test(e.target.value)) onChange(e.target.value)
        }}
        className="w-[84px] rounded-lg border border-line bg-highlight px-2 py-1 font-mono text-xs text-cocoa outline-none focus:border-cocoa/40"
        aria-label={`${label} hex`}
      />
    </div>
  )
}

function FontSelect({ label, list, value, onChange }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="input py-2.5 text-sm" style={{ fontFamily: `'${value}'` }}>
        {list.map((f) => (
          <option key={f.name} value={f.name}>
            {f.name}
          </option>
        ))}
      </select>
    </label>
  )
}

function Range({ label, value, onChange, suffix = '', ...rest }) {
  return (
    <label className="block pt-1">
      <span className="flex justify-between text-sm text-cocoa/80">
        {label}
        <span className="tabular-nums text-cocoa/55">
          {value}
          {suffix}
        </span>
      </span>
      <input type="range" value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 w-full accent-[rgb(var(--c-cocoa))]" {...rest} />
    </label>
  )
}

function Toggle({ label, on, onChange }) {
  return (
    <button role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex w-full items-center justify-between py-1.5 text-left text-sm text-cocoa/80">
      {label}
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? 'bg-sage' : 'bg-cocoa/15'}`}>
        <span className={`absolute top-1 h-4 w-4 rounded-full bg-highlight shadow transition-all ${on ? 'left-6' : 'left-1'}`} />
      </span>
    </button>
  )
}

function Text({ label, value, onChange, placeholder }) {
  return (
    <label className="mt-2 block">
      <span className="label">{label}</span>
      <input className="input py-2.5 text-sm" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}
