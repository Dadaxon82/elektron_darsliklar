import { Link } from 'react-router-dom'
import { SolarExplorer } from '../sims/SolarExplorer'
import { ErrorBoundary } from './ErrorBoundary'
import { Reveal } from './Reveal'
import { t } from '../i18n'

export function AstronomyShowcase() {
  return (
    <section className="py-8 sm:py-16" aria-labelledby="astro-title">
      <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8">
        <Reveal y={40}>
          <div className="palette-light relative overflow-hidden rounded-[32px] bg-[#0a0f1d] text-white sm:rounded-[40px]">
            <div className="relative z-10 grid gap-8 px-6 pt-12 sm:px-12 sm:pt-16 lg:grid-cols-[1fr_auto] lg:items-end lg:px-16 lg:pt-20">
              <div>
                <p className="mb-4 text-[13px] font-medium uppercase tracking-[0.14em] text-white/50">{t('11-sinf Astronomiya')}</p>
                <h2 id="astro-title" className="headline text-[clamp(40px,5.6vw,72px)]">{t('Koinotni kashf eting')}</h2>
                <p className="mt-5 max-w-[46ch] text-[18px] leading-relaxed text-white/70 sm:text-[20px]">
                  {t('Quyosh sistemasidan olis galaktikalargacha bo‘lgan sirli olamni interaktiv tarzda o‘rganing.')}
                </p>
              </div>
              <Link to="/darsliklar/astronomiya/11" className="btn btn-lg self-start bg-white text-[#0a0f1d] hover:bg-white/90 lg:self-end">
                {t('Astronomiyani o‘rganish')} <span className="arrow">→</span>
              </Link>
            </div>
            <div className="relative z-10 mt-8 px-2 pb-2 sm:mt-12 sm:px-4 sm:pb-4">
              <ErrorBoundary fallback={<p className="p-8 text-white/60">{t('Bu qismni ko‘rsatib bo‘lmadi.')}</p>}>
                <SolarExplorer />
              </ErrorBoundary>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
