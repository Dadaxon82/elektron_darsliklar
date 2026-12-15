import { motion, useReducedMotion } from 'motion/react'
import { Pause, Play } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useMotionPref } from '../hooks/motion'
import { t } from '../i18n'
import { LogoMark } from './Logo'
import { ErrorBoundary } from './ErrorBoundary'
import { FormulaField } from './FormulaField'
import { ease } from './Reveal'
import { useStartReading } from './useStartReading'

export function HeroSection() {
  const reduce = useReducedMotion()
  const start = useStartReading()
  const { paused, toggle } = useMotionPref()
  const content = useRef<HTMLDivElement>(null)
  const rise = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1, ease, delay },
  })

  return (
    <section className="relative flex min-h-[calc(100svh-122px)] items-center justify-center overflow-hidden" aria-labelledby="hero-title">
      <ErrorBoundary fallback={null}><FormulaField protectRef={content} /></ErrorBoundary>
      <div className="container-x relative z-10 flex flex-col items-center py-24 text-center sm:py-28">
        <div ref={content} className="flex flex-col items-center">
        <motion.p {...rise(0.05)} data-protect="text" className="mb-6 flex items-center gap-2.5 text-[17px] font-[450] tracking-[-0.01em] text-ink sm:mb-8 sm:text-[20px]">
          <LogoMark size={26} />
          Elektron Darslik
        </motion.p>
        <motion.h1
          id="hero-title"
          {...rise(0.15)}
          data-protect="text"
          className="display max-w-[14ch] text-balance text-[clamp(36px,6.4vw,100px)] text-ink sm:max-w-none"
        >
          {t('Fizika va astronomiyani')}
          <br className="hidden sm:block" /> {t('yangicha kashf eting')}
        </motion.h1>
        <motion.div {...rise(0.3)} className="mt-10 flex w-full flex-col items-center justify-center gap-3 xs:w-auto xs:flex-row sm:mt-12 sm:gap-4">
          <Link to="/#darsliklar" data-protect className="btn btn-light btn-lg w-full xs:w-auto">
            {t('Darsliklarni ko‘rish')}
          </Link>
          <button type="button" onClick={start} data-protect className="btn btn-dark btn-lg w-full xs:w-auto">
            {t('O‘qishni boshlash')} <span className="arrow" aria-hidden="true">→</span>
          </button>
        </motion.div>
        </div>
      </div>
      <button
        type="button"
        onClick={toggle}
        aria-label={paused ? t('Animatsiyalarni yoqish') : t('Animatsiyalarni to‘xtatish')}
        title={paused ? t('Animatsiyalarni yoqish') : t('Animatsiyalarni to‘xtatish')}
        className="absolute bottom-5 right-5 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white/80 text-ink-2 transition-colors hover:text-ink sm:bottom-8 sm:right-8"
      >
        {paused ? <Play size={15} strokeWidth={1.8} /> : <Pause size={15} strokeWidth={1.8} />}
      </button>
    </section>
  )
}
