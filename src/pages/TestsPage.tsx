import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { QuizEngine, type QuizResult } from '../components/QuizEngine'
import { Reveal } from '../components/Reveal'
import type { Subject } from '../data/types'
import { bookLabel, flatLessons, getQuestions, getTextbooks, subjectName } from '../services/content'
import { keys, useStored } from '../services/storage'
import { dateLocale, t } from '../i18n'

export default function TestsPage() {
  const [subject, setSubject] = useState<Subject>('fizika')
  const books = getTextbooks().filter((b) => b.subject === subject)
  const [bookId, setBookId] = useState(books[0].id)
  const book = books.find((b) => b.id === bookId) ?? books[0]
  const topics = flatLessons(book).filter((l) => getQuestions(book.id, l.id).length)
  const [topic, setTopic] = useState<string>('all')
  const [timer, setTimer] = useState(false)
  const [run, setRun] = useState(0)
  const [results] = useStored<QuizResult[]>(keys.results, [])
  const qs = useMemo(() => getQuestions(book.id, topic === 'all' ? undefined : topic), [book.id, topic])

  const pickSubject = (s: Subject) => {
    setSubject(s)
    setBookId(getTextbooks().find((b) => b.subject === s)!.id)
    setTopic('all')
    setRun(0)
  }

  return (
    <div className="container-x py-16 sm:py-24">
      <Reveal>
        <h1 className="display text-[clamp(44px,6.4vw,88px)]">{t('Testlar')}</h1>
        <p className="mt-6 max-w-[48ch] text-[19px] leading-relaxed text-ink-2 sm:text-[21px]">{t('Fan, sinf va mavzuni tanlang. Natija avtomatik hisoblanadi va har bir javob izohlanadi.')}</p>
      </Reveal>
      <div className="mt-14 grid gap-10 lg:grid-cols-[340px_1fr] lg:gap-16">
        <div className="space-y-7">
          <fieldset>
            <legend className="mb-3 text-[15px] text-ink-2">{t('Fan')}</legend>
            <div className="flex gap-2">
              {(['fizika', 'astronomiya'] as Subject[]).map((s) => (
                <button key={s} type="button" className="chip" aria-pressed={subject === s} onClick={() => pickSubject(s)}>{subjectName(s)}</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 text-[15px] text-ink-2">{t('Sinf')}</legend>
            <div className="flex flex-wrap gap-2">
              {books.map((b) => (
                <button key={b.id} type="button" className="chip" aria-pressed={book.id === b.id} onClick={() => { setBookId(b.id); setTopic('all'); setRun(0) }}>{t('{n}-sinf', { n: b.grade })}</button>
              ))}
            </div>
          </fieldset>
          <label className="block">
            <span className="mb-3 block text-[15px] text-ink-2">{t('Mavzu')}</span>
            <select value={topic} onChange={(e) => { setTopic(e.target.value); setRun(0) }} className="h-12 w-full rounded-full border border-line bg-white px-5 text-[16px]">
              <option value="all">{t('Barcha mavzular')}</option>
              {topics.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-3 text-[16px]">
            <input type="checkbox" checked={timer} onChange={(e) => { setTimer(e.target.checked); setRun(0) }} className="h-5 w-5 accent-[#121316]" />
            {t('Taymer (har bir savolga 1 daqiqa)')}
          </label>
          <button type="button" className="btn btn-dark btn-lg w-full" onClick={() => setRun((r) => r + 1)}>
            {run ? t('Testni qayta boshlash') : t('Testni boshlash')} <span className="arrow">→</span>
          </button>
          {results.length > 0 && (
            <div className="panel p-5">
              <p className="flex justify-between text-[15px] font-medium">{t('Oxirgi natijalar')} <Link to="/natijalar" className="font-normal text-ink-2 hover:text-ink">{t('Barchasi')} →</Link></p>
              <ul className="mt-3 space-y-1.5 text-[14px] text-ink-2">
                {results.slice(-5).reverse().map((r) => (
                  <li key={r.date} className="flex justify-between"><span>{new Date(r.date).toLocaleDateString(dateLocale())}</span><span className="tabular-nums">{r.correct}/{r.total}</span></li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="card min-h-[420px] p-6 sm:p-10">
          {run ? (
            <QuizEngine key={`${book.id}-${topic}-${timer}-${run}`} questions={qs} resultKey={`${book.id}/${topic}`} timerMinutes={timer ? qs.length : 0} />
          ) : (
            <div className="flex h-full flex-col justify-center">
              <p className="text-[clamp(26px,3vw,36px)] font-[420] tracking-[-0.02em]">{bookLabel(book)}</p>
              <p className="mt-3 text-[17px] text-ink-2">{t('{n} ta savol · 4 ta javob varianti · namuna savollar', { n: qs.length })}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
