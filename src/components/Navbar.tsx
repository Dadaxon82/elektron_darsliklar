import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, Moon, Search, Sun } from 'lucide-react'
import { useState } from 'react'
import { useTheme } from '../hooks/theme'
import { langs, t, useI18n } from '../i18n'
import { Logo } from './Logo'
import { ease } from './Reveal'

function ThemeToggle() {
  const [theme, toggle] = useTheme()
  const dark = theme === 'dark'
  const label = dark ? t('Yorug‘ rejim') : t('Qorong‘i rejim')
  const icon = 'absolute transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)]'
  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} className="relative flex h-10 w-10 lg:h-11 lg:w-11 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface hover:text-ink">
      <Sun size={19} strokeWidth={1.6} className={`${icon} ${dark ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0'}`} />
      <Moon size={18} strokeWidth={1.6} className={`${icon} ${dark ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100'}`} />
    </button>
  )
}

export function Navbar({ onSearch }: { onSearch: () => void }) {
  const [langOpen, setLangOpen] = useState(false)
  const { lang, setLang } = useI18n()

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur-[2px]">
      <nav className="container-x flex h-[64px] items-center justify-between gap-2 sm:gap-4 lg:h-[72px]" aria-label={t('Asosiy navigatsiya')}>
        <Logo className="shrink-0" />

        <div className="flex items-center gap-0.5 xs:gap-1.5 sm:gap-2">
          <button type="button" onClick={onSearch} aria-label={t('Qidirish')} className="flex h-10 w-10 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface hover:text-ink">
            <Search size={19} strokeWidth={1.6} />
          </button>
          <ThemeToggle />
          <div className="relative">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={langOpen}
              aria-label={t('Tilni tanlash')}
              onClick={() => setLangOpen((v) => !v)}
              onBlur={() => setTimeout(() => setLangOpen(false), 150)}
              className="flex h-10 items-center gap-1 rounded-full px-2 xs:px-3 text-[15px] font-medium text-ink-2 transition-colors hover:bg-surface hover:text-ink"
            >
              {langs.find((l) => l.id === lang)!.short} <ChevronDown size={14} className="hidden xs:block" />
            </button>
            <AnimatePresence>
              {langOpen && (
                <motion.ul
                  role="listbox"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease }}
                  className="absolute right-0 top-12 z-50 w-48 rounded-2xl border border-line bg-white p-1.5 text-[14px] shadow-[0_12px_40px_-16px_rgba(18,19,22,0.18)]"
                >
                  {langs.map((l) => (
                    <li key={l.id} role="option" aria-selected={l.id === lang}>
                      <button
                        type="button"
                        lang={l.id}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => setLang(l.id)}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-colors ${l.id === lang ? 'bg-surface text-ink' : 'text-ink-2 hover:bg-surface hover:text-ink'}`}
                      >
                        {l.name} <span className="text-[12px] text-ink-3">{l.short}</span>
                      </button>
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>
        </div>
      </nav>

    </header>
  )
}
