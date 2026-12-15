import { ArrowUpRight, Download, FileText, FolderGit2, Search } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Book3D } from '../components/BookCover'
import { ChapterAccordion, SiteChapterAccordion, useBookmarks, useCompleted } from '../components/ChapterAccordion'
import { Reveal, SampleBadge } from '../components/Reveal'
import { norm } from '../components/SearchModal'
import { bookLabel, describePath, firstReadableLesson, flatLessons, getSite, getTextbook, lessonPath, sitePageLabel, siteTopicCount, subjectName } from '../services/content'
import { keys, useStored, type LastRead } from '../services/storage'
import NotFound from './NotFound'
import { t } from '../i18n'

export default function TextbookPage() {
  const { subject, grade } = useParams()
  const book = getTextbook(subject, grade)
  const [q, setQ] = useState('')
  const [pdfOpen, setPdfOpen] = useState(false)
  const [last] = useStored<LastRead | null>(keys.lastRead, null)
  const bm = useBookmarks()
  const done = useCompleted()
  if (!book) return <NotFound />

  const site = getSite(book.id)
  const lessons = flatLessons(book)
  const completed = lessons.filter((l) => done.has(`${book.id}/${l.id}`)).length
  const pct = Math.round((completed / lessons.length) * 100)
  const continuePath = last?.path.startsWith(`/darsliklar/${book.subject}/${book.grade}/`) ? last.path : lessonPath(book, firstReadableLesson(book).id)
  const saved = bm.list.filter((b) => b.path.startsWith(`/darsliklar/${book.subject}/${book.grade}/`)).map(describePath)
  const words = norm(q).split(/\s+/).filter(Boolean)
  const filter = words.length ? (title: string) => words.every((w) => norm(title).includes(w)) : undefined
  const siteHits = site && filter ? site.chapters.some((c) => c.topics.some((tp) => filter(`${tp.title} ${tp.desc}`))) : true
  const sampleHits = !filter || lessons.some((l) => filter(l.title))

  const searchBox = (
    <label className="flex h-12 w-full items-center gap-3 rounded-full border border-line px-5 sm:w-[300px]">
      <Search size={17} className="text-ink-3" />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Mavzuni qidirish')} className="flex-1 bg-transparent text-[16px] outline-none placeholder:text-ink-3" aria-label={t('Mavzuni qidirish')} />
    </label>
  )
  const samples = (
    <div className="mt-6 border-t border-line">
      {book.chapters.map((c, i) => (
        <ChapterAccordion key={c.id} book={book} chapter={c} defaultOpen={!site && i === 0} filter={filter} />
      ))}
      {!sampleHits && <p className="py-10 text-ink-2">{t('Mos mavzu topilmadi.')}</p>}
    </div>
  )

  return (
    <div className="container-x py-12 sm:py-20">
      <nav aria-label={t('Yo‘l')} className="mb-10 text-[14px] text-ink-3">
        <Link to="/" className="hover:text-ink">{t('Bosh sahifa')}</Link> <span className="mx-1.5">/</span>
        <Link to="/#darsliklar" className="hover:text-ink">{t('Darsliklar')}</Link> <span className="mx-1.5">/</span>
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
            <p className="eyebrow">{subjectName(book.subject)}</p>
            {site ? (
              <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-[#34A853]/10 px-2.5 text-[12px] font-medium text-[#1E7A3A]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#34A853]" /> {t('Darslik sayti ochiq')}
              </span>
            ) : (
              <span className="inline-flex h-6 items-center rounded-full border border-line bg-surface px-2.5 text-[12px] font-medium text-ink-2">{t('Sayt tayyorlanmoqda')}</span>
            )}
          </div>
          <h1 className="display mt-4 text-[clamp(44px,6vw,84px)]">{bookLabel(book)}</h1>
          <p className="mt-4 text-[20px] text-ink-2 sm:text-[22px]">
            {site ? `${site.siteTitle} · ${t('{n} ta mavzu', { n: siteTopicCount(site) })} · ${t('{n} bo‘lim', { n: site.chapters.length })}` : book.tagline}
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            {site ? (
              <a href={site.url} target="_blank" rel="noreferrer" className="btn btn-dark btn-lg">
                {t('Darslikni ochish')} <ArrowUpRight size={18} className="arrow" />
              </a>
            ) : (
              <Link to={continuePath} className="btn btn-dark btn-lg">
                {last && continuePath === last.path ? t('O‘qishni davom ettirish') : t('Namuna darsni ochish')} <span className="arrow">→</span>
              </Link>
            )}
            <a href={book.repo} target="_blank" rel="noreferrer" className="btn btn-light btn-lg">
              <FolderGit2 size={18} strokeWidth={1.6} /> {t('Repozitoriy')}
            </a>
          </div>

          {site && site.pages.some(sitePageLabel) && (
            <div className="mt-6 flex flex-wrap gap-2">
              {site.pages.filter(sitePageLabel).map((p) => (
                <a key={p} href={site.url + p} target="_blank" rel="noreferrer" className="chip h-9 gap-1.5 text-[14px]">
                  {sitePageLabel(p)} <ArrowUpRight size={14} />
                </a>
              ))}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3 text-[15px] text-ink-2">
            {book.pdf ? (
              <>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setPdfOpen((v) => !v)}>
                  <FileText size={16} /> {pdfOpen ? t('PDF’ni yopish') : t('PDF’ni ko‘rish')}
                </button>
                <a className="btn btn-outline btn-sm" href={book.pdf} download>
                  <Download size={16} /> {t('Yuklab olish')}
                </a>
              </>
            ) : null}
          </div>
          {!site && (
            <p className="mt-2 max-w-[60ch] text-[14px] leading-relaxed text-ink-3">
              {t('Bu darslikning sayti hali e’lon qilinmagan. Repozitoriyga sayt (index.html) yuklangach, mundarija shu yerda avtomatik paydo bo‘ladi. Hozircha quyida namuna darslar bor.')}
            </p>
          )}
        </Reveal>
      </div>

      {pdfOpen && book.pdf && (
        <div className="mt-12 overflow-hidden rounded-[24px] border border-line">
          <iframe src={book.pdf} title={`${bookLabel(book)} PDF`} className="h-[80vh] w-full" />
        </div>
      )}

      <div className="mt-20 grid gap-12 lg:grid-cols-[1fr_320px] lg:gap-16">
        <div className="min-w-0">
          <section aria-labelledby="toc">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 id="toc" className="headline text-[36px] sm:text-[44px]">{t('Mundarija')}</h2>
                {site && <p className="mt-2 text-[15px] text-ink-2">{t('Mavzular darslik saytida yangi oynada ochiladi.')}</p>}
              </div>
              {searchBox}
            </div>
            {site ? (
              <div className="mt-6 border-t border-line">
                {site.chapters.map((c, i) => (
                  <SiteChapterAccordion key={c.title} chapter={c} base={site.url} accent={book.accent} defaultOpen={i === 0} filter={filter} />
                ))}
                {!siteHits && <p className="py-10 text-ink-2">{t('Mos mavzu topilmadi.')}</p>}
              </div>
            ) : (
              samples
            )}
          </section>

          {site && (
            <section aria-labelledby="samples" className="mt-20">
              <div className="flex flex-wrap items-center gap-3">
                <h2 id="samples" className="headline text-[28px] sm:text-[34px]">{t('Interaktiv namuna darslar')}</h2>
                <SampleBadge />
              </div>
              <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-ink-2">
                {t('Shu platformadagi qo‘shimcha darslar: formulalar, simulyatsiyalar va testlar bilan. Ular darslik matni emas.')}
              </p>
              {samples}
            </section>
          )}
        </div>
        <aside className="lg:pt-[88px]">
          <div className="panel p-6">
            <p className="text-[17px] font-medium">{t('O‘zlashtirish darajasi')}</p>
            <p className="mt-1 text-[14px] text-ink-2">{t('Namuna darslar bo‘yicha')} · {completed}/{lessons.length}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t('O‘qish jarayoni')}>
              <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${pct}%`, background: book.accent }} />
            </div>
            <p className="mt-6 text-[17px] font-medium">{t('Saqlanganlar')}</p>
            {saved.length === 0 ? (
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{t('Namuna dars yonidagi belgi orqali kerakli darslarni saqlab qo‘ying.')}</p>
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
