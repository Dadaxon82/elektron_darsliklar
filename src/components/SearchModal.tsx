import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, BookOpen, Calculator, CornerDownLeft, FlaskConical, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { bookLabel, bookPath, flatLessons, getProblems, getSite, getTextbooks, lessonPath } from '../services/content'
import { fold } from '../i18n/alphabet'
import { sims } from '../sims'
import { ease } from './Reveal'
import { t } from '../i18n'

interface Hit {
  kind: 'book' | 'lesson' | 'sim' | 'problem' | 'topic'
  title: string
  sub: string
  to: string
  text: string
}

// Uzbek-friendly normalisation: both alphabets (ş = sh, ö = o‘ …), apostrophe variants and case
export const norm = fold

function buildIndex(): Hit[] {
  const hits: Hit[] = []
  for (const b of getTextbooks()) {
    const site = getSite(b.id)
    for (const c of site?.chapters ?? [])
      for (const tp of c.topics)
        hits.push({ kind: 'topic', title: tp.title, sub: `${bookLabel(b)} · ${tp.badge.split('·')[0].trim()} · ${t('darslik sayti')}`, to: site!.url + tp.href, text: `${tp.title} ${tp.desc} ${c.title}` })
    hits.push({ kind: 'book', title: bookLabel(b), sub: b.tagline, to: bookPath(b), text: `${bookLabel(b)} ${b.tagline}` })
    for (const l of flatLessons(b)) {
      const body = (l.blocks ?? []).map((x) => ('text' in x ? x.text : 'items' in x ? x.items.join(' ') : 'title' in x ? x.title : '')).join(' ')
      hits.push({ kind: 'lesson', title: l.title, sub: bookLabel(b), to: lessonPath(b, l.id), text: `${l.title} ${body}` })
    }
  }
  for (const s of sims()) hits.push({ kind: 'sim', title: s.title, sub: t('Virtual laboratoriya'), to: `/laboratoriya#${s.id}`, text: `${s.title} ${s.description}` })
  for (const p of getProblems()) hits.push({ kind: 'problem', title: p.title, sub: t('Masalalar'), to: `/masalalar#${p.id}`, text: `${p.title} ${p.condition}` })
  return hits
}

const icons = { book: BookOpen, lesson: BookOpen, sim: FlaskConical, problem: Calculator, topic: ArrowUpRight }

export function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const index = useMemo(buildIndex, [])
  const results = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean)
    if (!words.length) return index.filter((h) => h.kind === 'book')
    // titles that contain every word rank first
    const score = (h: Hit) => words.filter((w) => norm(h.title).includes(w)).length * 10 + (h.kind === 'lesson' ? 1 : 0)
    return index
      .filter((h) => words.every((w) => norm(h.text).includes(w)))
      .sort((a, b) => score(b) - score(a))
      .slice(0, 12)
  }, [q, index])

  useEffect(() => {
    if (open) {
      setQ('')
      setI(0)
      setTimeout(() => input.current?.focus(), 30)
    }
  }, [open])

  const go = (h?: Hit) => {
    if (!h) return
    onClose()
    if (h.kind === 'topic') window.open(h.to, '_blank', 'noopener')
    else navigate(h.to)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-start justify-center bg-ink/20 px-4 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t('Qidirish')}
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.3, ease }}
            className="w-full max-w-[640px] overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_24px_60px_-20px_rgba(18,19,22,0.25)]"
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose()
              if (e.key === 'ArrowDown') { setI((x) => Math.min(results.length - 1, x + 1)); e.preventDefault() }
              if (e.key === 'ArrowUp') { setI((x) => Math.max(0, x - 1)); e.preventDefault() }
              if (e.key === 'Enter') go(results[i])
            }}
          >
            <div className="flex items-center gap-3 border-b border-line px-5">
              <Search size={20} strokeWidth={1.6} className="text-ink-3" />
              <input
                ref={input}
                autoFocus
                value={q}
                onChange={(e) => { setQ(e.target.value); setI(0) }}
                placeholder={t('Mavzu, formula yoki tajribani qidiring…')}
                className="h-16 flex-1 bg-transparent text-[18px] outline-none placeholder:text-ink-3"
                aria-label={t('Qidiruv so‘zi')}
              />
              <button type="button" onClick={onClose} aria-label={t('Yopish')} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-surface">
                <X size={18} />
              </button>
            </div>
            <ul className="max-h-[56vh] overflow-y-auto p-2" role="listbox">
              {results.length === 0 && <li className="px-4 py-10 text-center text-ink-2">{t('Hech narsa topilmadi. Boshqa so‘z bilan urinib ko‘ring.')}</li>}
              {results.map((h, idx) => {
                const Icon = icons[h.kind]
                return (
                  <li key={h.to + idx} role="option" aria-selected={i === idx}>
                    <button
                      type="button"
                      onMouseEnter={() => setI(idx)}
                      onClick={() => go(h)}
                      className={`flex w-full items-center gap-4 rounded-2xl px-4 py-3 text-left transition-colors ${i === idx ? 'bg-surface' : ''}`}
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-ink-2"><Icon size={16} strokeWidth={1.6} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[16px] text-ink">{h.title}</span>
                        <span className="block truncate text-[13px] text-ink-3">{h.sub}</span>
                      </span>
                      {i === idx && <CornerDownLeft size={16} className="text-ink-3" />}
                    </button>
                  </li>
                )
              })}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
