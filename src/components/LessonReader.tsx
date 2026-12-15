import { AnimatePresence, motion } from 'motion/react'
import { AArrowDown, AArrowUp, Bookmark, BookmarkCheck, CircleCheck, Maximize, Minimize, Moon, Search, Sun } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Block, Lesson, Textbook } from '../data/types'
import { bookLabel, bookPath, describePath, flatLessons, getProblems, getQuestions, lessonPath } from '../services/content'
import { keys, read, useStored, write, type LastRead } from '../services/storage'
import { sims } from '../sims'
import { useBookmarks, useCompleted } from './ChapterAccordion'
import { RichText, Tex } from './FormulaRenderer'
import { ProblemCard } from './ProblemSolver'
import { QuizEngine } from './QuizEngine'
import { ease, SampleBadge } from './Reveal'
import { norm } from './SearchModal'
import { t } from '../i18n'

const tabs = ['Nazariya', 'Videodars', 'Animatsiya', 'Masalalar', 'Testlar'] as const
type Tab = (typeof tabs)[number]

function BlockView({ b, idx, dark }: { b: Block; idx: number; dark: boolean }) {
  const soft = dark ? 'bg-white/5' : 'bg-surface'
  switch (b.t) {
    case 'p':
      return <p><RichText text={b.text} /></p>
    case 'h':
      return <h3 id={`h-${idx}`} className="scroll-mt-32 !font-[450] tracking-[-0.02em]">{b.text}</h3>
    case 'list':
      return <ul>{b.items.map((it) => <li key={it}><RichText text={it} /></li>)}</ul>
    case 'f':
      return (
        <figure className={`my-8 rounded-[24px] ${soft} px-6 py-6 text-center`}>
          <Tex block tex={b.tex} className="text-[1.15em]" />
          {b.caption && <figcaption className="mt-2 text-[0.8em] opacity-60">{b.caption}</figcaption>}
        </figure>
      )
    case 'note':
      return (
        <aside className={`my-8 rounded-[24px] border-l-[3px] border-[#356BFF] ${soft} px-6 py-5 text-[0.95em] leading-relaxed`}>
          <RichText text={b.text} />
        </aside>
      )
    case 'example':
      return (
        <section className={`my-10 rounded-[28px] border ${dark ? 'border-white/15' : 'border-line'} p-6 sm:p-8`}>
          <p className="text-[0.8em] font-medium uppercase tracking-[0.12em] opacity-55">{b.title}</p>
          <div className="mt-4 grid gap-6 sm:grid-cols-[180px_1fr]">
            <div className={`border-b pb-4 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-6 ${dark ? 'border-white/15' : 'border-line'}`}>
              <p className="text-[0.85em] opacity-60">{t('Berilgan')}:</p>
              {b.given.map((g) => <p key={g} className="mt-1">{g}</p>)}
              <p className="mt-3 border-t border-current/20 pt-3">{b.find}</p>
            </div>
            <div>
              <p className="text-[0.85em] opacity-60">{t('Yechish')}:</p>
              {b.steps.map((s) => <Tex key={s} block tex={s} />)}
              <p className="mt-3">{t('Javob')}: <b className="font-medium">{b.answer}</b></p>
            </div>
          </div>
        </section>
      )
  }
}

export function LessonReader({ book, lesson }: { book: Textbook; lesson: Lesson }) {
  const [prefs, setPrefs] = useStored(keys.readerPrefs, { size: 19, dark: false })
  const [tab, setTab] = useState<Tab>('Nazariya')
  const [q, setQ] = useState('')
  const [progress, setProgress] = useState(0)
  const [fs, setFs] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const bm = useBookmarks()
  const done = useCompleted()
  const all = flatLessons(book)
  const i = all.findIndex((l) => l.id === lesson.id)
  const prev = all[i - 1]
  const next = all[i + 1]
  const path = lessonPath(book, lesson.id)
  const saved = bm.has(path)
  const completedId = `${book.id}/${lesson.id}`
  const completed = done.has(completedId)
  const questions = useMemo(() => {
    const own = getQuestions(book.id, lesson.id)
    return own.length ? own : getQuestions(book.id)
  }, [book.id, lesson.id])
  const problems = getProblems(book.id)
  const sim = sims().find((s) => s.id === lesson.animation)
  const outline = (lesson.blocks ?? []).map((b, idx) => ({ b, idx })).filter((x) => x.b.t === 'h')
  const dark = prefs.dark

  // remember position and restore it
  useEffect(() => {
    setTab('Nazariya')
    write<LastRead>(keys.lastRead, { path, title: lesson.title, book: bookLabel(book) })
    const y = read<number>(keys.scroll(path), 0)
    requestAnimationFrame(() => window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior }))
    let timer = 0
    const onScroll = () => {
      const el = root.current
      if (!el) return
      const max = el.offsetTop + el.offsetHeight - window.innerHeight
      setProgress(Math.max(0, Math.min(1, (window.scrollY - el.offsetTop + 80) / Math.max(1, max - el.offsetTop))))
      clearTimeout(timer)
      timer = window.setTimeout(() => write(keys.scroll(path), window.scrollY), 250)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
    }
  }, [path, lesson.title, book])

  useEffect(() => {
    const on = () => setFs(document.fullscreenElement === root.current)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])

  const toggleFs = () => (document.fullscreenElement ? document.exitFullscreen() : root.current?.requestFullscreen?.())
  const words = norm(q).split(/\s+/).filter(Boolean)
  const visible = (title: string) => words.every((w) => norm(title).includes(w))

  const iconBtn = `flex h-10 w-10 items-center justify-center rounded-full transition-colors ${dark ? 'hover:bg-white/10' : 'hover:bg-surface'}`
  const line = dark ? 'border-white/10' : 'border-line'

  return (
    <div ref={root} className={`min-h-screen transition-colors duration-500 ${dark ? 'reader-dark palette-light bg-[#0F1115] text-[#E8E9EC]' : 'bg-white text-ink'} ${fs ? 'overflow-y-auto' : ''}`}>
      {/* reading progress */}
      <div className="sticky top-[64px] z-30 h-[2px] lg:top-[72px]" aria-hidden="true">
        <div className="h-full origin-left bg-[#356BFF]" style={{ transform: `scaleX(${progress})` }} />
      </div>

      <div className="mx-auto grid max-w-[1440px] gap-8 px-5 sm:px-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-12 xl:grid-cols-[260px_minmax(0,1fr)_240px]">
        {/* left: chapters */}
        <aside className="hidden lg:block">
          <div className="sticky top-[96px] max-h-[calc(100vh-120px)] overflow-y-auto pb-10 pt-8 no-scrollbar">
            <Link to={bookPath(book)} className="text-[15px] font-medium hover:underline">{bookLabel(book)}</Link>
            <div className={`mt-3 h-1 overflow-hidden rounded-full ${dark ? 'bg-white/10' : 'bg-line'}`}>
              <div className="h-full rounded-full" style={{ width: `${(all.filter((l) => done.has(`${book.id}/${l.id}`)).length / all.length) * 100}%`, background: book.accent }} />
            </div>
            <label className={`mt-5 flex h-10 items-center gap-2 rounded-full border ${line} px-4`}>
              <Search size={15} className="opacity-50" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Qidirish')} aria-label={t('Mavzularni qidirish')} className="w-full bg-transparent text-[14px] outline-none placeholder:opacity-60" />
            </label>
            <nav className="mt-6 space-y-6" aria-label={t('Boblar va mavzular')}>
              {book.chapters.map((c) => {
                const ls = c.lessons.filter((l) => visible(l.title))
                if (!ls.length) return null
                return (
                  <div key={c.id}>
                    <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.1em] opacity-50">{c.title}</p>
                    <ul className="space-y-0.5">
                      {ls.map((l) => (
                        <li key={l.id}>
                          <Link
                            to={lessonPath(book, l.id)}
                            aria-current={l.id === lesson.id ? 'page' : undefined}
                            className={`flex items-start gap-2 rounded-xl px-3 py-2 text-[14px] leading-snug transition-colors ${l.id === lesson.id ? (dark ? 'bg-white/10' : 'bg-surface font-medium') : 'opacity-70 hover:opacity-100'}`}
                          >
                            {done.has(`${book.id}/${l.id}`) && <CircleCheck size={14} className="mt-0.5 shrink-0 text-[#34A853]" />}
                            {l.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </nav>
          </div>
        </aside>

        {/* centre */}
        <article className="min-w-0 py-8 sm:py-12">
          <div className={`flex flex-wrap items-center justify-between gap-3 border-b ${line} pb-4`}>
            <Link to={bookPath(book)} className="text-[14px] opacity-60 hover:opacity-100 lg:hidden">← {bookLabel(book)}</Link>
            <div className="flex items-center gap-1" role="toolbar" aria-label={t('O‘qish sozlamalari')}>
              <button type="button" className={iconBtn} aria-label={t('Shriftni kichraytirish')} onClick={() => setPrefs({ ...prefs, size: Math.max(15, prefs.size - 1) })}><AArrowDown size={18} /></button>
              <button type="button" className={iconBtn} aria-label={t('Shriftni kattalashtirish')} onClick={() => setPrefs({ ...prefs, size: Math.min(26, prefs.size + 1) })}><AArrowUp size={18} /></button>
              <button type="button" className={iconBtn} aria-label={dark ? t('Yorug‘ rejim') : t('Qorong‘i rejim')} onClick={() => setPrefs({ ...prefs, dark: !dark })}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
              <button type="button" className={iconBtn} aria-label={fs ? t('To‘liq ekrandan chiqish') : t('To‘liq ekran')} onClick={toggleFs}>{fs ? <Minimize size={18} /> : <Maximize size={18} />}</button>
              <button type="button" className={iconBtn} aria-pressed={saved} aria-label={saved ? t('Saqlanganlardan olib tashlash') : t('Saqlab qo‘yish')} onClick={() => bm.toggle({ path, title: lesson.title, book: bookLabel(book) })}>
                {saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
              </button>
            </div>
          </div>

          <div className="mt-10 flex items-center gap-3">
            <p className="text-[14px] opacity-60">{all[i]?.chapter.title}</p>
            <SampleBadge className={dark ? '!border-white/15 !bg-white/5 !text-white/70' : ''} />
          </div>
          <h1 className="mt-3 text-[clamp(32px,4vw,52px)] font-[420] leading-[1.08] tracking-[-0.03em]">{lesson.title}</h1>

          <div className="no-scrollbar -mx-1 mt-8 flex gap-1 overflow-x-auto px-1" role="tablist" aria-label={t('Dars bo‘limlari')}>
            {tabs.map((tb) => (
              <button
                key={tb}
                type="button"
                role="tab"
                aria-selected={tab === tb}
                onClick={() => setTab(tb)}
                className={`h-10 shrink-0 rounded-full px-4 text-[15px] transition-colors duration-300 ${tab === tb ? (dark ? 'bg-white text-ink' : 'bg-ink text-white') : 'opacity-70 hover:opacity-100'}`}
              >
                {t(tb)}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              role="tabpanel"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.35, ease }}
              className="mt-10"
            >
              {tab === 'Nazariya' &&
                (lesson.blocks ? (
                  <div className="prose-lesson max-w-[70ch]" style={{ fontSize: prefs.size }}>
                    {lesson.blocks.map((b, idx) => <BlockView key={idx} b={b} idx={idx} dark={dark} />)}
                  </div>
                ) : (
                  <div className={`max-w-[60ch] rounded-[24px] ${dark ? 'bg-white/5' : 'bg-surface'} p-8`}>
                    <p className="text-[19px]">{t('Bu mavzu matni hali qo‘shilmagan.')}</p>
                    <p className="mt-2 text-[16px] leading-relaxed opacity-70">{t('Darslik materiallari repozitoriyga yuklangach, mavzu shu yerda paydo bo‘ladi. Hozircha boshqa namuna darslarni o‘qishingiz mumkin.')}</p>
                    <a href={book.repo} target="_blank" rel="noreferrer" className="mt-4 inline-block text-[15px] underline underline-offset-4">{t('Darslik repozitoriysini ochish')}</a>
                  </div>
                ))}
              {tab === 'Videodars' &&
                (lesson.video ? (
                  <div className="aspect-video overflow-hidden rounded-[24px]">
                    <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${lesson.video}`} title={lesson.title} allowFullScreen loading="lazy" />
                  </div>
                ) : (
                  <p className="max-w-[60ch] text-[17px] opacity-70">{t('Bu mavzu uchun videodars hali qo‘shilmagan.')}</p>
                ))}
              {tab === 'Animatsiya' &&
                (sim ? (
                  <div className="rounded-[28px] bg-surface p-3 text-ink sm:p-5">
                    <sim.Component />
                  </div>
                ) : (
                  <div className="max-w-[60ch] text-[17px] opacity-80">
                    <p>{t('Bu mavzu uchun alohida animatsiya hali yo‘q.')}</p>
                    <Link to="/laboratoriya" className="mt-3 inline-block underline underline-offset-4">{t('Virtual laboratoriyadagi tajribalarni ko‘rish')} →</Link>
                  </div>
                ))}
              {tab === 'Masalalar' && (
                <div className="space-y-4">
                  {problems.length ? problems.map((p) => <ProblemCard key={p.id} p={p} dark={dark} />) : <p className="opacity-70">{t('Masalalar hali qo‘shilmagan.')}</p>}
                </div>
              )}
              {tab === 'Testlar' && <QuizEngine key={lesson.id} questions={questions} resultKey={completedId} dark={dark} />}
            </motion.div>
          </AnimatePresence>

          <div className={`mt-16 flex flex-col gap-6 border-t ${line} pt-8`}>
            <button
              type="button"
              onClick={() => done.set(completedId, !completed)}
              aria-pressed={completed}
              className={`btn btn-sm self-start border ${completed ? 'border-[#34A853] text-[#34A853]' : line}`}
            >
              <CircleCheck size={16} /> {completed ? t('Mavzu o‘zlashtirildi') : t('Mavzuni o‘zlashtirdim')}
            </button>
            <div className="grid gap-3 sm:grid-cols-2">
              {prev ? (
                <Link to={lessonPath(book, prev.id)} className={`group rounded-[24px] border ${line} p-5 transition-colors hover:border-current`}>
                  <span className="text-[13px] opacity-60">← {t('Oldingi mavzu')}</span>
                  <span className="mt-1 block text-[17px]">{prev.title}</span>
                </Link>
              ) : <span />}
              {next && (
                <Link to={lessonPath(book, next.id)} className={`group rounded-[24px] border ${line} p-5 text-right transition-colors hover:border-current`}>
                  <span className="text-[13px] opacity-60">{t('Keyingi mavzu')} →</span>
                  <span className="mt-1 block text-[17px]">{next.title}</span>
                </Link>
              )}
            </div>
          </div>
        </article>

        {/* right: outline, formulas, bookmarks */}
        <aside className="hidden xl:block">
          <div className="sticky top-[96px] space-y-8 pt-8">
            {outline.length > 0 && (
              <div>
                <p className="mb-3 text-[12px] font-medium uppercase tracking-[0.1em] opacity-50">{t('Dars rejasi')}</p>
                <ul className="space-y-2 text-[14px]">
                  {outline.map(({ b, idx }) => (
                    <li key={idx}><a href={`#h-${idx}`} onClick={() => setTab('Nazariya')} className="opacity-70 hover:opacity-100">{'text' in b ? b.text : ''}</a></li>
                  ))}
                </ul>
              </div>
            )}
            {lesson.formulas && (
              <div>
                <p className="mb-3 text-[12px] font-medium uppercase tracking-[0.1em] opacity-50">{t('Muhim formulalar')}</p>
                <ul className="space-y-2">
                  {lesson.formulas.map((f) => (
                    <li key={f.tex} className={`rounded-2xl ${dark ? 'bg-white/5' : 'bg-surface'} px-4 py-3`}>
                      <p className="text-[12px] opacity-60">{f.label}</p>
                      <Tex tex={f.tex} className="mt-1 block" />
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <p className="mb-3 text-[12px] font-medium uppercase tracking-[0.1em] opacity-50">{t('Saqlanganlar')}</p>
              {bm.list.length === 0 ? (
                <p className="text-[14px] opacity-60">{t('Hali saqlangan mavzu yo‘q.')}</p>
              ) : (
                <ul className="space-y-1.5 text-[14px]">
                  {bm.list.slice(-6).map(describePath).map((b) => (
                    <li key={b.path}><Link to={b.path} className="opacity-70 hover:opacity-100">{b.title}<span className="block text-[12px] opacity-60">{b.book}</span></Link></li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
