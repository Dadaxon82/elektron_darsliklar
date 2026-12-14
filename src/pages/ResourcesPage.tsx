import { FolderGit2 } from 'lucide-react'
import { Tex } from '../components/FormulaRenderer'
import { Reveal } from '../components/Reveal'
import { bookLabel, flatLessons, getTextbooks } from '../services/content'

export default function ResourcesPage() {
  const books = getTextbooks()
  const formulas = books.flatMap((b) => flatLessons(b).flatMap((l) => (l.formulas ?? []).map((f) => ({ ...f, book: bookLabel(b) }))))
  return (
    <div className="container-x py-16 sm:py-24">
      <Reveal>
        <h1 className="display text-[clamp(44px,6.4vw,88px)]">Resurslar</h1>
        <p className="mt-6 max-w-[50ch] text-[19px] leading-relaxed text-ink-2 sm:text-[21px]">Darslik manbalari va asosiy formulalar bir joyda.</p>
      </Reveal>

      <section className="mt-16" aria-labelledby="repos">
        <h2 id="repos" className="headline text-[36px] sm:text-[44px]">Darslik repozitoriylari</h2>
        <p className="mt-3 max-w-[60ch] text-[17px] text-ink-2">Har bir darslikning manba fayllari (PDF, rasmlar, matnlar) alohida GitHub repozitoriyda saqlanadi.</p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((b) => (
            <li key={b.id}>
              <a href={b.repo} target="_blank" rel="noreferrer" className="group flex items-center gap-4 rounded-[24px] border border-line p-5 transition-colors hover:bg-surface">
                <span className="flex h-11 w-11 items-center justify-center rounded-full" style={{ background: b.accent, color: '#fff' }}><FolderGit2 size={19} strokeWidth={1.6} /></span>
                <span className="flex-1">
                  <span className="block text-[17px]">{bookLabel(b)}</span>
                  <span className="block text-[13px] text-ink-3">{b.repo.replace('https://github.com/', '')}</span>
                </span>
                <span className="text-ink-3 transition-transform duration-300 group-hover:translate-x-1">↗</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section id="formulalar" className="mt-24 scroll-mt-24" aria-labelledby="formulas-t">
        <h2 id="formulas-t" className="headline text-[36px] sm:text-[44px]">Formulalar</h2>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {formulas.map((f) => (
            <li key={f.tex + f.book} className="panel flex flex-col justify-between gap-4 p-6">
              <Tex tex={f.tex} className="text-[20px]" />
              <span className="text-[14px] text-ink-2">{f.label}<span className="block text-[12px] text-ink-3">{f.book}</span></span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
