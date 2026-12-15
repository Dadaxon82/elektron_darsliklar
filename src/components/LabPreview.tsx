import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { sims } from '../sims'
import { ease, Reveal } from './Reveal'
import { t } from '../i18n'

/** Homepage product-style panel with the live simulations. */
export function LabPreview() {
  const list = sims().filter((s) => s.id !== 'solar')
  const [active, setActive] = useState(list[0].id)
  const sim = list.find((s) => s.id === active)!
  return (
    <section className="py-24 sm:py-32" aria-labelledby="lab-title">
      <div className="container-x">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow mb-4">{t('Interaktiv tajribalar')}</p>
            <h2 id="lab-title" className="headline max-w-[16ch] text-[clamp(40px,5.2vw,64px)]">{t('Virtual laboratoriya')}</h2>
          </div>
          <p className="max-w-[40ch] text-[18px] leading-relaxed text-ink-2 sm:text-[20px]">
            {t('Parametrlarni o‘zgartiring, natijani darhol ko‘ring. Har bir tajriba to‘g‘ri fizik tenglamalarga asoslangan.')}
          </p>
        </Reveal>
        <Reveal delay={0.1} className="mt-12">
          <div className="panel p-3 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-1 pt-1">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('Simulyatsiyalar')}>
                {list.map((s) => (
                  <button key={s.id} type="button" role="tab" aria-selected={active === s.id} className="chip" onClick={() => setActive(s.id)}>
                    {s.title}
                  </button>
                ))}
              </div>
              <Link to="/laboratoriya" className="btn btn-outline btn-sm">
                {t('Barcha tajribalar')} <span className="arrow">→</span>
              </Link>
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={sim.id} role="tabpanel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.4, ease }}>
                <sim.Component />
              </motion.div>
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
