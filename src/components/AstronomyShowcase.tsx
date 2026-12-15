import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMotionPref } from '../hooks/motion'
import { PlanetFacts, PlanetPicker, SolarSystemCanvas } from '../sims/SolarSystem'
import { ease, Reveal } from './Reveal'
import { t } from '../i18n'

export function AstronomyShowcase() {
  const [sel, setSel] = useState<string | null>(null)
  const { paused } = useMotionPref()
  const lg = window.innerWidth >= 1024
  return (
    <section className="py-8 sm:py-16" aria-labelledby="astro-title">
      <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8">
        <Reveal y={40}>
          <div className="palette-light relative overflow-hidden rounded-[32px] bg-[#0B1330] text-white sm:rounded-[40px]">
            <div className="relative z-10 grid gap-8 px-6 pt-12 sm:px-12 sm:pt-16 lg:grid-cols-[1fr_auto] lg:items-end lg:px-16 lg:pt-20">
              <div>
                <p className="mb-4 text-[13px] font-medium uppercase tracking-[0.14em] text-white/50">{t('11-sinf Astronomiya')}</p>
                <h2 id="astro-title" className="headline text-[clamp(40px,5.6vw,72px)]">{t('Koinotni kashf eting')}</h2>
                <p className="mt-5 max-w-[46ch] text-[18px] leading-relaxed text-white/70 sm:text-[20px]">
                  {t('Quyosh sistemasidan olis galaktikalargacha bo‘lgan sirli olamni interaktiv tarzda o‘rganing.')}
                </p>
              </div>
              <Link to="/darsliklar/astronomiya/11" className="btn btn-lg self-start bg-white text-[#0B1330] hover:bg-white/90 lg:self-end">
                {t('Astronomiyani o‘rganish')} <span className="arrow">→</span>
              </Link>
            </div>
            <div className="relative mt-6">
              <div className="relative h-[340px] sm:h-[520px] lg:h-[640px]">
              <SolarSystemCanvas selected={sel} onSelect={setSel} speed={paused ? 0 : 24} running={!paused} tilt={0.36} padY={lg ? 70 : 16} />
              </div>
              <div className="flex flex-col gap-4 p-5 sm:p-8 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-0 lg:flex-row lg:items-end lg:justify-between lg:p-12">
                <AnimatePresence mode="wait">
                  {sel && (
                    <motion.div
                      key={sel}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.5, ease }}
                      className="pointer-events-auto max-w-[440px] rounded-[24px] border border-white/10 bg-[#0B1330]/85 p-5 sm:p-6"
                    >
                      <PlanetFacts id={sel} />
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="pointer-events-auto lg:ml-auto lg:max-w-[560px]">
                  <PlanetPicker selected={sel} onSelect={setSel} dark />
                  <p className="mt-3 text-[12px] text-white/45">{t('Masofalar va o‘lchamlar masshtabda emas. Aylanish davrlari nisbati haqiqiy.')}</p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
