import { Reveal } from '../components/Reveal'
import { pendingSims, sims } from '../sims'

export default function LabPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow mb-4">Interaktiv tajribalar</p>
          <h1 className="display text-[clamp(44px,6.4vw,88px)]">Virtual laboratoriya</h1>
          <p className="mt-6 max-w-[52ch] text-[19px] leading-relaxed text-ink-2 sm:text-[21px]">
            Har bir tajriba fizik tenglamalarga asoslangan. Soddalashtirilgan modellar alohida izoh bilan belgilangan.
          </p>
        </Reveal>
        <nav className="mt-10 flex flex-wrap gap-2" aria-label="Tajribalar">
          {sims.map((s) => <a key={s.id} href={`#${s.id}`} className="chip">{s.title}</a>)}
        </nav>
      </div>
      <div className="mx-auto mt-14 flex max-w-[1600px] flex-col gap-6 px-3 sm:px-5 lg:px-8">
        {sims.map((s) => (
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
        <div className="grid gap-6 md:grid-cols-2">
          {pendingSims.map((p) => (
            <div key={p.title} className="card p-8">
              <span className="inline-flex h-6 items-center rounded-full bg-surface px-2.5 text-[12px] font-medium text-ink-2">Tez orada</span>
              <p className="mt-4 text-[24px] font-[450] tracking-[-0.02em]">{p.title}</p>
              <p className="mt-2 text-[16px] text-ink-2">{p.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
