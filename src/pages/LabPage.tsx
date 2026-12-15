import { Reveal } from '../components/Reveal'
import { sims } from '../sims'
import { t } from '../i18n'

export default function LabPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow mb-4">{t('Interaktiv tajribalar')}</p>
          <h1 className="display text-[clamp(44px,6.4vw,88px)]">{t('Virtual laboratoriya')}</h1>
          <p className="mt-6 max-w-[52ch] text-[19px] leading-relaxed text-ink-2 sm:text-[21px]">
            {t('Har bir tajriba fizik tenglamalarga asoslangan. Soddalashtirilgan modellar alohida izoh bilan belgilangan.')}
          </p>
        </Reveal>
        <nav className="mt-10 flex flex-wrap gap-2" aria-label={t('Tajribalar')}>
          {sims().map((s) => <a key={s.id} href={`#${s.id}`} className="chip">{s.title}</a>)}
        </nav>
      </div>
      <div className="mx-auto mt-14 flex max-w-[1600px] flex-col gap-6 px-3 sm:px-5 lg:px-8">
        {sims().map((s) => (
          <Reveal key={s.id}>
            <section id={s.id} className="scroll-mt-24 panel p-4 sm:p-8 lg:p-10" aria-labelledby={`${s.id}-t`}>
              <div className="mb-6 flex flex-col gap-3 px-1 lg:flex-row lg:items-end lg:justify-between">
                <h2 id={`${s.id}-t`} className="headline text-[clamp(30px,3.6vw,48px)]">{s.title}</h2>
                <p className="max-w-[52ch] text-[17px] leading-relaxed text-ink-2">{s.description}</p>
              </div>
              <s.Component />
            </section>
          </Reveal>
        ))}
      </div>
    </div>
  )
}
