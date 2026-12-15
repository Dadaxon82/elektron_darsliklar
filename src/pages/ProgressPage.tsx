import { Link } from 'react-router-dom'
import { useBookmarks, useCompleted } from '../components/ChapterAccordion'
import type { QuizResult } from '../components/QuizEngine'
import { Reveal } from '../components/Reveal'
import { bookLabel, bookPath, describePath, flatLessons, getBookById, getTextbooks } from '../services/content'
import { keys, useStored, type LastRead } from '../services/storage'
import { dateLocale, t } from '../i18n'

/** Everything stored in this browser: completed lessons, test results, bookmarks. */
export default function ProgressPage() {
  const done = useCompleted()
  const bm = useBookmarks()
  const [results, setResults] = useStored<QuizResult[]>(keys.results, [])
  const [stored] = useStored<LastRead | null>(keys.lastRead, null)
  const last = stored && describePath(stored)
  const avg = results.length ? Math.round((results.reduce((s, r) => s + r.correct / r.total, 0) / results.length) * 100) : 0

  return (
    <div className="container-x py-16 sm:py-24">
      <Reveal>
        <h1 className="display text-[clamp(44px,6.4vw,88px)]">{t('Natijalarim')}</h1>
        <p className="mt-6 max-w-[54ch] text-[19px] leading-relaxed text-ink-2 sm:text-[21px]">
          {t('O‘qish jarayoni va test natijalari faqat shu brauzerda saqlanadi. Boshqa qurilmada ko‘rinmaydi.')}
        </p>
      </Reveal>

      <div className="mt-14 grid gap-3 sm:grid-cols-3">
        {[
          { label: t('O‘zlashtirilgan mavzular'), value: done.list.length },
          { label: t('Topshirilgan testlar'), value: results.length },
          { label: t('O‘rtacha natija'), value: results.length ? `${avg}%` : '—' },
        ].map((x) => (
          <div key={x.label} className="panel p-6">
            <p className="text-[14px] text-ink-2">{x.label}</p>
            <p className="mt-2 text-[40px] font-[420] tracking-[-0.03em] tabular-nums">{x.value}</p>
          </div>
        ))}
      </div>

      {last && (
        <Link to={last.path} className="group mt-3 flex items-center justify-between gap-4 rounded-[28px] border border-line p-6 transition-colors hover:bg-surface">
          <span>
            <span className="block text-[14px] text-ink-2">{t('Oxirgi o‘qilgan')} · {last.book}</span>
            <span className="mt-1 block text-[20px] tracking-[-0.01em]">{last.title}</span>
          </span>
          <span className="btn btn-dark btn-sm">{t('Davom ettirish')} <span className="arrow">→</span></span>
        </Link>
      )}

      <section className="mt-20" aria-labelledby="by-book">
        <h2 id="by-book" className="headline text-[36px] sm:text-[44px]">{t('Darsliklar bo‘yicha')}</h2>
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {getTextbooks().map((b) => {
            const ls = flatLessons(b)
            const n = ls.filter((l) => done.has(`${b.id}/${l.id}`)).length
            const pct = Math.round((n / ls.length) * 100)
            return (
              <li key={b.id}>
                <Link to={bookPath(b)} className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 py-5 sm:grid-cols-[220px_1fr_120px]">
                  <span className="text-[17px]">{bookLabel(b)}</span>
                  <span className="order-3 col-span-2 h-1.5 overflow-hidden rounded-full bg-line sm:order-none sm:col-span-1">
                    <span className="block h-full rounded-full" style={{ width: `${pct}%`, background: b.accent }} />
                  </span>
                  <span className="text-right text-[15px] tabular-nums text-ink-2">{n}/{ls.length} · {pct}%</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <div className="mt-20 grid gap-12 lg:grid-cols-2">
        <section aria-labelledby="tests">
          <div className="flex items-end justify-between gap-4">
            <h2 id="tests" className="headline text-[32px] sm:text-[38px]">{t('Test natijalari')}</h2>
            {results.length > 0 && (
              <button type="button" className="text-[14px] text-ink-2 underline-offset-4 hover:underline" onClick={() => setResults([])}>{t('Tozalash')}</button>
            )}
          </div>
          {results.length === 0 ? (
            <p className="mt-6 text-[17px] text-ink-2">{t('Hali test topshirilmagan.')} <Link to="/testlar" className="text-ink underline underline-offset-4">{t('Testni boshlash')}</Link></p>
          ) : (
            <ul className="mt-6 space-y-2">
              {results.slice().reverse().map((r) => {
                const book = getBookById(r.key.split('/')[0])
                return (
                  <li key={r.date} className="flex items-center justify-between rounded-2xl bg-surface px-5 py-4 text-[15px]">
                    <span>
                      {book ? bookLabel(book) : 'Test'}
                      <span className="block text-[13px] text-ink-3">{new Date(r.date).toLocaleString(dateLocale(), { dateStyle: 'short', timeStyle: 'short' })}</span>
                    </span>
                    <span className="tabular-nums">{r.correct}/{r.total} · {Math.round((r.correct / r.total) * 100)}%</span>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
        <section aria-labelledby="saved">
          <h2 id="saved" className="headline text-[32px] sm:text-[38px]">{t('Saqlanganlar')}</h2>
          {bm.list.length === 0 ? (
            <p className="mt-6 text-[17px] text-ink-2">{t('Saqlangan mavzu yo‘q. Mavzu yonidagi belgi orqali saqlab qo‘yishingiz mumkin.')}</p>
          ) : (
            <ul className="mt-6 space-y-2">
              {bm.list.map(describePath).map((b) => (
                <li key={b.path} className="flex items-center justify-between gap-3 rounded-2xl border border-line px-5 py-4">
                  <Link to={b.path} className="text-[15px] hover:underline">{b.title}<span className="block text-[13px] text-ink-3">{b.book}</span></Link>
                  <button type="button" className="text-[13px] text-ink-3 hover:text-ink" onClick={() => bm.toggle(b)}>{t('Olib tashlash')}</button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
