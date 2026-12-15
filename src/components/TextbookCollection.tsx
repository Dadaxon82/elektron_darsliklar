import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import type { Subject } from '../data/types'
import { getTextbooks } from '../services/content'
import { ease, Reveal } from './Reveal'
import { TextbookCard } from './TextbookCard'
import { t } from '../i18n'

const filters = (): { id: Subject | 'all'; label: string }[] => [
  { id: 'all', label: t('Barchasi') },
  { id: 'fizika', label: t('Fizika') },
  { id: 'astronomiya', label: t('Astronomiya') },
]

export function TextbookCollection() {
  const [f, setF] = useState<Subject | 'all'>('all')
  const books = getTextbooks().filter((b) => f === 'all' || b.subject === f)
  return (
    <section id="darsliklar" className="scroll-mt-24 py-24 sm:py-32" aria-labelledby="books-title">
      <div className="container-x">
        <Reveal className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="books-title" className="headline text-[clamp(44px,5.6vw,68px)]">{t('Darsliklar')}</h2>
            <p className="mt-4 max-w-[34ch] text-[19px] leading-relaxed text-ink-2 sm:text-[21px]">
              {t('Sinfingizni tanlang va bilimlar olamiga sayohatni boshlang.')}
            </p>
          </div>
          <div className="flex gap-2" role="group" aria-label={t('Fan bo‘yicha saralash')}>
            {filters().map((x) => (
              <button key={x.id} type="button" className="chip" aria-pressed={f === x.id} onClick={() => setF(x.id)}>
                {x.label}
              </button>
            ))}
          </div>
        </Reveal>
        <motion.div layout className="mt-14 grid grid-cols-2 gap-x-1 gap-y-6 sm:gap-x-4 sm:gap-y-10 md:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {books.map((b, i) => (
              <motion.div
                key={b.id}
                layout
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                transition={{ duration: 0.8, ease, delay: (i % 4) * 0.07 }}
              >
                <TextbookCard book={b} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}
