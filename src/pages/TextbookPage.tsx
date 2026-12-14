import { Download, FileText, FolderGit2, Search } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Book3D } from '../components/BookCover'
import { ChapterAccordion, useBookmarks, useCompleted } from '../components/ChapterAccordion'
import { Reveal, SampleBadge } from '../components/Reveal'
import { norm } from '../components/SearchModal'
import { bookLabel, firstReadableLesson, flatLessons, getTextbook, lessonPath, subjectName } from '../services/content'
import { keys, useStored, type LastRead } from '../services/storage'
import NotFound from './NotFound'

export default function TextbookPage() {
  const { subject, grade } = useParams()
  const book = getTextbook(subject, grade)
  const [q, setQ] = useState('')
  const [pdfOpen, setPdfOpen] = useState(false)
  const [last] = useStored<LastRead | null>(keys.lastRead, null)
  const bm = useBookmarks()
  const done = useCompleted()
  if (!book) return <NotFound />

  const lessons = flatLessons(book)
  const completed = lessons.filter((l) => done.has(`${book.id}/${l.id}`)).length
  const pct = Math.round((completed / lessons.length) * 100)
  const continuePath = last?.path.startsWith(`/darsliklar/${book.subject}/${book.grade}/`) ? last.path : lessonPath(book, firstReadableLesson(book).id)
  const saved = bm.list.filter((b) => b.book === bookLabel(book))
  const words = norm(q).split(/\s+/).filter(Boolean)
  const filter = words.length ? (title: string) => words.every((w) => norm(title).includes(w)) : undefined

  return (
    <div className="container-x py-12 sm:py-20">
      <nav aria-label="Yo‘l" className="mb-10 text-[14px] text-ink-3">
        <Link to="/" className="hover:text-ink">Bosh sahifa</Link> <span className="mx-1.5">/</span>
        <Link to="/#darsliklar" className="hover:text-ink">Darsliklar</Link> <span className="mx-1.5">/</span>
        <span className="text-ink">{bookLabel(book)}</span>
      </nav>
      <div className="grid gap-12 lg:grid-cols-[minmax(260px,400px)_1fr] lg:gap-20">
        <Reveal className="mx-auto w-full max-w-[340px] lg:max-w-none">
          <div className="rounded-[28px] bg-surface px-[16%] pb-8 pt-12">
            <Book3D book={book} hovered={false} />
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="flex items-center gap-3">
            <p className="eyebrow">{subjectName[book.subject]}</p>
            <SampleBadge />
          </div>
          <h1 className="display mt-4 text-[clamp(44px,6vw,84px)]">{book.grade}-sinf {book.title}</h1>
          <p className="mt-4 text-[20px] text-ink-2 sm:text-[22px]">{book.tagline}</p>

          <div className="mt-8 max-w-[520px]">
            <div className="flex justify-between text-[14px] text-ink-2">
              <span>O‘zlashtirish darajasi</span>
              <span className="tabular-nums">{completed}/{lessons.length} mavzu · {pct}%</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="O‘qish jarayoni">
              <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${pct}%`, background: book.accent }} />
            </div>
          </div>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link to={continuePath} className="btn btn-dark btn-lg">
              {last && continuePath === last.path ? 'O‘qishni davom ettirish' : 'O‘qishni boshlash'} <span className="arrow">→</span>
            </Link>
            <a href={book.repo} target="_blank" rel="noreferrer" className="btn btn-light btn-lg">
              <FolderGit2 size={18} strokeWidth={1.6} /> Darslik repozitoriysi
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-[15px] text-ink-2">
            {book.pdf ? (
              <>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setPdfOpen((v) => !v)}>
                  <FileText size={16} /> {pdfOpen ? 'PDF’ni yopish' : 'PDF’ni ko‘rish'}
                </button>
                <a className="btn btn-outline btn-sm" href={book.pdf} download>
                  <Download size={16} /> Yuklab olish
                </a>
              </>
            ) : (
              <span className="inline-flex items-center gap-2"><FileText size={16} /> PDF fayl hali qo‘shilmagan.</span>
            )}
          </div>
          <p className="mt-6 max-w-[60ch] text-[14px] leading-relaxed text-ink-3">
            Bu sahifadagi boblar va mavzular — namuna. Rasmiy darslik matni hali qo‘shilmagan; u darslik repozitoriysiga yuklangach, shu yerda ko‘rinadi.
          </p>
        </Reveal>
      </div>

      {pdfOpen && book.pdf && (
        <div className="mt-12 overflow-hidden rounded-[24px] border border-line">
          <iframe src={book.pdf} title={`${bookLabel(book)} PDF`} className="h-[80vh] w-full" />
        </div>
      )}

      <div className="mt-20 grid gap-12 lg:grid-cols-[1fr_320px] lg:gap-16">
        <section aria-labelledby="toc">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h2 id="toc" className="headline text-[36px] sm:text-[44px]">Mundarija</h2>
            <label className="flex h-12 w-full items-center gap-3 rounded-full border border-line px-5 sm:w-[300px]">
              <Search size={17} className="text-ink-3" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Mavzuni qidirish" className="flex-1 bg-transparent text-[16px] outline-none placeholder:text-ink-3" aria-label="Mavzuni qidirish" />
            </label>
          </div>
          <div className="mt-6 border-t border-line">
            {book.chapters.map((c, i) => (
              <ChapterAccordion key={c.id} book={book} chapter={c} defaultOpen={i === 0} filter={filter} />
            ))}
            {filter && !lessons.some((l) => filter(l.title)) && <p className="py-10 text-ink-2">Mos mavzu topilmadi.</p>}
          </div>
        </section>
        <aside className="lg:pt-[88px]">
          <div className="panel p-6">
            <p className="text-[17px] font-medium">Saqlanganlar</p>
            {saved.length === 0 ? (
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2">Mavzu yonidagi belgi orqali kerakli darslarni saqlab qo‘ying.</p>
            ) : (
              <ul className="mt-3 space-y-1">
                {saved.map((b) => (
                  <li key={b.path}>
                    <Link to={b.path} className="block rounded-xl py-2 text-[15px] text-ink-2 hover:text-ink">{b.title}</Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
