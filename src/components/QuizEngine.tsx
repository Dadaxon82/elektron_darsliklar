import { AnimatePresence, motion } from 'motion/react'
import { Check, Clock, RotateCcw, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Question } from '../data/types'
import { keys, useStored } from '../services/storage'
import { RichText } from './FormulaRenderer'
import { ease } from './Reveal'
import { t } from '../i18n'

export interface QuizResult {
  key: string
  correct: number
  total: number
  date: string
}

/** Multiple-choice test: navigation, optional timer, scoring with explanations. */
export function QuizEngine({ questions, resultKey, timerMinutes = 0, dark = false }: { questions: Question[]; resultKey: string; timerMinutes?: number; dark?: boolean }) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null))
  const [cur, setCur] = useState(0)
  const [done, setDone] = useState(false)
  const [left, setLeft] = useState(timerMinutes * 60)
  const [, setResults] = useStored<QuizResult[]>(keys.results, [])

  const finish = () => {
    if (done) return
    setDone(true)
    const correct = questions.filter((q, i) => answers[i] === q.answer).length
    setResults((r) => [...r.slice(-49), { key: resultKey, correct, total: questions.length, date: new Date().toISOString() }])
  }

  useEffect(() => {
    if (!timerMinutes || done) return
    if (left <= 0) return finish()
    const id = setTimeout(() => setLeft((s) => s - 1), 1000)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, done, timerMinutes])

  const retry = () => {
    setAnswers(questions.map(() => null))
    setCur(0)
    setDone(false)
    setLeft(timerMinutes * 60)
  }

  if (!questions.length) return <p className="text-ink-2">{t('Bu mavzu uchun testlar hali qo‘shilmagan.')}</p>

  const surface = dark ? 'bg-white/5' : 'bg-surface'
  const border = dark ? 'border-white/15' : 'border-line'

  if (done) {
    const correct = questions.filter((q, i) => answers[i] === q.answer).length
    const pct = Math.round((correct / questions.length) * 100)
    return (
      <div>
        <div className={`rounded-[24px] ${surface} p-6 sm:p-8`}>
          <p className="text-[clamp(32px,4vw,48px)] font-[420] tracking-[-0.03em]">{t('Natijangiz')}: {correct}/{questions.length}</p>
          <div className="mt-4 grid gap-2 text-[16px] sm:grid-cols-3">
            <p>{t('To‘g‘ri javoblar')}: <b className="font-medium">{correct}</b></p>
            <p>{t('Noto‘g‘ri javoblar')}: <b className="font-medium">{questions.length - correct}</b></p>
            <p>{t('Natija')}: <b className="font-medium">{pct}%</b></p>
          </div>
          <button type="button" onClick={retry} className={`btn btn-sm mt-6 ${dark ? 'bg-white text-ink' : 'btn-dark'}`}>
            <RotateCcw size={15} /> {t('Qayta urinish')}
          </button>
        </div>
        <ol className="mt-6 space-y-4">
          {questions.map((q, i) => {
            const ok = answers[i] === q.answer
            return (
              <li key={q.id} className={`rounded-[24px] border ${border} p-5 sm:p-6`}>
                <p className="flex gap-3 text-[17px]">
                  <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#fff] ${ok ? 'bg-[#34A853]' : 'bg-[#FF4949]'}`}>
                    {ok ? <Check size={14} /> : <X size={14} />}
                  </span>
                  <span><RichText text={q.q} /></span>
                </p>
                <p className="mt-3 pl-9 text-[15px] opacity-80">
                  {t('To‘g‘ri javob')}: <b className="font-medium"><RichText text={q.options[q.answer]} /></b>
                  {!ok && answers[i] !== null && <> · {t('Sizning javobingiz')}: <RichText text={q.options[answers[i]!]} /></>}
                  {answers[i] === null && <> · {t('Javob berilmagan')}</>}
                </p>
                <p className="mt-2 pl-9 text-[15px] leading-relaxed opacity-70"><RichText text={q.explain} /></p>
              </li>
            )
          })}
        </ol>
      </div>
    )
  }

  const q = questions[cur]
  const answered = answers.filter((a) => a !== null).length
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 text-[14px] opacity-80">
        <span>{t('{n}-savol', { n: cur + 1 })} / {questions.length}</span>
        {timerMinutes > 0 && (
          <span className="inline-flex items-center gap-1.5 tabular-nums" aria-live="polite">
            <Clock size={15} /> {String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}
          </span>
        )}
      </div>
      <div className={`mt-3 h-1 overflow-hidden rounded-full ${dark ? 'bg-white/10' : 'bg-line'}`} role="progressbar" aria-valuenow={answered} aria-valuemax={questions.length} aria-label={t('Javob berilgan savollar')}>
        <div className="h-full rounded-full bg-[#356BFF] transition-[width] duration-500" style={{ width: `${(answered / questions.length) * 100}%` }} />
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={q.id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.35, ease }}>
          <p className="mt-8 text-[clamp(20px,2.2vw,26px)] font-[450] leading-snug tracking-[-0.01em]"><RichText text={q.q} /></p>
          <div className="mt-6 grid gap-3" role="radiogroup" aria-label={t('Javob variantlari')}>
            {q.options.map((o, i) => {
              const sel = answers[cur] === i
              return (
                <button
                  key={i}
                  type="button"
                  role="radio"
                  aria-checked={sel}
                  onClick={() => setAnswers((a) => a.map((x, j) => (j === cur ? i : x)))}
                  className={`flex min-h-14 items-center gap-4 rounded-[20px] border px-5 py-3 text-left text-[17px] transition-all duration-300 ${
                    sel ? (dark ? 'border-white bg-white text-ink' : 'border-ink bg-ink text-white') : `${border} hover:border-ink-3`
                  }`}
                >
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[14px] ${sel ? 'border-current' : border}`}>{String.fromCharCode(65 + i)}</span>
                  <span><RichText text={o} /></span>
                </button>
              )
            })}
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" aria-label={t('Savollar')}>
          {questions.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setCur(i)}
              aria-label={t('{n}-savol', { n: i + 1 })}
              aria-current={i === cur}
              className={`h-9 w-9 rounded-full text-[14px] transition-colors ${i === cur ? (dark ? 'bg-white text-ink' : 'bg-ink text-white') : answers[i] !== null ? (dark ? 'bg-white/15' : 'bg-accent-soft text-ink') : `border ${border}`}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button type="button" className={`btn btn-sm border ${border}`} disabled={cur === 0} onClick={() => setCur((c) => c - 1)}>
            ← {t('Oldingi')}
          </button>
          {cur < questions.length - 1 ? (
            <button type="button" className={`btn btn-sm ${dark ? 'bg-white text-ink' : 'btn-dark'}`} onClick={() => setCur((c) => c + 1)}>
              {t('Keyingi')} →
            </button>
          ) : (
            <button type="button" className={`btn btn-sm ${dark ? 'bg-white text-ink' : 'btn-dark'}`} onClick={finish}>
              {t('Yakunlash')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
