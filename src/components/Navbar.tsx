import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, Moon, Search, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTheme } from '../hooks/theme'
import { langs, t, useI18n } from '../i18n'
import { Logo } from './Logo'
import { ease } from './Reveal'
import { useStartReading } from './useStartReading'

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
  const [open, setOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const { lang, setLang } = useI18n()
  const { pathname } = useLocation()
  const start = useStartReading()
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur-[2px]">
      <nav className="container-x flex h-[64px] items-center justify-between gap-2 sm:gap-4 lg:h-[72px]" aria-label={t('Asosiy navigatsiya')}>
        <Logo className="shrink-0" />

        <div className="flex items-center gap-0.5 xs:gap-1.5 sm:gap-2">
          <button type="button" onClick={onSearch} aria-label={t('Qidirish')} className="flex h-10 w-10 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface hover:text-ink">
            <Search size={19} strokeWidth={1.6} />
          </button>
          <ThemeToggle />
          <div className="relative hidden sm:block">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={langOpen}
              aria-label={t('Tilni tanlash')}
              onClick={() => setLangOpen((v) => !v)}
              onBlur={() => setTimeout(() => setLangOpen(false), 150)}
              className="flex h-10 items-center gap-1 rounded-full px-3 text-[15px] font-medium text-ink-2 transition-colors hover:bg-surface hover:text-ink"
            >
              {langs.find((l) => l.id === lang)!.short} <ChevronDown size={14} />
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
          <Link to="/kirish" className="btn btn-outline btn-sm hidden md:inline-flex">
            {t('Kirish')}
          </Link>
          <button type="button" onClick={start} className="btn btn-dark btn-sm hidden md:inline-flex">
            {t('O‘qishni boshlash')}
          </button>
          <button
            type="button"
            className="relative flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface lg:hidden"
            aria-label={t('Menyu')}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span className={`absolute h-[1.5px] w-5 bg-ink transition-transform duration-300 ${open ? 'rotate-45' : '-translate-y-[4px]'}`} />
            <span className={`absolute h-[1.5px] w-5 bg-ink transition-transform duration-300 ${open ? '-rotate-45' : 'translate-y-[4px]'}`} />
          </button>
        </div>
      </nav>

      {/* explicit height: the header's backdrop-filter makes it the containing block of this fixed panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease }}
            className="fixed inset-x-0 top-[64px] h-[calc(100dvh-64px)] z-40 overflow-y-auto bg-white lg:hidden"
          >
            <motion.div
              initial={{ y: -12 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.45, ease }}
              className="container-x flex flex-col gap-8 py-8"
            >
              <div className="flex flex-col gap-3">
                <button type="button" onClick={start} className="btn btn-dark btn-lg">
                  {t('O‘qishni boshlash')} <span className="arrow">→</span>
                </button>
                <Link to="/kirish" className="btn btn-outline btn-lg">
                  {t('Kirish')}
                </Link>
                <div className="flex justify-center gap-2" role="group" aria-label={t('Tilni tanlash')}>
                  {langs.map((l) => (
                    <button key={l.id} type="button" lang={l.id} aria-pressed={l.id === lang} onClick={() => setLang(l.id)} className="chip">
                      {l.name}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
