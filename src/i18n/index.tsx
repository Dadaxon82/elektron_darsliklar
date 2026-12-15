// Interface language. Uzbek source strings (familiar spelling) are the keys: Uzbek is shown in
// the 2026 alphabet via toNew(), Russian/English come from ./ru and ./en, missing keys fall back
// to Uzbek. `npm test` (scripts/i18n-check.mjs) lists any string still missing a translation.
import { createContext, Fragment, useContext, useEffect, useState, type ReactNode } from 'react'
import { read, write } from '../services/storage'
import { toNew } from './alphabet'
import { en } from './en'
import { ru } from './ru'

export type Lang = 'uz' | 'ru' | 'en'
export const langs: { id: Lang; short: string; name: string }[] = [
  { id: 'uz', short: 'UZ', name: 'Özbekça' },
  { id: 'ru', short: 'RU', name: 'Русский' },
  { id: 'en', short: 'EN', name: 'English' },
]

export const normKey = (s: string) => s.replace(/[‘’ʻʼ`']/g, "'")
const index = (d: Record<string, string>) => new Map(Object.entries(d).map(([k, v]) => [normKey(k), v]))
const dicts = { ru: index(ru), en: index(en) }

let current: Lang = (() => {
  const l = read<string>('lang', 'uz')
  return langs.some((x) => x.id === l) ? (l as Lang) : 'uz'
})()
export const getLang = () => current
export const dateLocale = () => ({ uz: 'uz-UZ', ru: 'ru-RU', en: 'en-GB' })[current]

/** Translates an Uzbek source string; `{name}` placeholders are filled from vars. */
export function t(s: string, vars?: Record<string, string | number>) {
  let out = current === 'uz' ? undefined : dicts[current].get(normKey(s))
  if (out === undefined) {
    if (current !== 'uz' && import.meta.env.DEV) console.warn(`[i18n:${current}] missing:`, s)
    out = toNew(s)
  }
  return vars ? out.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : out
}

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: current, setLang: () => {} })
export const useI18n = () => useContext(Ctx)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setState] = useState(current)
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = `Elektron Darslik — ${t('Fizika va astronomiya')}`
  }, [lang])
  const setLang = (l: Lang) => {
    current = l
    write('lang', l)
    setState(l)
  }
  // keyed so the whole tree re-renders with the new language (module-level t() has no subscription)
  return (
    <Ctx.Provider value={{ lang, setLang }}>
      <Fragment key={lang}>{children}</Fragment>
    </Ctx.Provider>
  )
}
