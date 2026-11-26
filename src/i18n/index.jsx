import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { TH } from './th'

const KEY = 'hearth:lang'

/** Pure translator: English source string → current language, with {var} interpolation. */
export function tr(lang, s, vars) {
  if (s == null || s === '') return s
  let out = s
  if (lang === 'th') {
    out = TH[s]
    if (out == null) {
      const m = /^(\d+) (piece|pieces|loaf|loaves)$/.exec(s)
      out = m ? `${m[1]} ${m[2].startsWith('loa') ? 'ก้อน' : 'ชิ้น'}` : s
    }
  }
  if (vars) out = out.replace(/\{(\w+)\}/g, (all, k) => (k in vars ? vars[k] : all))
  return out
}

/** Schema field in the current language: `field_th` override → dictionary → English. */
export function L(lang, obj, field = 'label') {
  if (!obj) return ''
  if (lang === 'th' && obj[`${field}_th`] != null) return obj[`${field}_th`]
  return tr(lang, obj[field])
}

/** Product display name. */
export const pname = (lang, p) => (lang === 'th' ? p.thai : p.name)

const Ctx = createContext({ lang: 'en', setLang: () => {}, t: (s) => s })

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      return localStorage.getItem(KEY) || 'th'
    } catch {
      return 'th'
    }
  })
  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(KEY, lang)
    } catch {
      /* ignore */
    }
  }, [lang])
  const setLang = useCallback((l) => setLangState(l), [])
  const value = useMemo(() => ({ lang, setLang, t: (s, v) => tr(lang, s, v) }), [lang, setLang])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useI18n = () => useContext(Ctx)

/** Compact TH | EN switch. */
export function LangSwitch({ className = '' }) {
  const { lang, setLang } = useI18n()
  return (
    <div className={`flex items-center rounded-full border border-cocoa/15 p-0.5 text-[11px] font-semibold ${className}`} role="group" aria-label="Language">
      {[
        ['th', 'ไทย'],
        ['en', 'EN'],
      ].map(([id, label]) => (
        <button
          key={id}
          onClick={() => setLang(id)}
          aria-pressed={lang === id}
          className={`rounded-full px-2.5 py-1.5 transition-colors ${lang === id ? 'bg-cocoa text-highlight' : 'text-cocoa/55 hover:text-cocoa'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
