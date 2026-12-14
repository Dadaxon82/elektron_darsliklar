import { AnimatePresence, motion } from 'motion/react'
import { BookOpen, ChevronDown, Search, Telescope } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { t } from '../i18n/uz'
import { bookLabel, bookPath, getTextbooks } from '../services/content'
import { Logo } from './Logo'
import { ease } from './Reveal'
import { useStartReading } from './useStartReading'

const links = [
  { to: '/laboratoriya', label: t.nav.lab },
  { to: '/testlar', label: t.nav.tests },
  { to: '/masalalar', label: t.nav.problems },
  { to: '/resurslar', label: t.nav.resources },
]

const navLinkCls = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3.5 py-2 text-[16px] transition-colors duration-300 ${isActive ? 'text-ink' : 'text-ink-2 hover:text-ink'}`

function BooksDropdown() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const timer = useRef<number>(0)
  const pointer = useRef('')
  const books = getTextbooks()
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        ref.current?.querySelector('button')?.focus()
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const items = [...(ref.current?.querySelectorAll<HTMLAnchorElement>('[role=menuitem]') ?? [])]
        const i = items.indexOf(document.activeElement as HTMLAnchorElement)
        const next = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length
        items[next]?.focus()
        e.preventDefault()
      }
    }
    const onClick = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [open])

  const enter = () => {
    clearTimeout(timer.current)
    setOpen(true)
  }
  const leave = () => {
    timer.current = window.setTimeout(() => setOpen(false), 140)
  }

  const group = (subject: 'fizika' | 'astronomiya', title: string) => (
    <div>
      <p className="px-3 pb-2 text-[12px] font-medium uppercase tracking-[0.14em] text-ink-3">{title}</p>
      {books.filter((b) => b.subject === subject).map((b) => (
        <Link
          key={b.id}
          role="menuitem"
          to={bookPath(b)}
          className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] text-ink transition-colors duration-200 hover:bg-surface focus-visible:bg-surface"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line" style={{ color: b.accent }}>
            {subject === 'fizika' ? <BookOpen size={15} strokeWidth={1.6} /> : <Telescope size={15} strokeWidth={1.6} />}
          </span>
          {bookLabel(b)}
        </Link>
      ))}
    </div>
  )

  return (
    <div ref={ref} className="relative" onPointerEnter={enter} onPointerLeave={leave}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onPointerDown={(e) => (pointer.current = e.pointerType)}
        // a mouse already opened it on hover, so a click must not close it again
        onClick={() => (pointer.current === 'mouse' ? setOpen(true) : setOpen((o) => !o), (pointer.current = ''))}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            setOpen(true)
            requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus())
            e.preventDefault()
          }
        }}
        className={`flex items-center gap-1 rounded-full px-3.5 py-2 text-[16px] transition-colors duration-300 ${open || pathname.startsWith('/darsliklar') ? 'text-ink' : 'text-ink-2 hover:text-ink'}`}
      >
        {t.nav.books}
        <ChevronDown size={16} strokeWidth={1.6} className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease }}
            className="absolute left-1/2 top-[calc(100%+14px)] z-50 grid w-[540px] -translate-x-1/2 grid-cols-2 gap-4 rounded-[24px] border border-line bg-white p-4 shadow-[0_12px_40px_-16px_rgba(18,19,22,0.18)]"
          >
            {group('fizika', 'Fizika')}
            <div className="flex flex-col justify-between">
              {group('astronomiya', 'Astronomiya')}
              <Link role="menuitem" to="/#darsliklar" className="m-1 rounded-2xl bg-surface p-4 text-[14px] leading-snug text-ink-2 transition-colors hover:text-ink">
                Barcha darsliklar to‘plami
                <span className="mt-1 block text-ink">Ko‘rish →</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Navbar({ onSearch }: { onSearch: () => void }) {
  const [open, setOpen] = useState(false)
  const [lang, setLang] = useState(false)
  const { pathname } = useLocation()
  const start = useStartReading()
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur-[2px]">
      <nav className="container-x flex h-[64px] items-center justify-between gap-4 lg:h-[72px]" aria-label="Asosiy navigatsiya">
        <Logo className="shrink-0" />

        <div className="hidden items-center gap-1 lg:flex">
          <BooksDropdown />
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={navLinkCls}>
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button type="button" onClick={onSearch} aria-label={t.nav.search} className="flex h-10 w-10 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface hover:text-ink">
            <Search size={19} strokeWidth={1.6} />
          </button>
          <div className="relative hidden sm:block">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={lang}
              aria-label="Til: o‘zbekcha"
              onClick={() => setLang((v) => !v)}
              onBlur={() => setTimeout(() => setLang(false), 150)}
              className="flex h-10 items-center gap-1 rounded-full px-3 text-[15px] font-medium text-ink-2 transition-colors hover:bg-surface hover:text-ink"
            >
              UZ <ChevronDown size={14} />
            </button>
            <AnimatePresence>
              {lang && (
                <motion.ul
                  role="listbox"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease }}
                  className="absolute right-0 top-12 z-50 w-48 rounded-2xl border border-line bg-white p-1.5 text-[14px] shadow-[0_12px_40px_-16px_rgba(18,19,22,0.18)]"
                >
                  <li role="option" aria-selected className="rounded-xl bg-surface px-3 py-2 text-ink">O‘zbekcha</li>
                  <li role="option" aria-selected={false} aria-disabled className="px-3 py-2 text-ink-3">Ruscha — tez orada</li>
                  <li role="option" aria-selected={false} aria-disabled className="px-3 py-2 text-ink-3">Inglizcha — tez orada</li>
                </motion.ul>
              )}
            </AnimatePresence>
          </div>
          <Link to="/kirish" className="btn btn-outline btn-sm hidden md:inline-flex">
            {t.nav.login}
          </Link>
          <button type="button" onClick={start} className="btn btn-dark btn-sm hidden md:inline-flex">
            {t.nav.start}
          </button>
          <button
            type="button"
            className="relative flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface lg:hidden"
            aria-label={t.nav.menu}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span className={`absolute h-[1.5px] w-5 bg-ink transition-transform duration-300 ${open ? 'rotate-45' : '-translate-y-[4px]'}`} />
            <span className={`absolute h-[1.5px] w-5 bg-ink transition-transform duration-300 ${open ? '-rotate-45' : 'translate-y-[4px]'}`} />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease }}
            className="fixed inset-x-0 bottom-0 top-[64px] z-40 overflow-y-auto bg-white lg:hidden"
          >
            <motion.div
              initial={{ y: -12 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.45, ease }}
              className="container-x flex flex-col gap-8 py-8"
            >
              <div>
                <p className="eyebrow mb-3">{t.nav.books}</p>
                <div className="grid grid-cols-2 gap-2">
                  {getTextbooks().map((b) => (
                    <Link key={b.id} to={bookPath(b)} className="rounded-2xl border border-line px-4 py-3 text-[15px]">
                      {bookLabel(b)}
                    </Link>
                  ))}
                </div>
              </div>
              <div className="flex flex-col">
                {links.map((l) => (
                  <NavLink key={l.to} to={l.to} className="border-b border-line py-4 text-[26px] font-[420] tracking-[-0.02em]">
                    {l.label}
                  </NavLink>
                ))}
              </div>
              <div className="flex flex-col gap-3">
                <button type="button" onClick={start} className="btn btn-dark btn-lg">
                  {t.nav.start} <span className="arrow">→</span>
                </button>
                <Link to="/kirish" className="btn btn-outline btn-lg">
                  {t.nav.login}
                </Link>
                <p className="text-center text-[14px] text-ink-3">Til: O‘zbekcha · Ruscha va inglizcha tez orada</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
