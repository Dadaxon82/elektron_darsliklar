import { AnimatePresence, motion } from 'motion/react'
import { Bookmark, BookmarkCheck, CircleCheck, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Chapter, Textbook } from '../data/types'
import { bookLabel, lessonPath } from '../services/content'
import { keys, useStored, type LastRead } from '../services/storage'
import { ease } from './Reveal'

export function useBookmarks() {
  const [list, setList] = useStored<LastRead[]>(keys.bookmarks, [])
  const has = (path: string) => list.some((b) => b.path === path)
  const toggle = (b: LastRead) => setList((l) => (l.some((x) => x.path === b.path) ? l.filter((x) => x.path !== b.path) : [...l, b]))
  return { list, has, toggle }
}

export function useCompleted() {
  const [list, setList] = useStored<string[]>(keys.completed, [])
  return {
    list,
    has: (id: string) => list.includes(id),
    set: (id: string, done: boolean) => setList((l) => (done ? [...new Set([...l, id])] : l.filter((x) => x !== id))),
  }
}

export function ChapterAccordion({ book, chapter, defaultOpen, filter }: { book: Textbook; chapter: Chapter; defaultOpen?: boolean; filter?: (title: string) => boolean }) {
  const [open, setOpen] = useState(!!defaultOpen)
  const bm = useBookmarks()
  const done = useCompleted()
  const lessons = chapter.lessons.filter((l) => !filter || filter(l.title))
  if (filter && lessons.length === 0) return null
  const isOpen = open || !!filter
  const id = `ch-${book.id}-${chapter.id}`
  return (
    <div className="border-b border-line">
      <h3>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between gap-4 py-6 text-left"
        >
          <span className="text-[19px] font-[450] tracking-[-0.01em] sm:text-[22px]">{chapter.title}</span>
          <span className="flex items-center gap-4 text-[14px] text-ink-3">
            <span className="hidden sm:inline">{chapter.lessons.length} ta mavzu</span>
            <span className={`flex h-9 w-9 items-center justify-center rounded-full border border-line transition-transform duration-500 ${isOpen ? 'rotate-45' : ''}`} style={{ transitionTimingFunction: 'cubic-bezier(.22,1,.36,1)' }}>
              <Plus size={16} />
            </span>
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.ul
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease }}
            className="overflow-hidden"
          >
            {lessons.map((l) => {
              const path = lessonPath(book, l.id)
              const saved = bm.has(path)
              const completed = done.has(`${book.id}/${l.id}`)
              return (
                <li key={l.id} className="flex items-center gap-2 pb-2">
                  <Link to={path} className="group flex flex-1 items-center gap-4 rounded-2xl px-3 py-3 transition-colors hover:bg-surface sm:px-4">
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${completed ? 'text-[#34A853]' : 'text-line'}`}>
                      <CircleCheck size={20} strokeWidth={1.6} />
                    </span>
                    <span className="flex-1 text-[16px] text-ink sm:text-[17px]">{l.title}</span>
                    {!l.blocks && <span className="hidden text-[13px] text-ink-3 sm:inline">Tez orada</span>}
                    <span className="text-ink-3 transition-transform duration-300 group-hover:translate-x-1">→</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => bm.toggle({ path, title: l.title, book: bookLabel(book) })}
                    aria-pressed={saved}
                    aria-label={saved ? 'Saqlanganlardan olib tashlash' : 'Saqlab qo‘yish'}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-3 transition-colors hover:bg-surface hover:text-ink"
                  >
                    {saved ? <BookmarkCheck size={18} className="text-ink" /> : <Bookmark size={18} />}
                  </button>
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
