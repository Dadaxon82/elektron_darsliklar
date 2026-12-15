import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import type { Problem } from '../data/types'
import { Tex } from './FormulaRenderer'
import { ease } from './Reveal'
import { t } from '../i18n'

/** One worked problem: condition visible, solution revealed on demand. */
export function ProblemCard({ p, dark = false }: { p: Problem; dark?: boolean }) {
  const [open, setOpen] = useState(false)
  const box = dark ? 'bg-white/5' : 'bg-surface'
  const label = 'text-[13px] font-medium uppercase tracking-[0.12em] opacity-55'
  return (
    <article id={p.id} className={`scroll-mt-28 rounded-[28px] border ${dark ? 'border-white/15' : 'border-line'} p-6 sm:p-8`}>
      <p className="text-[22px] font-[450] tracking-[-0.015em]">{p.title}</p>
      <p className={`${label} mt-5`}>{t('Masala sharti')}</p>
      <p className="mt-2 text-[17px] leading-relaxed">{p.condition}</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className={`rounded-2xl ${box} p-4`}>
          <p className={label}>{t('Berilgan')}</p>
          <div className="mt-2 space-y-1">{p.given.map((g) => <div key={g}><Tex tex={g} /></div>)}</div>
        </div>
        <div className={`rounded-2xl ${box} p-4`}>
          <p className={label}>{t('Topish kerak')}</p>
          <p className="mt-2 text-[17px]">{p.find}</p>
        </div>
      </div>
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={`btn btn-sm mt-6 border ${dark ? 'border-white/25' : 'border-line'}`}>
        {open ? t('Yechimni yashirish') : t('Yechimni ko‘rish')}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease }} className="overflow-hidden">
            <div className="pt-6">
              <p className={label}>{t('Formula')}</p>
              <div className={`mt-2 rounded-2xl ${box} px-4 py-3`}><Tex block tex={p.formula} /></div>
              <p className={`${label} mt-5`}>{t('Yechish')}</p>
              <div className="mt-2 space-y-2">{p.steps.map((s) => <Tex key={s} block tex={s} />)}</div>
              <p className={`${label} mt-5`}>{t('Javob')}</p>
              <p className={`mt-2 inline-flex rounded-full bg-[#34A853]/12 px-4 py-2 text-[17px] font-medium ${dark ? 'text-[#7EE2A0]' : 'text-[#1E7A3A]'}`}>{p.answer}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  )
}
